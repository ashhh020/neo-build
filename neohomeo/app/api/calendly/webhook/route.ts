import { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Calendly sends webhook events when a booking is made
export async function POST(request: NextRequest) {
  const body = await request.text();

  // Verify HMAC signature if signing key is set
  const signingKey = process.env.CALENDLY_WEBHOOK_SIGNING_KEY;
  if (signingKey) {
    const signature = request.headers.get("calendly-webhook-signature");
    if (!signature) {
      return Response.json({ error: "Missing signature" }, { status: 401 });
    }

    const encoder = new TextEncoder();
    const keyData = encoder.encode(signingKey);
    const msgData = encoder.encode(body);

    const cryptoKey = await crypto.subtle.importKey(
      "raw", keyData, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
    );
    const sig = await crypto.subtle.sign("HMAC", cryptoKey, msgData);
    const computed = Buffer.from(sig).toString("hex");
    const provided = signature.split("v1=")[1] || "";

    if (computed !== provided) {
      return Response.json({ error: "Invalid signature" }, { status: 401 });
    }
  }

  const payload = JSON.parse(body);
  const eventType = payload.event;

  if (eventType !== "invitee.created") {
    return Response.json({ ok: true });
  }

  const invitee = payload.payload?.invitee;
  const event = payload.payload?.event;
  const tracking = invitee?.tracking;

  if (!invitee || !event) {
    return Response.json({ error: "Invalid payload" }, { status: 400 });
  }

  const assessmentId = tracking?.utm_content || invitee?.questions_and_answers?.find(
    (q: { question: string; answer: string }) => q.question.toLowerCase().includes("assessment")
  )?.answer;

  const scheduledAt = event.start_time;
  const eventUri = event.uri;
  const inviteeUri = invitee.uri;
  const inviteeEmail = invitee.email;
  const schedulingUrl = event.event_type;

  // Use service role for admin-level inserts
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  // Find patient by email
  const { data: patientProfile } = await supabase
    .from("profiles")
    .select("id")
    .eq("email", inviteeEmail)
    .eq("role", "patient")
    .maybeSingle();

  if (!patientProfile) {
    console.warn("Calendly webhook: patient not found for email", inviteeEmail);
    return Response.json({ ok: true }); // Don't fail — patient might not have signed up yet
  }

  // Find doctor by Calendly URL (match on scheduling URL slug)
  const { data: doctorProfiles } = await supabase
    .from("doctor_profiles")
    .select("user_id, calendly_url");

  const matchedDoctor = doctorProfiles?.find(d => {
    if (!d.calendly_url) return false;
    // Match on the scheduling URL slug
    const doctorSlug = new URL(d.calendly_url).pathname;
    return schedulingUrl?.includes(doctorSlug.split("/")[1]);
  });

  const doctorId = matchedDoctor?.user_id;

  if (!doctorId) {
    console.warn("Calendly webhook: doctor not found for event", eventUri);
    return Response.json({ ok: true });
  }

  // Create appointment record
  await supabase.from("appointments").insert({
    patient_id: patientProfile.id,
    doctor_id: doctorId,
    assessment_id: assessmentId || null,
    calendly_event_uri: eventUri,
    calendly_invitee_uri: inviteeUri,
    scheduled_at: scheduledAt,
    status: "scheduled",
  });

  return Response.json({ ok: true });
}
