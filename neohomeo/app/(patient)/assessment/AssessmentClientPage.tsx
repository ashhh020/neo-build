"use client";

import { useEffect } from "react";
import { useAssessmentStore } from "@/store/assessment";
import DrNeoChat from "@/components/neo/DrNeoChat";
import { Brain } from "lucide-react";

interface Props {
  assessmentId: string;
  initialMessages: Array<{ role: "user" | "model"; content: string }>;
}

export default function AssessmentClientPage({ assessmentId, initialMessages }: Props) {
  const { setAssessmentId, messages, addMessage, reset } = useAssessmentStore();

  useEffect(() => {
    reset();
    setAssessmentId(assessmentId);

    // If we have an existing session, kick off Dr. Neo greeting if empty
    if (initialMessages.length === 0) {
      // Dr. Neo will greet on first user message send — preload a greeting
      fetch("/api/assessment/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: "Hello, I'd like to start my assessment." }],
          assessmentId,
        }),
      }).then(async (res) => {
        if (!res.ok) return;
        // Load the store with the greeting
        const reader = res.body!.getReader();
        const decoder = new TextDecoder();
        const { setStreaming, addMessage: add, appendToLastMessage, incrementExchanges } =
          useAssessmentStore.getState();

        add({ role: "user", content: "Hello, I'd like to start my assessment." });
        add({ role: "model", content: "" });
        setStreaming(true);

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          appendToLastMessage(decoder.decode(value));
        }

        setStreaming(false);
        incrementExchanges();
      });
    } else {
      initialMessages.forEach(msg => addMessage(msg));
    }
  }, [assessmentId]);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 bg-white border-b border-gray-100 flex items-center gap-3">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: "linear-gradient(135deg, #8A2BE2, #6A1DB2)" }}
        >
          <Brain className="h-5 w-5 text-white" />
        </div>
        <div>
          <h2 className="font-heading font-semibold text-gray-900">Dr. Neo Assessment</h2>
          <p className="text-xs text-gray-400">AI Homeopathic Intake · Confidential</p>
        </div>
        <div
          className="ml-auto flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
          style={{ backgroundColor: "#F5F0FF", color: "#8A2BE2" }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#8A2BE2] animate-pulse" />
          AI Active
        </div>
      </div>

      {/* Chat */}
      <div className="flex-1 overflow-hidden">
        <DrNeoChat assessmentId={assessmentId} />
      </div>
    </div>
  );
}
