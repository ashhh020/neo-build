import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import CarePlanClient from "./CarePlanClient";

export default async function CarePlanPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: plan } = await supabase
    .from("care_plans")
    .select("*")
    .eq("patient_id", user.id)
    .eq("status", "approved")
    .order("approved_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!plan) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-16 text-center">
        <div className="text-5xl mb-4">🌱</div>
        <h1 className="font-heading font-bold text-2xl text-gray-900 mb-2">
          No Care Plan Yet
        </h1>
        <p className="text-gray-500">
          Complete a Dr. Neo assessment, book a consultation, and your doctor will create a
          personalized care plan for you.
        </p>
      </div>
    );
  }

  // Fetch today's tracking
  const today = new Date().toISOString().split("T")[0];
  const { data: tracking } = await supabase
    .from("diet_tracking")
    .select("*")
    .eq("care_plan_id", plan.id)
    .eq("patient_id", user.id)
    .eq("date", today);

  return (
    <CarePlanClient
      plan={plan}
      userId={user.id}
      todayTracking={tracking || []}
      today={today}
    />
  );
}
