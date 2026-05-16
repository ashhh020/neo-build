import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import CarePlanReviewClient from "./CarePlanReviewClient";

export default async function CarePlanReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: carePlanId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: plan } = await supabase
    .from("care_plans")
    .select("*")
    .eq("id", carePlanId)
    .eq("doctor_id", user.id)
    .single();

  if (!plan) redirect("/doctor/dashboard");

  const { data: patient } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", plan.patient_id)
    .single();

  return (
    <CarePlanReviewClient
      plan={plan}
      patientName={patient?.full_name || "Patient"}
    />
  );
}
