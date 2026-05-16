interface DoctorProfile {
  id: string;
  full_name: string;
  specialties: string[] | null;
  bio: string | null;
  languages: string[] | null;
  years_experience: number | null;
  consultation_fee: number | null;
}

export function buildMatchPrompt(assessmentSummary: string, doctors: DoctorProfile[]) {
  const doctorList = doctors
    .map(
      (d, i) =>
        `Doctor ${i + 1}:
ID: ${d.id}
Name: ${d.full_name}
Specialties: ${d.specialties?.join(", ") || "General Homeopathy"}
Bio: ${d.bio || "Not provided"}
Languages: ${d.languages?.join(", ") || "English"}
Experience: ${d.years_experience || 0} years
Fee: $${d.consultation_fee || 0}`
    )
    .join("\n\n");

  return `You are a homeopathic case-doctor matching AI. Based on the patient's assessment summary and the available doctors, rank the doctors by suitability.

PATIENT ASSESSMENT SUMMARY:
${assessmentSummary}

AVAILABLE DOCTORS:
${doctorList}

Return a JSON array with this exact structure (no markdown, just raw JSON):
[
  {
    "doctor_id": "the doctor's ID from above",
    "match_score": 85,
    "match_reason": "2-3 sentences explaining why this doctor is a good match for this patient's case"
  }
]

Sort by match_score descending. Include ALL doctors. Base matching on:
- Specialty alignment with the patient's condition
- Language compatibility if mentioned
- Experience level relative to case complexity
- Bio keywords that suggest familiarity with similar presentations`;
}
