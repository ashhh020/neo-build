import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, ChevronRight } from "lucide-react";

const statusConfig: Record<string, { bg: string; text: string; label: string }> = {
  scheduled: { bg: "#EBF4FF", text: "#2A5C8D", label: "Scheduled" },
  notes_added: { bg: "#FFFBEB", text: "#92400E", label: "Notes Added" },
  plan_generated: { bg: "#F5F0FF", text: "#8A2BE2", label: "Plan Ready" },
  completed: { bg: "#E6FFE6", text: "#166534", label: "Completed" },
  cancelled: { bg: "#FFF0F0", text: "#991B1B", label: "Cancelled" },
};

export default async function AppointmentsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: appointments } = await supabase
    .from("appointments")
    .select("id, doctor_id, scheduled_at, status")
    .eq("patient_id", user.id)
    .order("scheduled_at", { ascending: false });

  const doctorIds = [...new Set((appointments?.map(a => a.doctor_id) || []).filter((id): id is string => id !== null))];
  const { data: doctors } = doctorIds.length > 0
    ? await supabase.from("profiles").select("id, full_name").in("id", doctorIds)
    : { data: [] };
  const doctorMap = new Map(doctors?.map(d => [d.id, d.full_name]) || []);

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
      <div>
        <h1 className="font-heading font-bold text-2xl text-gray-900">My Appointments</h1>
        <p className="text-sm text-gray-400 mt-1">Your consultation history</p>
      </div>

      <Card>
        <CardContent className="p-0">
          {!appointments || appointments.length === 0 ? (
            <div className="py-12 text-center">
              <Calendar className="h-10 w-10 mx-auto mb-3 text-gray-300" />
              <p className="text-sm text-gray-400 mb-3">No appointments yet</p>
              <Link href="/assessment">
                <Button style={{ backgroundColor: "#2A5C8D", color: "white" }}>
                  Start Assessment
                </Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {appointments.map(apt => {
                const status = statusConfig[apt.status] || statusConfig.scheduled;
                return (
                  <div key={apt.id} className="flex items-center gap-4 p-4">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: "#EBF4FF" }}
                    >
                      <Calendar className="h-5 w-5 text-[#2A5C8D]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900">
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
                    <Badge style={{ backgroundColor: status.bg, color: status.text }}>
                      {status.label}
                    </Badge>
                    {apt.status === "plan_generated" || apt.status === "completed" ? (
                      <Link href="/care-plan">
                        <Button size="sm" variant="outline" style={{ color: "#2A5C8D" }}>
                          Plan <ChevronRight className="ml-1 h-3 w-3" />
                        </Button>
                      </Link>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
