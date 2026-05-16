"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Loader2, Plus, X } from "lucide-react";

export default function DoctorProfilePage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [calendlyUrl, setCalendlyUrl] = useState("");
  const [consultationFee, setConsultationFee] = useState("");
  const [yearsExperience, setYearsExperience] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);
  const [newSpecialty, setNewSpecialty] = useState("");
  const [newLanguage, setNewLanguage] = useState("");
  const [verificationStatus, setVerificationStatus] = useState("pending");
  const [rejectionReason, setRejectionReason] = useState("");

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [{ data: profile }, { data: doctorProfile }] = await Promise.all([
        supabase.from("profiles").select("full_name").eq("id", user.id).single(),
        supabase.from("doctor_profiles").select("*").eq("user_id", user.id).maybeSingle(),
      ]);

      if (profile) setFullName(profile.full_name || "");
      if (doctorProfile) {
        setBio(doctorProfile.bio || "");
        setCalendlyUrl(doctorProfile.calendly_url || "");
        setConsultationFee(String(doctorProfile.consultation_fee || ""));
        setYearsExperience(String(doctorProfile.years_experience || ""));
        setLicenseNumber(doctorProfile.license_number || "");
        setSpecialties(doctorProfile.specialties || []);
        setLanguages(doctorProfile.languages || []);
        setVerificationStatus(doctorProfile.verification_status || "pending");
        setRejectionReason(doctorProfile.rejection_reason || "");
      }
      setLoading(false);
    }
    load();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Update profile name
    await supabase.from("profiles").update({ full_name: fullName }).eq("id", user.id);

    // Upsert doctor profile
    const { error } = await supabase.from("doctor_profiles").upsert({
      user_id: user.id,
      bio,
      calendly_url: calendlyUrl,
      consultation_fee: consultationFee ? parseFloat(consultationFee) : null,
      years_experience: yearsExperience ? parseInt(yearsExperience) : null,
      license_number: licenseNumber,
      specialties,
      languages,
    }, { onConflict: "user_id" });

    if (error) {
      toast.error("Failed to save profile");
    } else {
      toast.success("Profile saved successfully!");
    }
    setSaving(false);
  }

  function addSpecialty() {
    if (newSpecialty.trim() && !specialties.includes(newSpecialty.trim())) {
      setSpecialties([...specialties, newSpecialty.trim()]);
      setNewSpecialty("");
    }
  }

  function addLanguage() {
    if (newLanguage.trim() && !languages.includes(newLanguage.trim())) {
      setLanguages([...languages, newLanguage.trim()]);
      setNewLanguage("");
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-6 w-6 animate-spin text-[#2A5C8D]" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-8 space-y-6">
      <div>
        <h1 className="font-heading font-bold text-2xl text-gray-900">Doctor Profile</h1>
        <p className="text-sm text-gray-400 mt-1">Complete your profile to receive patient bookings</p>
      </div>

      {/* Verification status */}
      <Card
        className={`border-2 ${
          verificationStatus === "approved"
            ? "border-green-200 bg-green-50"
            : verificationStatus === "rejected"
            ? "border-red-200 bg-red-50"
            : "border-amber-200 bg-amber-50"
        }`}
      >
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <Badge
              className="font-semibold"
              style={{
                backgroundColor:
                  verificationStatus === "approved"
                    ? "#E6FFE6"
                    : verificationStatus === "rejected"
                    ? "#FFF0F0"
                    : "#FFFBEB",
                color:
                  verificationStatus === "approved"
                    ? "#166534"
                    : verificationStatus === "rejected"
                    ? "#991B1B"
                    : "#92400E",
              }}
            >
              {verificationStatus === "approved"
                ? "✓ Approved"
                : verificationStatus === "rejected"
                ? "✗ Rejected"
                : "⏳ Pending Review"}
            </Badge>
            <span className="text-sm text-gray-600">
              {verificationStatus === "approved"
                ? "Your account is active. Patients can book with you."
                : verificationStatus === "rejected"
                ? `Reason: ${rejectionReason || "Contact support for details."}`
                : "Admin will review your profile within 24 hours."}
            </span>
          </div>
        </CardContent>
      </Card>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input value={fullName} onChange={e => setFullName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Professional Bio</Label>
              <Textarea
                value={bio}
                onChange={e => setBio(e.target.value)}
                placeholder="Describe your practice, approach, and areas of focus..."
                rows={4}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Years of Experience</Label>
                <Input
                  type="number"
                  value={yearsExperience}
                  onChange={e => setYearsExperience(e.target.value)}
                  min={0}
                />
              </div>
              <div className="space-y-2">
                <Label>Consultation Fee ($)</Label>
                <Input
                  type="number"
                  value={consultationFee}
                  onChange={e => setConsultationFee(e.target.value)}
                  min={0}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>License Number</Label>
              <Input
                value={licenseNumber}
                onChange={e => setLicenseNumber(e.target.value)}
                placeholder="e.g. HMC-2023-001"
              />
            </div>
          </CardContent>
        </Card>

        {/* Calendly */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Scheduling</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <Label>Your Calendly Scheduling URL</Label>
              <Input
                type="url"
                value={calendlyUrl}
                onChange={e => setCalendlyUrl(e.target.value)}
                placeholder="https://calendly.com/your-name/consultation"
              />
              <p className="text-xs text-gray-400">
                Patients will book directly through your Calendly link. Create a free account at calendly.com.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Specialties */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Specialties</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {specialties.map(s => (
                <Badge
                  key={s}
                  className="pr-1 cursor-pointer"
                  style={{ backgroundColor: "#EBF4FF", color: "#2A5C8D" }}
                >
                  {s}
                  <button
                    type="button"
                    onClick={() => setSpecialties(specialties.filter(x => x !== s))}
                    className="ml-1 hover:text-red-500"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={newSpecialty}
                onChange={e => setNewSpecialty(e.target.value)}
                placeholder="e.g. Classical Homeopathy"
                onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addSpecialty())}
              />
              <Button type="button" variant="outline" onClick={addSpecialty}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Languages */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Languages</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {languages.map(l => (
                <Badge
                  key={l}
                  className="pr-1"
                  style={{ backgroundColor: "#E6FFFE", color: "#0F766E" }}
                >
                  {l}
                  <button
                    type="button"
                    onClick={() => setLanguages(languages.filter(x => x !== l))}
                    className="ml-1 hover:text-red-500"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={newLanguage}
                onChange={e => setNewLanguage(e.target.value)}
                placeholder="e.g. English"
                onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addLanguage())}
              />
              <Button type="button" variant="outline" onClick={addLanguage}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Button
          type="submit"
          className="w-full text-white font-semibold h-11"
          style={{ backgroundColor: "#2A5C8D" }}
          disabled={saving}
        >
          {saving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> : "Save Profile"}
        </Button>
      </form>
    </div>
  );
}
