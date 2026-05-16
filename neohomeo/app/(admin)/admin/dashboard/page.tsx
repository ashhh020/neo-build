import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronRight, ShieldCheck, Users } from "lucide-react";

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const [
    { data: pending },
    { data: approved },
    { data: patients },
  ] = await Promise.all([
    supabase.from("doctor_profiles").select("id").eq("verification_status", "pending"),
    supabase.from("doctor_profiles").select("id").eq("verification_status", "approved"),
    supabase.from("profiles").select("id").eq("role", "patient"),
  ]);

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-8">
      <div>
        <h1 className="font-heading font-bold text-2xl text-gray-900">Admin Dashboard</h1>
        <p className="text-sm text-gray-400 mt-1">NeoHomeo platform overview</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
              style={{ backgroundColor: "#FFFBEB" }}
            >
              <ShieldCheck className="h-5 w-5 text-amber-500" />
            </div>
            <div className="text-3xl font-heading font-bold text-gray-900">{pending?.length || 0}</div>
            <div className="text-xs text-gray-400 mt-1">Pending Verifications</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
              style={{ backgroundColor: "#E6FFE6" }}
            >
              <ShieldCheck className="h-5 w-5 text-green-500" />
            </div>
            <div className="text-3xl font-heading font-bold text-gray-900">{approved?.length || 0}</div>
            <div className="text-xs text-gray-400 mt-1">Approved Doctors</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
              style={{ backgroundColor: "#EBF4FF" }}
            >
              <Users className="h-5 w-5 text-[#2A5C8D]" />
            </div>
            <div className="text-3xl font-heading font-bold text-gray-900">{patients?.length || 0}</div>
            <div className="text-xs text-gray-400 mt-1">Total Patients</div>
          </CardContent>
        </Card>
      </div>

      {(pending?.length || 0) > 0 && (
        <Card className="border-amber-200">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-heading text-amber-700">
                Pending Doctor Verifications
              </CardTitle>
              <Link href="/admin/doctors">
                <Button size="sm" style={{ backgroundColor: "#2A5C8D", color: "white" }}>
                  Review All <ChevronRight className="ml-1 h-3 w-3" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-amber-800">
              {pending?.length} doctor{(pending?.length || 0) !== 1 ? "s" : ""} waiting for approval.
              Review their credentials and approve or reject.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
