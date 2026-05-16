import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronRight, Users } from "lucide-react";

export default async function DoctorPatientsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: appointments } = await supabase
    .from("appointments")
    .select("id, patient_id, scheduled_at, status")
    .eq("doctor_id", user.id)
    .order("scheduled_at", { ascending: false });

  // Unique patients
  const seenPatients = new Set<string>();
  const uniqueAppointments = (appointments || []).filter(a => {
    if (!a.patient_id) return false;
    if (seenPatients.has(a.patient_id)) return false;
    seenPatients.add(a.patient_id);
    return true;
  });

  const patientIds = uniqueAppointments.map(a => a.patient_id).filter((id): id is string => id !== null);
  const { data: patients } = patientIds.length > 0
    ? await supabase.from("profiles").select("id, full_name, email").in("id", patientIds)
    : { data: [] };
  const patientMap = new Map(patients?.map(p => [p.id, p]) || []);

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
      <div>
        <h1 className="font-heading font-bold text-2xl text-gray-900">My Patients</h1>
        <p className="text-sm text-gray-400 mt-1">{uniqueAppointments.length} unique patients</p>
      </div>

      {uniqueAppointments.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Users className="h-10 w-10 mx-auto mb-3 text-gray-300" />
            <p className="text-sm text-gray-400">No patients yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {uniqueAppointments.map(apt => {
            const patient = patientMap.get(apt.patient_id ?? "");
            return (
              <div
                key={apt.patient_id}
                className="flex items-center gap-4 p-4 bg-white border border-gray-100 rounded-xl"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EBF4FF] flex items-center justify-center font-bold text-[#2A5C8D] text-sm shrink-0">
                  {patient?.full_name?.split(" ").map(n => n[0]).join("").slice(0, 2) || "??"}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900">
                    {patient?.full_name || "Unknown"}
                  </p>
                  <p className="text-xs text-gray-400">{patient?.email}</p>
                </div>
                <Badge style={{ backgroundColor: "#EBF4FF", color: "#2A5C8D" }}>
                  {apt.status.replace("_", " ")}
                </Badge>
                <Link href={`/doctor/consultation/${apt.id}`}>
                  <Button size="sm" variant="outline">
                    View <ChevronRight className="ml-1 h-3 w-3" />
                  </Button>
                </Link>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
