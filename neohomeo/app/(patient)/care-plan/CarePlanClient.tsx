"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { CheckCircle, Leaf, Moon, Shield, Stethoscope, Sun, Sunset } from "lucide-react";

interface TrackingEntry {
  id: string;
  meal_slot: string;
  item: string;
  completed: boolean | null;
}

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
  diet_plan: unknown;
  precautions: string[] | null;
  lifestyle_recommendations: string[] | null;
  follow_up_instructions: string | null;
  remedy_notes: string | null;
  approved_at: string | null;
}

export default function CarePlanClient({
  plan,
  userId,
  todayTracking,
  today,
}: {
  plan: CarePlan;
  userId: string;
  todayTracking: TrackingEntry[];
  today: string;
}) {
  const supabase = createClient();
  const dietPlan = plan.diet_plan as DietPlan | null;

  // Build tracking state: key = `${slot}:${item}`
  const initial: Record<string, boolean> = {};
  todayTracking.forEach(t => {
    initial[`${t.meal_slot}:${t.item}`] = t.completed ?? false;
  });
  const [tracking, setTracking] = useState<Record<string, boolean>>(initial);
  const [saving, setSaving] = useState<Record<string, boolean>>({});

  async function toggleItem(slot: string, item: string) {
    const key = `${slot}:${item}`;
    const newVal = !tracking[key];
    setTracking(prev => ({ ...prev, [key]: newVal }));
    setSaving(prev => ({ ...prev, [key]: true }));

    try {
      const { error } = await supabase.from("diet_tracking").upsert(
        {
          care_plan_id: plan.id,
          patient_id: userId,
          date: today,
          meal_slot: slot,
          item,
          completed: newVal,
        },
        { onConflict: "care_plan_id,patient_id,date,meal_slot,item" }
      );

      if (error) throw error;
    } catch {
      // Revert on error
      setTracking(prev => ({ ...prev, [key]: !newVal }));
      toast.error("Failed to save tracking");
    } finally {
      setSaving(prev => ({ ...prev, [key]: false }));
    }
  }

  const mealSlots = [
    { key: "morning", label: "Morning", icon: Sun, color: "#F59E0B" },
    { key: "afternoon", label: "Afternoon", icon: Sun, color: "#2A5C8D" },
    { key: "evening", label: "Evening", icon: Sunset, color: "#8A2BE2" },
  ];

  const totalItems = dietPlan
    ? mealSlots.reduce((sum, s) => sum + (dietPlan[s.key as keyof DietPlan] as string[] || []).length, 0)
    : 0;
  const completedItems = Object.values(tracking).filter(Boolean).length;
  const progress = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-heading font-bold text-2xl text-gray-900">My Care Plan</h1>
          <p className="text-xs text-gray-400 mt-1">
            Approved{" "}
            {plan.approved_at
              ? new Date(plan.approved_at).toLocaleDateString("en-US", { dateStyle: "medium" })
              : ""}
          </p>
        </div>
        <Badge style={{ backgroundColor: "#E6FFE6", color: "#166534" }}>✓ Approved</Badge>
      </div>

      {/* Today's Progress */}
      {totalItems > 0 && (
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Leaf className="h-4 w-4 text-[#4ECDC4]" />
                <span className="text-sm font-semibold text-gray-900">Today&apos;s Progress</span>
              </div>
              <span className="text-sm font-bold" style={{ color: "#4ECDC4" }}>
                {completedItems}/{totalItems}
              </span>
            </div>
            <Progress value={progress} className="h-2" />
            {progress === 100 && (
              <div className="flex items-center gap-2 mt-2 text-green-600">
                <CheckCircle className="h-4 w-4" />
                <span className="text-sm font-medium">All done for today! Great work.</span>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Diet Plan with checkboxes */}
      {dietPlan && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-base flex items-center gap-2">
              <Leaf className="h-4 w-4 text-[#4ECDC4]" /> Diet Plan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {mealSlots.map(({ key, label, icon: Icon, color }) => {
              const items = (dietPlan[key as keyof DietPlan] as string[]) || [];
              if (!items.length) return null;
              return (
                <div key={key}>
                  <div className="flex items-center gap-2 mb-3">
                    <div
                      className="w-6 h-6 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${color}20` }}
                    >
                      <Icon className="h-3.5 w-3.5" style={{ color }} />
                    </div>
                    <span className="text-sm font-semibold text-gray-700">{label}</span>
                  </div>
                  <div className="space-y-2 ml-8">
                    {items.map(item => {
                      const trackKey = `${key}:${item}`;
                      return (
                        <div
                          key={item}
                          className="flex items-center gap-3 cursor-pointer"
                          onClick={() => toggleItem(key, item)}
                        >
                          <Checkbox
                            checked={!!tracking[trackKey]}
                            onCheckedChange={() => toggleItem(key, item)}
                            disabled={saving[trackKey]}
                          />
                          <span
                            className={`text-sm transition-all ${
                              tracking[trackKey]
                                ? "line-through text-gray-300"
                                : "text-gray-700"
                            }`}
                          >
                            {item}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {dietPlan.avoid?.length > 0 && (
              <>
                <Separator />
                <div>
                  <p className="text-sm font-semibold text-red-600 mb-2">Foods to Avoid</p>
                  <ul className="space-y-1">
                    {dietPlan.avoid.map((item, i) => (
                      <li key={i} className="text-sm text-red-700 flex gap-2">
                        <span>✗</span> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </>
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
      {plan.lifestyle_recommendations && plan.lifestyle_recommendations.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-base flex items-center gap-2">
              <Moon className="h-4 w-4 text-[#2A5C8D]" /> Lifestyle Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {plan.lifestyle_recommendations.map((item, i) => (
                <li key={i} className="text-sm text-gray-700 flex gap-2">
                  <span className="text-[#2A5C8D]">→</span> {item}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Precautions */}
      {plan.precautions && plan.precautions.length > 0 && (
        <Card className="border-amber-200 bg-amber-50">
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-base text-amber-700 flex items-center gap-2">
              <Shield className="h-4 w-4" /> Precautions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {plan.precautions.map((item, i) => (
                <li key={i} className="text-sm text-amber-800 flex gap-2">
                  <span>⚠</span> {item}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Follow-up instructions */}
      {plan.follow_up_instructions && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-base flex items-center gap-2">
              <Stethoscope className="h-4 w-4 text-[#4ECDC4]" /> Follow-up Instructions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-700">{plan.follow_up_instructions}</p>
          </CardContent>
        </Card>
      )}

      {/* Remedy notes */}
      {plan.remedy_notes && (
        <Card className="border-[#8A2BE2]/20 bg-purple-50">
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-base text-[#8A2BE2]">
              Doctor&apos;s Remedy Notes
              <span className="text-xs font-normal text-gray-500 ml-2">(informational only)</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-700">{plan.remedy_notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
