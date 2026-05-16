interface ConsultationNotes {
  chief_observations: string;
  treatment_approach: string;
  precautions: string;
  follow_up_required: boolean | null;
  follow_up_date?: string | null;
  additional_notes?: string | null;
}

export function buildCarePlanPrompt(
  assessmentSummary: string,
  notes: ConsultationNotes,
  patientName: string
) {
  return `You are an expert homeopathic care plan generator. Based on the patient's assessment and the doctor's consultation notes, generate a comprehensive, personalized care plan.

PATIENT: ${patientName}

ASSESSMENT SUMMARY:
${assessmentSummary}

DOCTOR'S CONSULTATION NOTES:
Chief Observations: ${notes.chief_observations}
Treatment Approach: ${notes.treatment_approach}
Precautions: ${notes.precautions}
Follow-up Required: ${notes.follow_up_required ? "Yes" : "No"}
${notes.follow_up_date ? `Follow-up Date: ${notes.follow_up_date}` : ""}
${notes.additional_notes ? `Additional Notes: ${notes.additional_notes}` : ""}

Generate a detailed, actionable care plan as a JSON object (no markdown, just raw JSON):
{
  "diet_plan": {
    "morning": ["specific food item or practice", "another item"],
    "afternoon": ["specific food item", "another item"],
    "evening": ["specific food item", "another item"],
    "avoid": ["foods and substances to avoid", "another item"],
    "hydration_notes": "Specific advice about water and fluid intake"
  },
  "lifestyle_recommendations": [
    "Specific actionable lifestyle recommendation",
    "Another recommendation"
  ],
  "precautions": [
    "Specific precaution to follow",
    "Another precaution"
  ],
  "daily_routine_tips": [
    "Morning routine tip",
    "Sleep hygiene tip",
    "Other daily habit tip"
  ],
  "foods_to_emphasize": [
    "Food that particularly benefits this constitution",
    "Another beneficial food"
  ],
  "things_to_avoid": [
    "Substance or habit to avoid that may antidote treatment",
    "Another thing to avoid"
  ],
  "follow_up_instructions": "Clear instructions about follow-up timeline and what to monitor",
  "general_guidance": "2-3 sentence encouraging summary of the overall approach for this patient"
}

Make all recommendations specific to this patient's condition, constitution hints, and the doctor's approach. Be practical and actionable.`;
}
