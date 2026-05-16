"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { CheckCircle, Loader2, Sparkles } from "lucide-react";

interface DietPlan {
  morning: string[];
  afternoon: string[];
  evening: string[];
  avoid: string[];
  hydration_notes: string;
}

interface CarePlan {
  id: string;
  patient_id: string;
  ai_draft: unknown;
  diet_plan: unknown;
  precautions: string[] | null;
  lifestyle_recommendations: string[] | null;
  follow_up_instructions: string | null;
  remedy_notes: string | null;
  status: string;
}

export default function CarePlanReviewClient({
  plan,
  patientName,
}: {
  plan: CarePlan;
  patientName: string;
}) {
  const router = useRouter();
  const aiDraft = plan.ai_draft as Record<string, unknown> | null;

  const [remedyNotes, setRemedyNotes] = useState(plan.remedy_notes || "");
  const [followUpInstructions, setFollowUpInstructions] = useState(
    plan.follow_up_instructions || (aiDraft?.follow_up_instructions as string) || ""
  );
  const [approving, setApproving] = useState(false);

  const dietPlan = (plan.diet_plan || aiDraft?.diet_plan) as DietPlan | null;
  const precautions = plan.precautions || (aiDraft?.precautions as string[]) || [];
  const lifestyle = plan.lifestyle_recommendations || (aiDraft?.lifestyle_recommendations as string[]) || [];
  const dailyTips = aiDraft?.daily_routine_tips as string[] | undefined;
  const foodsToEmphasize = aiDraft?.foods_to_emphasize as string[] | undefined;
  const thingsToAvoid = aiDraft?.things_to_avoid as string[] | undefined;
  const generalGuidance = aiDraft?.general_guidance as string | undefined;

  async function handleApprove() {
    setApproving(true);
    try {
      const res = await fetch("/api/care-plan/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          carePlanId: plan.id,
          updates: {
            remedy_notes: remedyNotes || null,
            follow_up_instructions: followUpInstructions || null,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success("Care plan approved and sent to patient!");
      router.push("/doctor/dashboard");
    } catch (err) {
      toast.error("Failed to approve care plan");
      setApproving(false);
    }
  }

  if (plan.status === "approved") {
    return (
      <div className="max-w-3xl mx-auto px-6 py-8 text-center">
        <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
        <h1 className="font-heading font-bold text-2xl">Care Plan Approved</h1>
        <p className="text-gray-500 mt-2">This care plan has been sent to {patientName}.</p>
        <Button className="mt-4" onClick={() => router.push("/doctor/dashboard")}>
          Back to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-heading font-bold text-2xl text-gray-900">
            Care Plan Review
          </h1>
          <p className="text-sm text-gray-400 mt-1">For {patientName} · Review and approve before sending</p>
        </div>
        <Badge
          className="flex items-center gap-1.5"
          style={{ backgroundColor: "#F5F0FF", color: "#8A2BE2" }}
        >
          <Sparkles className="h-3 w-3" /> AI Generated
        </Badge>
      </div>

      {/* General guidance */}
      {generalGuidance && (
        <Card className="border-[#8A2BE2]/20 bg-purple-50">
          <CardContent className="p-4">
            <p className="text-xs font-semibold text-[#8A2BE2] mb-1 uppercase">AI Overview</p>
            <p className="text-sm text-gray-700">{generalGuidance}</p>
          </CardContent>
        </Card>
      )}

      {/* Diet Plan */}
      {dietPlan && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-heading">Diet Plan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {["morning", "afternoon", "evening"].map(slot => {
              const items = dietPlan[slot as keyof DietPlan] as string[];
              if (!items?.length) return null;
              return (
                <div key={slot}>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 capitalize">
                    {slot}
                  </p>
                  <ul className="space-y-1">
                    {items.map((item, i) => (
                      <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                        <span className="text-[#4ECDC4] mt-1">•</span> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}

            {dietPlan.avoid?.length > 0 && (
              <div className="bg-red-50 rounded-lg p-3">
                <p className="text-xs font-semibold text-red-600 mb-2">Foods to Avoid</p>
                <ul className="space-y-1">
                  {dietPlan.avoid.map((item, i) => (
                    <li key={i} className="text-sm text-red-700 flex items-start gap-2">
                      <span>✗</span> {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {dietPlan.hydration_notes && (
              <div className="bg-blue-50 rounded-lg p-3">
                <p className="text-xs font-semibold text-blue-600 mb-1">Hydration</p>
                <p className="text-sm text-blue-700">{dietPlan.hydration_notes}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Lifestyle Recommendations */}
      {lifestyle.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-heading">Lifestyle Recommendations</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {lifestyle.map((item, i) => (
                <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                  <span className="text-[#2A5C8D] shrink-0">→</span> {item}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Precautions */}
      {precautions.length > 0 && (
        <Card className="border-amber-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-heading text-amber-700">Precautions</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {precautions.map((item, i) => (
                <li key={i} className="text-sm text-amber-800 flex items-start gap-2">
                  <span className="shrink-0">⚠</span> {item}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Daily Tips */}
      {dailyTips && dailyTips.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-heading">Daily Routine Tips</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {dailyTips.map((tip, i) => (
                <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                  <span className="text-[#4ECDC4]">✓</span> {tip}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Follow-up instructions (editable) */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-heading">Follow-up Instructions</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={followUpInstructions}
            onChange={e => setFollowUpInstructions(e.target.value)}
            rows={3}
            placeholder="Edit follow-up instructions..."
          />
        </CardContent>
      </Card>

      {/* Remedy notes (doctor only, editable) */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-heading">
            Remedy Notes
            <span className="text-xs font-normal text-gray-400 ml-2">(shown to patient as informational only)</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={remedyNotes}
            onChange={e => setRemedyNotes(e.target.value)}
            placeholder="Add remedy information for the patient's reference (optional)..."
            rows={3}
          />
        </CardContent>
      </Card>

      {/* Approve button */}
      <Button
        onClick={handleApprove}
        disabled={approving}
        className="w-full h-12 text-white font-semibold text-base"
        style={{ backgroundColor: "#2A5C8D" }}
      >
        {approving ? (
          <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Approving...</>
        ) : (
          <><CheckCircle className="mr-2 h-5 w-5" /> Approve & Send to Patient</>
        )}
      </Button>
    </div>
  );
}
