"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Calendar, Clock, Languages, Star } from "lucide-react";
import CalendlyEmbed from "@/components/neo/CalendlyEmbed";

interface Doctor {
  id: string;
  full_name: string;
  calendly_url: string;
  bio: string;
  specialties: string[];
  years_experience: number;
  consultation_fee: number;
  languages: string[];
}

export default function BookingClient({
  doctor,
  patient,
  assessmentId,
}: {
  doctor: Doctor;
  patient: { name: string; email: string };
  assessmentId: string;
}) {
  const initials = doctor.full_name
    .split(" ")
    .map(n => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <h1 className="font-heading font-bold text-2xl text-gray-900 mb-6">
        Book a Consultation
      </h1>

      <div className="grid lg:grid-cols-[320px_1fr] gap-6">
        {/* Doctor profile card */}
        <div className="space-y-4">
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-14 w-14">
                  <AvatarFallback
                    className="text-lg font-bold text-white"
                    style={{ backgroundColor: "#2A5C8D" }}
                  >
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h2 className="font-heading font-semibold text-gray-900">{doctor.full_name}</h2>
                  <Badge
                    className="text-xs mt-1"
                    style={{ backgroundColor: "#E6FFE6", color: "#166534" }}
                  >
                    ✓ Verified
                  </Badge>
                </div>
              </div>

              <Separator />

              <div className="space-y-2 text-sm text-gray-600">
                {doctor.years_experience > 0 && (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <span>{doctor.years_experience}+ years experience</span>
                  </div>
                )}
                {doctor.consultation_fee > 0 && (
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-gray-400" />
                    <span>${doctor.consultation_fee} per consultation</span>
                  </div>
                )}
                {doctor.languages.length > 0 && (
                  <div className="flex items-center gap-2">
                    <Languages className="h-4 w-4 text-gray-400" />
                    <span>{doctor.languages.join(", ")}</span>
                  </div>
                )}
              </div>

              {doctor.specialties.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <p className="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">
                      Specialties
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {doctor.specialties.map(s => (
                        <Badge
                          key={s}
                          className="text-xs"
                          style={{ backgroundColor: "#EBF4FF", color: "#2A5C8D" }}
                        >
                          {s}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {doctor.bio && (
                <>
                  <Separator />
                  <p className="text-xs text-gray-500 leading-relaxed">{doctor.bio}</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="border-blue-100 bg-blue-50">
            <CardContent className="p-4">
              <div className="flex gap-2">
                <Calendar className="h-4 w-4 text-[#2A5C8D] shrink-0 mt-0.5" />
                <div className="text-xs text-[#2A5C8D]">
                  <p className="font-semibold mb-1">Your booking is linked to your assessment</p>
                  <p className="opacity-80">
                    After booking, your doctor will receive your full Dr. Neo assessment summary
                    automatically.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Calendly embed */}
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            <CalendlyEmbed
              calendlyUrl={doctor.calendly_url}
              prefillName={patient.name}
              prefillEmail={patient.email}
              assessmentId={assessmentId}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
