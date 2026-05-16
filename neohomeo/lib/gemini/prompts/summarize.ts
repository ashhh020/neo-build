export function buildSummarizePrompt(chatHistory: Array<{ role: string; content: string }>) {
  const formattedChat = chatHistory
    .map(m => `${m.role === "user" ? "Patient" : "Dr. Neo"}: ${m.content}`)
    .join("\n\n");

  return `You are a homeopathic case analyst. Analyze the following patient intake conversation and produce a structured JSON summary for the treating physician.

CONVERSATION:
${formattedChat}

Produce a JSON object with this exact structure (no markdown, just raw JSON):
{
  "chief_complaint": "One-line summary of the main health concern",
  "duration": "How long the condition has been present",
  "onset": "What triggered or preceded the condition",
  "modalities": {
    "better": ["list of things that make symptoms better"],
    "worse": ["list of things that make symptoms worse"]
  },
  "character_of_symptoms": "Description of how symptoms feel",
  "mentals": {
    "emotional_state": "Current emotional/mental state",
    "notable_factors": ["list of notable mental/emotional factors"]
  },
  "generals": {
    "sleep": "Sleep quality and patterns",
    "thirst": "Thirst level (high/low/normal) and preferences",
    "appetite": "Appetite and food cravings/aversions",
    "temperature": "Temperature preference (warm/cold blooded)",
    "perspiration": "Perspiration patterns"
  },
  "lifestyle": {
    "occupation": "Patient's occupation/daily activities",
    "stress_level": "Stress description",
    "diet": "Dietary habits",
    "exercise": "Exercise habits"
  },
  "family_history": "Relevant family health history if mentioned",
  "constitution_hints": "Possible constitutional tendencies based on the case (e.g., Calcarea, Lycopodium, Phosphorus type — frame as 'suggestions for physician consideration')",
  "key_symptoms": ["list of the 5-8 most homeopathically significant symptoms for case analysis"],
  "case_summary": "2-3 sentence narrative summary of the case for the doctor"
}`;
}
