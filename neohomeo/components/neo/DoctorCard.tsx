import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ChevronRight, Clock, Languages, Star } from "lucide-react";

interface DoctorCardProps {
  doctor: {
    id: string;
    full_name: string;
    specialties: string[];
    bio: string;
    languages: string[];
    years_experience: number;
    consultation_fee: number;
  };
  matchScore: number;
  matchReason: string;
  assessmentId: string;
  rank: number;
}

export default function DoctorCard({
  doctor,
  matchScore,
  matchReason,
  assessmentId,
  rank,
}: DoctorCardProps) {
  const initials = doctor.full_name
    .split(" ")
    .map(n => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const scoreColor =
    matchScore >= 80 ? "#166534" : matchScore >= 60 ? "#2A5C8D" : "#92400E";
  const scoreBg =
    matchScore >= 80 ? "#E6FFE6" : matchScore >= 60 ? "#EBF4FF" : "#FFFBEB";

  return (
    <Card className="hover:shadow-md transition-shadow border border-gray-100">
      <CardContent className="p-5">
        <div className="flex gap-4">
          {/* Rank + Avatar */}
          <div className="flex flex-col items-center gap-2 shrink-0">
            <span className="text-xs font-bold text-gray-300">#{rank}</span>
            <Avatar className="h-12 w-12">
              <AvatarFallback
                className="font-bold text-white"
                style={{ backgroundColor: "#2A5C8D" }}
              >
                {initials}
              </AvatarFallback>
            </Avatar>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <div>
                <h3 className="font-heading font-semibold text-gray-900">{doctor.full_name}</h3>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {doctor.specialties.slice(0, 3).map(s => (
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
              </div>
              <div
                className="shrink-0 text-right px-3 py-1.5 rounded-lg"
                style={{ backgroundColor: scoreBg }}
              >
                <div className="text-lg font-bold" style={{ color: scoreColor }}>
                  {matchScore}%
                </div>
                <div className="text-xs font-medium" style={{ color: scoreColor }}>
                  Match
                </div>
              </div>
            </div>

            {/* Match score bar */}
            <Progress
              value={matchScore}
              className="h-1.5 mb-3"
            />

            {/* Match reason */}
            <p className="text-xs text-gray-500 leading-relaxed mb-3">{matchReason}</p>

            {/* Meta */}
            <div className="flex flex-wrap gap-4 text-xs text-gray-400 mb-4">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {doctor.years_experience}+ years
              </span>
              {doctor.languages.length > 0 && (
                <span className="flex items-center gap-1">
                  <Languages className="h-3 w-3" />
                  {doctor.languages.slice(0, 2).join(", ")}
                </span>
              )}
              {doctor.consultation_fee > 0 && (
                <span className="flex items-center gap-1">
                  <Star className="h-3 w-3" />
                  ${doctor.consultation_fee} / consultation
                </span>
              )}
            </div>

            {/* CTA */}
            <Link href={`/book/${doctor.id}?assessment=${assessmentId}`}>
              <Button
                className="text-white font-semibold text-sm h-9"
                style={{ backgroundColor: "#2A5C8D" }}
              >
                Book Consultation
                <ChevronRight className="ml-1.5 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
