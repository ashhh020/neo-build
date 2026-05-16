import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, ChevronRight, ClipboardList, Users } from "lucide-react";

const statusColors: Record<string, { bg: string; text: string; label: string }> = {
  scheduled: { bg: "#EBF4FF", text: "#2A5C8D", label: "Scheduled" },
  notes_added: { bg: "#FFFBEB", text: "#92400E", label: "Notes Added" },
  plan_generated: { bg: "#F5F0FF", text: "#8A2BE2", label: "Plan Ready" },
  completed: { bg: "#E6FFE6", text: "#166534", label: "Completed" },
  cancelled: { bg: "#FFF0F0", text: "#991B1B", label: "Cancelled" },
};

export default async function DoctorDashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: appointments } = await supabase
    .from("appointments")
    .select("id, patient_id, scheduled_at, status, assessment_id")
    .eq("doctor_id", user.id)
    .neq("status", "cancelled")
    .order("scheduled_at", { ascending: true })
    .limit(20);

  // Fetch patient names
  const patientIds = [...new Set((appointments?.map(a => a.patient_id) || []).filter((id): id is string => id !== null))];
  const { data: patientProfiles } = patientIds.length > 0
    ? await supabase.from("profiles").select("id, full_name, email").in("id", patientIds)
    : { data: [] };

  const profileMap = new Map(patientProfiles?.map(p => [p.id, p]) || []);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcoming = appointments?.filter(a => {
    if (!a.scheduled_at) return true;
    return new Date(a.scheduled_at) >= today;
  }) || [];

  const past = appointments?.filter(a => {
    if (!a.scheduled_at) return false;
    return new Date(a.scheduled_at) < today;
  }) || [];

  const stats = {
    total: appointments?.length || 0,
    pending: appointments?.filter(a => a.status === "scheduled").length || 0,
    needsNotes: appointments?.filter(a => a.status === "scheduled").length || 0,
    planReady: appointments?.filter(a => a.status === "plan_generated").length || 0,
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-8">
      <div>
        <h1 className="font-heading font-bold text-2xl text-gray-900">Doctor Dashboard</h1>
        <p className="text-sm text-gray-400 mt-1">
          {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Appointments", value: stats.total, icon: Calendar, color: "#2A5C8D" },
          { label: "Awaiting Notes", value: stats.needsNotes, icon: ClipboardList, color: "#F59E0B" },
          { label: "Plan Ready", value: stats.planReady, icon: ClipboardList, color: "#8A2BE2" },
          { label: "Upcoming", value: upcoming.length, icon: Users, color: "#4ECDC4" },
        ].map(stat => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center mb-3"
                style={{ backgroundColor: `${stat.color}15` }}
              >
                <stat.icon className="h-5 w-5" style={{ color: stat.color }} />
              </div>
              <div className="text-2xl font-heading font-bold text-gray-900">{stat.value}</div>
              <div className="text-xs text-gray-400 mt-0.5">{stat.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Upcoming appointments */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="font-heading text-base">Upcoming Appointments</CardTitle>
        </CardHeader>
        <CardContent>
          {upcoming.length === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center">No upcoming appointments</p>
          ) : (
            <div className="space-y-3">
              {upcoming.map(apt => {
                const patient = profileMap.get(apt.patient_id ?? "");
                const status = statusColors[apt.status] || statusColors.scheduled;
                return (
                  <div
                    key={apt.id}
                    className="flex items-center gap-4 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-semibold text-gray-900">
                          {patient?.full_name || "Unknown Patient"}
                        </p>
                        <Badge
                          className="text-xs"
                          style={{ backgroundColor: status.bg, color: status.text }}
                        >
                          {status.label}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-400">
                        {apt.scheduled_at
                          ? new Date(apt.scheduled_at).toLocaleString("en-US", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })
                          : "Time TBD"}
                      </p>
                    </div>
                    <Link href={`/doctor/consultation/${apt.id}`}>
                      <Button
                        size="sm"
                        className="text-white font-semibold"
                        style={{ backgroundColor: "#2A5C8D" }}
                      >
                        Open <ChevronRight className="ml-1 h-3 w-3" />
                      </Button>
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Past appointments */}
      {past.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-base">Past Appointments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {past.slice(0, 5).map(apt => {
                const patient = profileMap.get(apt.patient_id ?? "");
                const status = statusColors[apt.status] || statusColors.scheduled;
                return (
                  <div
                    key={apt.id}
                    className="flex items-center gap-4 p-3 rounded-xl bg-gray-50"
                  >
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-700">
                        {patient?.full_name || "Unknown Patient"}
                      </p>
                      <p className="text-xs text-gray-400">
                        {apt.scheduled_at
                          ? new Date(apt.scheduled_at).toLocaleDateString("en-US", { dateStyle: "medium" })
                          : "Date TBD"}
                      </p>
                    </div>
                    <Badge style={{ backgroundColor: status.bg, color: status.text }}>
                      {status.label}
                    </Badge>
                    <Link href={`/doctor/consultation/${apt.id}`}>
                      <Button size="sm" variant="outline">View</Button>
                    </Link>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
