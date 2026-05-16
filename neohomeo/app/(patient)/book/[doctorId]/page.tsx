import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import BookingClient from "./BookingClient";

export default async function BookPage({
  params,
  searchParams,
}: {
  params: Promise<{ doctorId: string }>;
  searchParams: Promise<{ assessment?: string }>;
}) {
  const { doctorId } = await params;
  const { assessment: assessmentId } = await searchParams;

  if (!assessmentId) redirect("/assessment");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  // Fetch patient info for Calendly prefill
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email")
    .eq("id", user.id)
    .single();

  // Fetch doctor info
  const [{ data: doctorProfile }, { data: doctorAccount }] = await Promise.all([
    supabase
      .from("doctor_profiles")
      .select("calendly_url, bio, specialties, years_experience, consultation_fee, languages")
      .eq("user_id", doctorId)
      .eq("verification_status", "approved")
      .single(),
    supabase.from("profiles").select("full_name").eq("id", doctorId).single(),
  ]);

  if (!doctorProfile?.calendly_url) redirect("/assessment/summary");

  return (
    <BookingClient
      doctor={{
        id: doctorId,
        full_name: doctorAccount?.full_name || "Doctor",
        calendly_url: doctorProfile.calendly_url,
        bio: doctorProfile.bio || "",
        specialties: doctorProfile.specialties || [],
        years_experience: doctorProfile.years_experience || 0,
        consultation_fee: doctorProfile.consultation_fee || 0,
        languages: doctorProfile.languages || [],
      }}
      patient={{
        name: profile?.full_name || "",
        email: profile?.email || "",
      }}
      assessmentId={assessmentId}
    />
  );
}
