import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getGeminiFlash } from "@/lib/gemini/client";
import { buildSummarizePrompt } from "@/lib/gemini/prompts/summarize";

export async function POST(request: NextRequest) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { assessmentId } = await request.json() as { assessmentId: string };

  // Fetch the current assessment
  const { data: assessment, error } = await supabase
    .from("assessments")
    .select("messages, patient_id")
    .eq("id", assessmentId)
    .eq("patient_id", user.id)
    .single();

  if (error || !assessment) {
    return Response.json({ error: "Assessment not found" }, { status: 404 });
  }

  const messages = assessment.messages as Array<{ role: string; content: string }>;
  const model = getGeminiFlash();

  const prompt = buildSummarizePrompt(messages);
  const result = await model.generateContent(prompt);
  const raw = result.response.text().trim();

  // Strip markdown code fences if present
  const jsonText = raw.replace(/^```json\n?/, "").replace(/\n?```$/, "").trim();

  let summary: Record<string, unknown>;
  try {
    summary = JSON.parse(jsonText);
  } catch {
    return Response.json({ error: "Failed to parse AI summary" }, { status: 500 });
  }

  const summaryText = JSON.stringify(summary);

  // Update assessment record
  const { error: updateError } = await supabase
    .from("assessments")
    .update({
      structured_summary: summaryText,
      chief_complaint: summary.chief_complaint as string,
      modalities: JSON.stringify(summary.modalities),
      constitution: summary.constitution_hints as string,
      lifestyle_notes: JSON.stringify(summary.lifestyle),
      status: "completed",
    })
    .eq("id", assessmentId)
    .eq("patient_id", user.id);

  if (updateError) {
    return Response.json({ error: updateError.message }, { status: 500 });
  }

  return Response.json({ summary, assessmentId });
}
