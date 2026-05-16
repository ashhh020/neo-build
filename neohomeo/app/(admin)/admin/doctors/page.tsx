import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";

export default async function AdminDoctorsPage() {
  const supabase = await createClient();

  const { data: doctorProfiles } = await supabase
    .from("doctor_profiles")
    .select("user_id, verification_status, license_number, created_at, specialties")
    .order("created_at", { ascending: false });

  const doctorIds = doctorProfiles?.map(d => d.user_id) || [];
  const { data: profiles } = doctorIds.length > 0
    ? await supabase.from("profiles").select("id, full_name, email").in("id", doctorIds)
    : { data: [] };

  const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);

  const pending = doctorProfiles?.filter(d => d.verification_status === "pending") || [];
  const reviewed = doctorProfiles?.filter(d => d.verification_status !== "pending") || [];

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-8">
      <div>
        <h1 className="font-heading font-bold text-2xl text-gray-900">Doctor Verification</h1>
        <p className="text-sm text-gray-400 mt-1">Review and approve doctor applications</p>
      </div>

      {/* Pending */}
      <div>
        <h2 className="font-heading font-semibold text-lg text-gray-900 mb-3">
          Pending Review ({pending.length})
        </h2>
        {pending.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-gray-400">
              No pending applications
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {pending.map(doc => {
              const profile = profileMap.get(doc.user_id);
              return (
                <div
                  key={doc.user_id}
                  className="flex items-center gap-4 p-4 bg-amber-50 border border-amber-200 rounded-xl"
                >
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900">
                      {profile?.full_name || "Unknown Doctor"}
                    </p>
                    <p className="text-xs text-gray-400">{profile?.email}</p>
                    {doc.specialties && (
                      <p className="text-xs text-gray-500 mt-0.5">
                        {doc.specialties.slice(0, 2).join(", ")}
                      </p>
                    )}
                    <p className="text-xs text-gray-400 mt-0.5">
                      Applied {doc.created_at ? new Date(doc.created_at).toLocaleDateString("en-US", { dateStyle: "medium" }) : "—"}
                    </p>
                  </div>
                  <Badge style={{ backgroundColor: "#FFFBEB", color: "#92400E" }}>⏳ Pending</Badge>
                  <Link href={`/admin/doctors/${doc.user_id}`}>
                    <Button
                      size="sm"
                      className="text-white"
                      style={{ backgroundColor: "#2A5C8D" }}
                    >
                      Review <ChevronRight className="ml-1 h-3 w-3" />
                    </Button>
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Reviewed */}
      {reviewed.length > 0 && (
        <div>
          <h2 className="font-heading font-semibold text-lg text-gray-900 mb-3">
            Reviewed ({reviewed.length})
          </h2>
          <div className="space-y-2">
            {reviewed.map(doc => {
              const profile = profileMap.get(doc.user_id);
              const isApproved = doc.verification_status === "approved";
              return (
                <div
                  key={doc.user_id}
                  className="flex items-center gap-4 p-3 bg-white border border-gray-100 rounded-xl"
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {profile?.full_name || "Unknown"}
                    </p>
                    <p className="text-xs text-gray-400">{profile?.email}</p>
                  </div>
                  <Badge
                    style={{
                      backgroundColor: isApproved ? "#E6FFE6" : "#FFF0F0",
                      color: isApproved ? "#166534" : "#991B1B",
                    }}
                  >
                    {isApproved ? "✓ Approved" : "✗ Rejected"}
                  </Badge>
                  <Link href={`/admin/doctors/${doc.user_id}`}>
                    <Button size="sm" variant="outline">View</Button>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
