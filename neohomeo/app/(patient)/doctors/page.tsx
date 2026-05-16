import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ChevronRight, Clock, Languages, Star } from "lucide-react";

export default async function DoctorsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: doctorProfiles } = await supabase
    .from("doctor_profiles")
    .select("user_id, specialties, bio, languages, years_experience, consultation_fee")
    .eq("verification_status", "approved");

  const doctorIds = doctorProfiles?.map(d => d.user_id) || [];
  const { data: profiles } = doctorIds.length > 0
    ? await supabase.from("profiles").select("id, full_name").in("id", doctorIds)
    : { data: [] };
  const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);

  // Check if patient has a completed assessment for booking
  const { data: latestAssessment } = await supabase
    .from("assessments")
    .select("id")
    .eq("patient_id", user.id)
    .eq("status", "completed")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
      <div>
        <h1 className="font-heading font-bold text-2xl text-gray-900">Browse Doctors</h1>
        <p className="text-sm text-gray-400 mt-1">
          {doctorProfiles?.length || 0} verified homeopathic practitioners
        </p>
      </div>

      {!latestAssessment && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700">
          <strong>Tip:</strong> Complete a Dr. Neo assessment first to get AI-matched doctors
          ranked for your specific case.{" "}
          <Link href="/assessment" className="font-semibold underline">
            Start assessment
          </Link>
        </div>
      )}

      {doctorProfiles?.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-400">No verified doctors available yet. Check back soon.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {doctorProfiles?.map(doc => {
            const profile = profileMap.get(doc.user_id);
            if (!profile) return null;
            const initials = (profile.full_name ?? "?")
              .split(" ")
              .map((n: string) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();

            return (
              <Card key={doc.user_id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex gap-4">
                    <Avatar className="h-12 w-12 shrink-0">
                      <AvatarFallback
                        className="font-bold text-white"
                        style={{ backgroundColor: "#2A5C8D" }}
                      >
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <h3 className="font-heading font-semibold text-gray-900">
                          {profile.full_name}
                        </h3>
                        <Badge
                          className="text-xs shrink-0"
                          style={{ backgroundColor: "#E6FFE6", color: "#166534" }}
                        >
                          ✓ Verified
                        </Badge>
                      </div>

                      {doc.specialties && (
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          {doc.specialties.slice(0, 3).map(s => (
                            <Badge
                              key={s}
                              variant="secondary"
                              className="text-xs"
                              style={{ backgroundColor: "#EBF4FF", color: "#2A5C8D" }}
                            >
                              {s}
                            </Badge>
                          ))}
                        </div>
                      )}

                      {doc.bio && (
                        <p className="text-xs text-gray-500 mt-2 line-clamp-2">{doc.bio}</p>
                      )}

                      <div className="flex flex-wrap gap-4 text-xs text-gray-400 mt-3 mb-3">
                        {doc.years_experience && (
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {doc.years_experience}+ yrs
                          </span>
                        )}
                        {doc.languages && doc.languages.length > 0 && (
                          <span className="flex items-center gap-1">
                            <Languages className="h-3 w-3" />
                            {doc.languages.slice(0, 2).join(", ")}
                          </span>
                        )}
                        {doc.consultation_fee && (
                          <span className="flex items-center gap-1">
                            <Star className="h-3 w-3" /> ${doc.consultation_fee}
                          </span>
                        )}
                      </div>

                      <Link
                        href={`/book/${doc.user_id}${latestAssessment ? `?assessment=${latestAssessment.id}` : ""}`}
                      >
                        <Button
                          className="text-white font-semibold text-sm h-9"
                          style={{ backgroundColor: "#2A5C8D" }}
                          disabled={!latestAssessment}
                        >
                          {latestAssessment ? (
                            <>Book Consultation <ChevronRight className="ml-1 h-4 w-4" /></>
                          ) : (
                            "Complete assessment to book"
                          )}
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
