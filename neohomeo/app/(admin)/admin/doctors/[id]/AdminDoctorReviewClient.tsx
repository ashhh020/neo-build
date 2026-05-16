"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { CheckCircle, Loader2, X, ExternalLink } from "lucide-react";

interface DoctorProfile {
  id: string;
  user_id: string;
  specialties: string[] | null;
  bio: string | null;
  languages: string[] | null;
  consultation_fee: number | null;
  calendly_url: string | null;
  years_experience: number | null;
  license_number: string | null;
  license_doc_url: string | null;
  verification_status: string;
  rejection_reason: string | null;
  created_at: string | null;
}

export default function AdminDoctorReviewClient({
  doctorId,
  profile,
  doctorProfile,
}: {
  doctorId: string;
  profile: { name: string; email: string };
  doctorProfile: DoctorProfile;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  async function handleApprove() {
    setLoading(true);
    const { error } = await supabase
      .from("doctor_profiles")
      .update({ verification_status: "approved", rejection_reason: null })
      .eq("user_id", doctorId);

    if (error) {
      toast.error("Failed to approve");
    } else {
      toast.success(`${profile.name} approved as a verified doctor!`);
      router.push("/admin/doctors");
    }
    setLoading(false);
  }

  async function handleReject() {
    if (!rejectionReason.trim()) {
      toast.error("Please provide a rejection reason");
      return;
    }
    setLoading(true);
    const { error } = await supabase
      .from("doctor_profiles")
      .update({ verification_status: "rejected", rejection_reason: rejectionReason })
      .eq("user_id", doctorId);

    if (error) {
      toast.error("Failed to reject");
    } else {
      toast.success("Doctor rejected");
      router.push("/admin/doctors");
    }
    setLoading(false);
  }

  const status = doctorProfile.verification_status;

  return (
    <div className="max-w-2xl mx-auto px-6 py-8 space-y-6">
      <div>
        <h1 className="font-heading font-bold text-2xl text-gray-900">Doctor Review</h1>
        <p className="text-sm text-gray-400 mt-1">Review credentials and make a decision</p>
      </div>

      {/* Status */}
      {status !== "pending" && (
        <Badge
          className="text-sm font-semibold px-3 py-1"
          style={{
            backgroundColor: status === "approved" ? "#E6FFE6" : "#FFF0F0",
            color: status === "approved" ? "#166534" : "#991B1B",
          }}
        >
          {status === "approved" ? "✓ Already Approved" : `✗ Rejected — ${doctorProfile.rejection_reason}`}
        </Badge>
      )}

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-heading">Doctor Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-gray-400 text-xs">Full Name</p>
              <p className="font-medium">{profile.name}</p>
            </div>
            <div>
              <p className="text-gray-400 text-xs">Email</p>
              <p className="font-medium">{profile.email}</p>
            </div>
            <div>
              <p className="text-gray-400 text-xs">License Number</p>
              <p className="font-medium">{doctorProfile.license_number || "Not provided"}</p>
            </div>
            <div>
              <p className="text-gray-400 text-xs">Experience</p>
              <p className="font-medium">{doctorProfile.years_experience || 0} years</p>
            </div>
            <div>
              <p className="text-gray-400 text-xs">Consultation Fee</p>
              <p className="font-medium">${doctorProfile.consultation_fee || 0}</p>
            </div>
            <div>
              <p className="text-gray-400 text-xs">Applied</p>
              <p className="font-medium">
                {doctorProfile.created_at ? new Date(doctorProfile.created_at).toLocaleDateString("en-US", { dateStyle: "medium" }) : "—"}
              </p>
            </div>
          </div>

          {doctorProfile.specialties && (
            <div>
              <p className="text-gray-400 text-xs mb-1">Specialties</p>
              <div className="flex flex-wrap gap-1.5">
                {doctorProfile.specialties.map(s => (
                  <Badge key={s} style={{ backgroundColor: "#EBF4FF", color: "#2A5C8D" }}>
                    {s}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {doctorProfile.bio && (
            <div>
              <p className="text-gray-400 text-xs mb-1">Bio</p>
              <p className="text-sm text-gray-700">{doctorProfile.bio}</p>
            </div>
          )}

          {doctorProfile.calendly_url && (
            <div>
              <p className="text-gray-400 text-xs mb-1">Calendly URL</p>
              <a
                href={doctorProfile.calendly_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-[#2A5C8D] flex items-center gap-1 hover:underline"
              >
                {doctorProfile.calendly_url} <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}

          {doctorProfile.license_doc_url && (
            <div>
              <p className="text-gray-400 text-xs mb-1">License Document</p>
              <a
                href={doctorProfile.license_doc_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-[#2A5C8D] flex items-center gap-1 hover:underline"
              >
                View Document <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}
        </CardContent>
      </Card>

      {status === "pending" && (
        <div className="space-y-4">
          <Button
            onClick={handleApprove}
            disabled={loading}
            className="w-full h-11 text-white font-semibold"
            style={{ backgroundColor: "#166534" }}
          >
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle className="mr-2 h-4 w-4" />
            )}
            Approve Doctor
          </Button>

          <Separator />

          <div className="space-y-2">
            <Label>Rejection Reason</Label>
            <Input
              value={rejectionReason}
              onChange={e => setRejectionReason(e.target.value)}
              placeholder="Reason for rejection (required if rejecting)"
            />
          </div>
          <Button
            onClick={handleReject}
            disabled={loading}
            variant="outline"
            className="w-full border-red-200 text-red-600 hover:bg-red-50"
          >
            <X className="mr-2 h-4 w-4" />
            Reject Application
          </Button>
        </div>
      )}
    </div>
  );
}
