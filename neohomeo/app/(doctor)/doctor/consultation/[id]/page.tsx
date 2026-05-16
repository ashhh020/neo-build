import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import ConsultationClient from "./ConsultationClient";

export default async function ConsultationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: appointmentId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  // Fetch appointment
  const { data: appointment } = await supabase
    .from("appointments")
    .select("id, patient_id, doctor_id, assessment_id, status, scheduled_at")
    .eq("id", appointmentId)
    .eq("doctor_id", user.id)
    .single();

  if (!appointment) redirect("/doctor/dashboard");

  // Fetch patient profile
  const { data: patient } = await supabase
    .from("profiles")
    .select("full_name, email")
    .eq("id", appointment.patient_id ?? "")
    .single();

  // Fetch assessment
  const assessment = appointment.assessment_id
    ? await supabase
        .from("assessments")
        .select("structured_summary, messages, chief_complaint")
        .eq("id", appointment.assessment_id)
        .single()
        .then(r => r.data)
    : null;

  // Fetch existing notes if any
  const { data: existingNotes } = await supabase
    .from("consultation_notes")
    .select("*")
    .eq("appointment_id", appointmentId)
    .maybeSingle();

  // Fetch care plan if generated
  const { data: carePlan } = await supabase
    .from("care_plans")
    .select("id, status")
    .eq("appointment_id", appointmentId)
    .maybeSingle();

  let summaryParsed: Record<string, unknown> | null = null;
  if (assessment?.structured_summary) {
    try {
      summaryParsed = JSON.parse(assessment.structured_summary);
    } catch {}
  }

  return (
    <ConsultationClient
      appointment={{
        id: appointmentId,
        patientId: appointment.patient_id ?? "",
        status: appointment.status,
        scheduledAt: appointment.scheduled_at,
      }}
      patient={{ name: patient?.full_name || "Patient", email: patient?.email || "" }}
      assessment={summaryParsed}
      existingNotes={existingNotes}
      carePlan={carePlan}
    />
  );
}
