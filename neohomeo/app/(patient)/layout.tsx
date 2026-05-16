import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PatientSidebar from "@/components/neo/PatientSidebar";

export default async function PatientLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name, email")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "patient") {
    if (profile?.role === "doctor") redirect("/doctor/dashboard");
    if (profile?.role === "admin") redirect("/admin/dashboard");
    redirect("/auth/login");
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <PatientSidebar user={{ name: profile.full_name || "", email: profile.email || "" }} />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
