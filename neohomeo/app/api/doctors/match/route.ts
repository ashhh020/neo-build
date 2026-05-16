import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getGeminiFlash } from "@/lib/gemini/client";
import { buildMatchPrompt } from "@/lib/gemini/prompts/match";

export async function POST(request: NextRequest) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { assessmentId } = await request.json() as { assessmentId: string };

  // Fetch assessment summary
  const { data: assessment } = await supabase
    .from("assessments")
    .select("structured_summary")
    .eq("id", assessmentId)
    .eq("patient_id", user.id)
    .single();

  if (!assessment?.structured_summary) {
    return Response.json({ error: "No assessment summary found" }, { status: 404 });
  }

  // Fetch all approved doctors with their profiles
  const { data: doctorProfiles } = await supabase
    .from("doctor_profiles")
    .select("user_id, specialties, bio, languages, years_experience, consultation_fee")
    .eq("verification_status", "approved");

  if (!doctorProfiles || doctorProfiles.length === 0) {
    return Response.json({ matches: [] });
  }

  // Fetch names for these doctors
  const doctorIds = doctorProfiles.map(d => d.user_id);
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name")
    .in("id", doctorIds);

  const profileMap = new Map(profiles?.map(p => [p.id, p.full_name]) ?? []);

  const doctors = doctorProfiles.map(d => ({
    id: d.user_id,
    full_name: profileMap.get(d.user_id) || "Unknown Doctor",
    specialties: d.specialties,
    bio: d.bio,
    languages: d.languages,
    years_experience: d.years_experience,
    consultation_fee: d.consultation_fee,
  }));

  const model = getGeminiFlash();
  const prompt = buildMatchPrompt(assessment.structured_summary, doctors);
  const result = await model.generateContent(prompt);
  const raw = result.response.text().trim();

  const jsonText = raw.replace(/^```json\n?/, "").replace(/\n?```$/, "").trim();

  let matches: Array<{ doctor_id: string; match_score: number; match_reason: string }>;
  try {
    matches = JSON.parse(jsonText);
  } catch {
    return Response.json({ error: "Failed to parse AI matches" }, { status: 500 });
  }

  // Enrich with doctor profile data
  const enriched = matches.map(m => {
    const doc = doctors.find(d => d.id === m.doctor_id);
    const profile = doctorProfiles.find(d => d.user_id === m.doctor_id);
    return {
      ...m,
      doctor: {
        id: m.doctor_id,
        full_name: doc?.full_name ?? "Unknown",
        specialties: profile?.specialties ?? [],
        bio: profile?.bio ?? "",
        languages: profile?.languages ?? [],
        years_experience: profile?.years_experience ?? 0,
        consultation_fee: profile?.consultation_fee ?? 0,
      },
    };
  });

  return Response.json({ matches: enriched });
}
