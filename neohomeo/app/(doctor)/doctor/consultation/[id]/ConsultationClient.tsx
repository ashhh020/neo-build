"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import {
  Brain,
  Calendar,
  CheckCircle,
  ChevronRight,
  Heart,
  Loader2,
  Moon,
  Sparkles,
  Thermometer,
  User,
} from "lucide-react";

const notesSchema = z.object({
  chief_observations: z.string().min(10, "Please provide detailed observations"),
  treatment_approach: z.string().min(10, "Please describe the treatment approach"),
  precautions: z.string().min(5, "Please list precautions"),
  follow_up_required: z.boolean(),
  follow_up_date: z.string().optional(),
  additional_notes: z.string().optional(),
});

type NotesForm = z.infer<typeof notesSchema>;

interface Props {
  appointment: { id: string; patientId: string; status: string; scheduledAt: string | null };
  patient: { name: string; email: string };
  assessment: Record<string, unknown> | null;
  existingNotes: Record<string, unknown> | null;
  carePlan: { id: string; status: string } | null;
}

export default function ConsultationClient({
  appointment,
  patient,
  assessment,
  existingNotes,
  carePlan,
}: Props) {
  const router = useRouter();
  const supabase = createClient();
  const [submitting, setSubmitting] = useState(false);
  const [generatingPlan, setGeneratingPlan] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<NotesForm>({
    resolver: zodResolver(notesSchema),
    defaultValues: {
      chief_observations: (existingNotes?.chief_observations as string) || "",
      treatment_approach: (existingNotes?.treatment_approach as string) || "",
      precautions: (existingNotes?.precautions as string) || "",
      follow_up_required: (existingNotes?.follow_up_required as boolean) || false,
      follow_up_date: (existingNotes?.follow_up_date as string) || "",
      additional_notes: (existingNotes?.additional_notes as string) || "",
    },
  });

  const followUpRequired = watch("follow_up_required");
  const notesAlreadySaved = !!existingNotes;

  async function onSubmit(data: NotesForm) {
    setSubmitting(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const notesPayload = {
      appointment_id: appointment.id,
      doctor_id: user.id,
      patient_id: appointment.patientId,
      chief_observations: data.chief_observations,
      treatment_approach: data.treatment_approach,
      precautions: data.precautions,
      follow_up_required: data.follow_up_required,
      follow_up_date: data.follow_up_date || null,
      additional_notes: data.additional_notes || null,
    };

    const { error } = existingNotes
      ? await supabase
          .from("consultation_notes")
          .update(notesPayload)
          .eq("appointment_id", appointment.id)
      : await supabase.from("consultation_notes").insert(notesPayload);

    if (error) {
      toast.error("Failed to save notes");
      setSubmitting(false);
      return;
    }

    // Update appointment status
    await supabase
      .from("appointments")
      .update({ status: "notes_added" })
      .eq("id", appointment.id);

    toast.success("Notes saved! Generating AI care plan...");
    setSubmitting(false);

    // Auto-generate care plan
    setGeneratingPlan(true);
    try {
      const res = await fetch("/api/care-plan/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appointmentId: appointment.id }),
      });
      const result = await res.json();
      if (res.ok && result.carePlanId) {
        toast.success("Care plan generated! Review and approve it.");
        router.push(`/doctor/care-plan/${result.carePlanId}`);
      } else {
        toast.error("Care plan generation failed: " + (result.error || "Unknown error"));
      }
    } catch {
      toast.error("Care plan generation failed. Please try again.");
    } finally {
      setGeneratingPlan(false);
    }
  }

  const modalities = assessment?.modalities as { better?: string[]; worse?: string[] } | undefined;
  const generals = assessment?.generals as Record<string, string> | undefined;

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-heading font-bold text-2xl text-gray-900">
            Consultation — {patient.name}
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {appointment.scheduledAt
              ? new Date(appointment.scheduledAt).toLocaleString("en-US", {
                  dateStyle: "full",
                  timeStyle: "short",
                })
              : "Appointment"}
          </p>
        </div>
        <Badge
          className="font-semibold"
          style={{ backgroundColor: "#EBF4FF", color: "#2A5C8D" }}
        >
          {appointment.status.replace("_", " ")}
        </Badge>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left: Assessment Summary */}
        <div className="space-y-4">
          <h2 className="font-heading font-semibold text-lg text-gray-900 flex items-center gap-2">
            <Brain className="h-5 w-5 text-[#8A2BE2]" /> Patient Assessment
          </h2>

          {!assessment ? (
            <Card>
              <CardContent className="py-8 text-center text-sm text-gray-400">
                No assessment available for this appointment.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {/* Case summary */}
              {!!assessment.case_summary && (
                <Card className="border-[#8A2BE2]/20 bg-purple-50">
                  <CardContent className="p-4">
                    <p className="text-xs font-semibold text-[#8A2BE2] mb-1 uppercase tracking-wide flex items-center gap-1">
                      <Sparkles className="h-3 w-3" /> Dr. Neo Overview
                    </p>
                    <p className="text-sm text-gray-700">{String(assessment.case_summary)}</p>
                  </CardContent>
                </Card>
              )}

              {/* Chief complaint */}
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs font-semibold text-gray-400 mb-1 flex items-center gap-1">
                    <Heart className="h-3 w-3" /> Chief Complaint
                  </p>
                  <p className="text-sm font-medium text-gray-900">
                    {String(assessment.chief_complaint ?? "")}
                  </p>
                  {!!assessment.duration && (
                    <p className="text-xs text-gray-400 mt-1">Duration: {String(assessment.duration)}</p>
                  )}
                </CardContent>
              </Card>

              {/* Modalities */}
              {modalities && (
                <Card>
                  <CardContent className="p-4">
                    <p className="text-xs font-semibold text-gray-400 mb-2 flex items-center gap-1">
                      <Thermometer className="h-3 w-3" /> Modalities
                    </p>
                    {modalities.better && (
                      <p className="text-xs text-gray-600 mb-1">
                        <span className="font-semibold text-green-600">Better: </span>
                        {modalities.better.join(", ")}
                      </p>
                    )}
                    {modalities.worse && (
                      <p className="text-xs text-gray-600">
                        <span className="font-semibold text-red-500">Worse: </span>
                        {modalities.worse.join(", ")}
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Generals */}
              {generals && (
                <Card>
                  <CardContent className="p-4">
                    <p className="text-xs font-semibold text-gray-400 mb-2 flex items-center gap-1">
                      <Moon className="h-3 w-3" /> Generals
                    </p>
                    <div className="space-y-1">
                      {Object.entries(generals).map(([k, v]) => (
                        <div key={k} className="flex gap-2 text-xs">
                          <span className="text-gray-400 capitalize font-medium w-20 shrink-0">{k}:</span>
                          <span className="text-gray-700">{v}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Constitution */}
              {!!assessment.constitution_hints && (
                <Card className="border-[#8A2BE2]/20">
                  <CardContent className="p-4">
                    <p className="text-xs font-semibold text-[#8A2BE2] mb-1 flex items-center gap-1">
                      <User className="h-3 w-3" /> Constitutional Hints
                    </p>
                    <p className="text-xs text-gray-700">{String(assessment.constitution_hints ?? "")}</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>

        {/* Right: Notes Form */}
        <div>
          <h2 className="font-heading font-semibold text-lg text-gray-900 flex items-center gap-2 mb-4">
            <CheckCircle className="h-5 w-5 text-[#2A5C8D]" /> Consultation Notes
            <span className="text-red-400 text-sm font-normal">(Required)</span>
          </h2>

          {carePlan && carePlan.status === "approved" ? (
            <Card className="border-green-200 bg-green-50">
              <CardContent className="py-6 text-center">
                <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
                <p className="font-semibold text-green-700">Care plan already approved</p>
                <Button
                  className="mt-3"
                  variant="outline"
                  onClick={() => router.push(`/doctor/care-plan/${carePlan.id}`)}
                >
                  View Care Plan
                </Button>
              </CardContent>
            </Card>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label>
                  Chief Observations <span className="text-red-400">*</span>
                </Label>
                <Textarea
                  {...register("chief_observations")}
                  placeholder="What are the key clinical observations from this consultation?"
                  rows={3}
                />
                {errors.chief_observations && (
                  <p className="text-xs text-red-500">{errors.chief_observations.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>
                  Treatment Approach <span className="text-red-400">*</span>
                </Label>
                <Textarea
                  {...register("treatment_approach")}
                  placeholder="Describe your treatment approach and rationale..."
                  rows={3}
                />
                {errors.treatment_approach && (
                  <p className="text-xs text-red-500">{errors.treatment_approach.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>
                  Precautions <span className="text-red-400">*</span>
                </Label>
                <Textarea
                  {...register("precautions")}
                  placeholder="Dietary restrictions, lifestyle precautions, substances to avoid..."
                  rows={2}
                />
                {errors.precautions && (
                  <p className="text-xs text-red-500">{errors.precautions.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Additional Notes</Label>
                <Textarea
                  {...register("additional_notes")}
                  placeholder="Any other clinical notes..."
                  rows={2}
                />
              </div>

              <Separator />

              <div className="flex items-center gap-3">
                <Checkbox
                  id="followUp"
                  checked={followUpRequired}
                  onCheckedChange={val => setValue("follow_up_required", !!val)}
                />
                <Label htmlFor="followUp" className="cursor-pointer">
                  Follow-up appointment required
                </Label>
              </div>

              {followUpRequired && (
                <div className="space-y-2">
                  <Label>Follow-up Date</Label>
                  <Input type="date" {...register("follow_up_date")} />
                </div>
              )}

              <Button
                type="submit"
                className="w-full text-white font-semibold h-11"
                style={{ backgroundColor: "#2A5C8D" }}
                disabled={submitting || generatingPlan}
              >
                {generatingPlan ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating care plan...</>
                ) : submitting ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving notes...</>
                ) : (
                  <>Save Notes & Generate Care Plan <ChevronRight className="ml-2 h-4 w-4" /></>
                )}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
