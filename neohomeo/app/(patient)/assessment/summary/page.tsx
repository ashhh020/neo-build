import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AssessmentSummaryClient from "./AssessmentSummaryClient";

export default async function SummaryPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id: assessmentId } = await searchParams;
  if (!assessmentId) redirect("/assessment");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: assessment } = await supabase
    .from("assessments")
    .select("id, structured_summary, status")
    .eq("id", assessmentId)
    .eq("patient_id", user.id)
    .single();

  if (!assessment?.structured_summary) redirect("/assessment");

  let summary: Record<string, unknown>;
  try {
    summary = JSON.parse(assessment.structured_summary);
  } catch {
    redirect("/assessment");
  }

  return <AssessmentSummaryClient assessmentId={assessmentId} summary={summary} />;
}
