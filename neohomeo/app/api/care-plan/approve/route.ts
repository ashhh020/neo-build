import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { carePlanId, updates } = await request.json() as {
    carePlanId: string;
    updates: {
      precautions?: string[];
      lifestyle_recommendations?: string[];
      follow_up_instructions?: string | null;
      remedy_notes?: string | null;
    };
  };

  const { error } = await supabase
    .from("care_plans")
    .update({
      ...updates,
      status: "approved",
      approved_at: new Date().toISOString(),
    })
    .eq("id", carePlanId)
    .eq("doctor_id", user.id);

  if (error) return Response.json({ error: error.message }, { status: 500 });

  // Update appointment to completed
  const { data: plan } = await supabase
    .from("care_plans")
    .select("appointment_id")
    .eq("id", carePlanId)
    .single();

  if (plan?.appointment_id) {
    await supabase
      .from("appointments")
      .update({ status: "completed" })
      .eq("id", plan.appointment_id);
  }

  return Response.json({ success: true });
}
