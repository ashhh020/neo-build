import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Brain, Calendar, ChevronRight, Leaf } from "lucide-react";

export default async function PatientDashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .single();

  // Fetch latest approved care plan
  const { data: activePlan } = await supabase
    .from("care_plans")
    .select("id, diet_plan, lifestyle_recommendations, follow_up_instructions, created_at")
    .eq("patient_id", user.id)
    .eq("status", "approved")
    .order("approved_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  // Fetch upcoming appointments
  const { data: appointments } = await supabase
    .from("appointments")
    .select("id, scheduled_at, status, doctor_id")
    .eq("patient_id", user.id)
    .neq("status", "cancelled")
    .gte("scheduled_at", new Date().toISOString())
    .order("scheduled_at", { ascending: true })
    .limit(3);

  // Fetch doctor names for appointments
  const doctorIds = [...new Set((appointments?.map(a => a.doctor_id) || []).filter((id): id is string => id !== null))];
  const { data: doctorProfiles } = doctorIds.length > 0
    ? await supabase.from("profiles").select("id, full_name").in("id", doctorIds)
    : { data: [] };
  const doctorMap = new Map(doctorProfiles?.map(d => [d.id, d.full_name]) || []);

  // Fetch today's diet tracking
  const today = new Date().toISOString().split("T")[0];
  const { data: todayTracking } = activePlan
    ? await supabase
        .from("diet_tracking")
        .select("completed")
        .eq("care_plan_id", activePlan.id)
        .eq("patient_id", user.id)
        .eq("date", today)
    : { data: [] };

  const dietPlan = activePlan?.diet_plan as Record<string, string[]> | null;
  const totalItems = dietPlan
    ? Object.values(dietPlan)
        .filter(v => Array.isArray(v))
        .reduce((sum, arr) => sum + arr.length, 0)
    : 0;
  const completedItems = todayTracking?.filter(t => t.completed).length || 0;

  const firstName = profile?.full_name?.split(" ")[0] || "there";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="font-heading font-bold text-2xl text-gray-900">
          {greeting}, {firstName} 👋
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </p>
      </div>

      {/* No care plan CTA */}
      {!activePlan && (
        <Card
          className="border-2"
          style={{ borderColor: "#8A2BE2", background: "linear-gradient(135deg, #F5F0FF, white)" }}
        >
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
                style={{ background: "linear-gradient(135deg, #8A2BE2, #6A1DB2)" }}
              >
                <Brain className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-heading font-semibold text-gray-900 mb-1">
                  Start your healing journey
                </h3>
                <p className="text-sm text-gray-500 mb-4">
                  Take a Dr. Neo assessment to get matched with a homeopathic doctor and receive
                  your personalized care plan.
                </p>
                <Link href="/assessment">
                  <Button
                    className="text-white font-semibold"
                    style={{ backgroundColor: "#8A2BE2" }}
                  >
                    Start Assessment <ChevronRight className="ml-1.5 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Today's Diet Progress */}
      {activePlan && totalItems > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-heading flex items-center gap-2">
                <Leaf className="h-4 w-4 text-[#4ECDC4]" /> Today&apos;s Diet Plan
              </CardTitle>
              <Link href="/care-plan">
                <Button size="sm" variant="ghost" className="text-xs text-[#2A5C8D]">
                  View all <ChevronRight className="ml-0.5 h-3 w-3" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 mb-3">
              <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${totalItems > 0 ? (completedItems / totalItems) * 100 : 0}%`,
                    backgroundColor: "#4ECDC4",
                  }}
                />
              </div>
              <span className="text-sm font-semibold text-gray-700 shrink-0">
                {completedItems}/{totalItems}
              </span>
            </div>
            <p className="text-xs text-gray-400">
              {completedItems === totalItems && totalItems > 0
                ? "Amazing! All done for today 🎉"
                : `${totalItems - completedItems} items remaining today`}
            </p>
            <Link href="/care-plan">
              <Button
                className="mt-3 w-full font-semibold text-white"
                style={{ backgroundColor: "#4ECDC4" }}
              >
                Track Today&apos;s Meals
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Upcoming appointments */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-heading flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#2A5C8D]" /> Upcoming Appointments
            </CardTitle>
            <Link href="/appointments">
              <Button size="sm" variant="ghost" className="text-xs text-[#2A5C8D]">
                View all <ChevronRight className="ml-0.5 h-3 w-3" />
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {!appointments || appointments.length === 0 ? (
            <div className="text-center py-4">
              <p className="text-sm text-gray-400 mb-3">No upcoming appointments</p>
              {activePlan && (
                <Link href="/doctors">
                  <Button size="sm" variant="outline" style={{ color: "#2A5C8D" }}>
                    Browse Doctors
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {appointments.map(apt => (
                <div
                  key={apt.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-gray-50"
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      Dr. {doctorMap.get(apt.doctor_id ?? "") || "Doctor"}
                    </p>
                    <p className="text-xs text-gray-400">
                      {apt.scheduled_at
                        ? new Date(apt.scheduled_at).toLocaleString("en-US", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })
                        : "Time TBD"}
                    </p>
                  </div>
                  <Badge style={{ backgroundColor: "#EBF4FF", color: "#2A5C8D" }}>
                    {apt.status.replace("_", " ")}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Active care plan summary */}
      {activePlan && (
        <Card className="border-[#4ECDC4]/30 bg-teal-50">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-heading font-semibold text-gray-900">Active Care Plan</h3>
              <Badge style={{ backgroundColor: "#E6FFE6", color: "#166534" }}>✓ Approved</Badge>
            </div>
            {activePlan.lifestyle_recommendations &&
              (activePlan.lifestyle_recommendations as string[]).slice(0, 2).map((rec, i) => (
                <p key={i} className="text-sm text-gray-600 flex items-start gap-2 mb-1">
                  <span className="text-[#4ECDC4]">→</span> {rec}
                </p>
              ))}
            <Link href="/care-plan">
              <Button
                className="mt-3 font-semibold"
                variant="outline"
                style={{ borderColor: "#4ECDC4", color: "#0F766E" }}
              >
                View Full Care Plan <ChevronRight className="ml-1.5 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
