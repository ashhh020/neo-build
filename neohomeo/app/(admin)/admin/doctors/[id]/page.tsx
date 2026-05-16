import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AdminDoctorReviewClient from "./AdminDoctorReviewClient";

export default async function AdminDoctorReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: doctorId } = await params;
  const supabase = await createClient();

  const [{ data: profile }, { data: doctorProfile }] = await Promise.all([
    supabase.from("profiles").select("full_name, email").eq("id", doctorId).single(),
    supabase.from("doctor_profiles").select("*").eq("user_id", doctorId).single(),
  ]);

  if (!doctorProfile) redirect("/admin/doctors");

  return (
    <AdminDoctorReviewClient
      doctorId={doctorId}
      profile={{ name: profile?.full_name || "", email: profile?.email || "" }}
      doctorProfile={doctorProfile}
    />
  );
}
