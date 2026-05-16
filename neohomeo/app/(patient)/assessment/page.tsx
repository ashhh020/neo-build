import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AssessmentClientPage from "./AssessmentClientPage";

export default async function AssessmentPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  // Check for an existing in-progress assessment
  const { data: existing } = await supabase
    .from("assessments")
    .select("id, messages, status")
    .eq("patient_id", user.id)
    .eq("status", "in_progress")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  let assessmentId: string;
  let initialMessages: Array<{ role: "user" | "model"; content: string }> = [];

  if (existing) {
    assessmentId = existing.id;
    initialMessages = (existing.messages as Array<{ role: "user" | "model"; content: string }>) || [];
  } else {
    // Create a new assessment
    const { data: created, error } = await supabase
      .from("assessments")
      .insert({ patient_id: user.id, messages: [], status: "in_progress", summary: "" })
      .select("id")
      .single();

    if (error || !created) redirect("/dashboard");
    assessmentId = created.id;
  }

  return (
    <AssessmentClientPage
      assessmentId={assessmentId}
      initialMessages={initialMessages}
    />
  );
}
