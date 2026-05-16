import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getGeminiFlash } from "@/lib/gemini/client";
import { DR_NEO_SYSTEM_PROMPT } from "@/lib/gemini/prompts/dr-neo";

export async function POST(request: NextRequest) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { messages, assessmentId } = await request.json() as {
    messages: Array<{ role: "user" | "model"; content: string }>;
    assessmentId: string;
  };

  const model = getGeminiFlash();

  // Build Gemini chat history (all except last user message)
  const history = messages.slice(0, -1).map(m => ({
    role: m.role,
    parts: [{ text: m.content }],
  }));

  const chat = model.startChat({
    history,
    systemInstruction: DR_NEO_SYSTEM_PROMPT,
  });

  const lastMessage = messages[messages.length - 1];

  // Stream the response
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        const result = await chat.sendMessageStream(lastMessage.content);
        let fullText = "";

        for await (const chunk of result.stream) {
          const text = chunk.text();
          fullText += text;
          controller.enqueue(encoder.encode(text));
        }

        // Save updated messages to Supabase
        const updatedMessages = [
          ...messages,
          { role: "model", content: fullText },
        ];

        await supabase
          .from("assessments")
          .update({ messages: updatedMessages })
          .eq("id", assessmentId)
          .eq("patient_id", user.id);

        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Transfer-Encoding": "chunked",
    },
  });
}
