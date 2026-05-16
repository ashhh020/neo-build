import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { getGeminiFlash } from "@/lib/gemini/client";
import { buildCarePlanPrompt } from "@/lib/gemini/prompts/care-plan";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { appointmentId } = await request.json() as { appointmentId: string };

  // Fetch appointment + consultation notes + assessment
  const { data: appointment } = await supabase
    .from("appointments")
    .select("id, patient_id, doctor_id, assessment_id")
    .eq("id", appointmentId)
    .eq("doctor_id", user.id)
    .single();

  if (!appointment) return Response.json({ error: "Appointment not found" }, { status: 404 });

  const [{ data: notes }, { data: assessment }, { data: patientProfile }] = await Promise.all([
    supabase
      .from("consultation_notes")
      .select("*")
      .eq("appointment_id", appointmentId)
      .single(),
    appointment.assessment_id
      ? supabase
          .from("assessments")
          .select("structured_summary")
          .eq("id", appointment.assessment_id)
          .single()
      : Promise.resolve({ data: null }),
    supabase
      .from("profiles")
      .select("full_name")
      .eq("id", appointment.patient_id ?? "")
      .single(),
  ]);

  if (!notes) return Response.json({ error: "Consultation notes not found" }, { status: 404 });

  const assessmentSummary = assessment?.structured_summary || "No prior assessment available";
  const patientName = patientProfile?.full_name || "Patient";

  const model = getGeminiFlash();
  const prompt = buildCarePlanPrompt(assessmentSummary, notes, patientName);
  const result = await model.generateContent(prompt);
  const raw = result.response.text().trim();
  const jsonText = raw.replace(/^```json\n?/, "").replace(/\n?```$/, "").trim();

  let carePlan: Record<string, unknown>;
  try {
    carePlan = JSON.parse(jsonText);
  } catch {
    return Response.json({ error: "Failed to parse care plan" }, { status: 500 });
  }

  // Use admin client to bypass RLS for server-side insert
  const adminClient = createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { data: createdPlan, error } = await adminClient.from("care_plans").insert({
    appointment_id: appointmentId,
    patient_id: appointment.patient_id,
    doctor_id: appointment.doctor_id,
    ai_draft: carePlan,
    diet_plan: carePlan.diet_plan,
    precautions: carePlan.precautions,
    lifestyle_recommendations: carePlan.lifestyle_recommendations,
    follow_up_instructions: carePlan.follow_up_instructions as string,
    status: "draft",
  }).select("id").single();

  if (error) return Response.json({ error: error.message }, { status: 500 });

  // Update appointment status
  await adminClient
    .from("appointments")
    .update({ status: "plan_generated" })
    .eq("id", appointmentId);

  return Response.json({ carePlanId: createdPlan.id });
}
