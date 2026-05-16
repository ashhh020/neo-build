import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DoctorSidebar from "@/components/neo/DoctorSidebar";

export default async function DoctorLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name, email")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "doctor") {
    if (profile?.role === "patient") redirect("/dashboard");
    if (profile?.role === "admin") redirect("/admin/dashboard");
    redirect("/auth/login");
  }

  const { data: doctorProfile } = await supabase
    .from("doctor_profiles")
    .select("verification_status")
    .eq("user_id", user.id)
    .maybeSingle();

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <DoctorSidebar
        user={{ name: profile.full_name || "", email: profile.email || "" }}
        verificationStatus={doctorProfile?.verification_status ?? "pending"}
      />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
