"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAssessmentStore } from "@/store/assessment";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Brain, Loader2, Send, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function DrNeoChat({ assessmentId }: { assessmentId: string }) {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [completing, setCompleting] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const {
    messages,
    isStreaming,
    exchangeCount,
    isCompleted,
    addMessage,
    setStreaming,
    appendToLastMessage,
    incrementExchanges,
    setSummary,
  } = useAssessmentStore();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  async function sendMessage() {
    if (!input.trim() || isStreaming || isCompleted) return;

    const userMessage = { role: "user" as const, content: input.trim() };
    setInput("");
    addMessage(userMessage);
    setStreaming(true);

    // Add empty model message for streaming
    addMessage({ role: "model", content: "" });

    const updatedMessages = [...messages, userMessage];

    try {
      const res = await fetch("/api/assessment/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updatedMessages, assessmentId }),
      });

      if (!res.ok) throw new Error("Failed to get response");

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        appendToLastMessage(decoder.decode(value));
      }

      incrementExchanges();
    } catch {
      toast.error("Connection issue. Please try again.");
    } finally {
      setStreaming(false);
    }
  }

  async function completeAssessment() {
    setCompleting(true);
    try {
      const res = await fetch("/api/assessment/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assessmentId }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSummary(data.summary);
      toast.success("Assessment complete! Finding your matched doctors...");
      router.push(`/assessment/summary?id=${assessmentId}`);
    } catch (err) {
      toast.error("Failed to complete assessment. Please try again.");
      setCompleting(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  const showCompleteButton = exchangeCount >= 8 && !isCompleted;

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center gap-4 py-12">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #8A2BE2 0%, #6A1DB2 100%)" }}
            >
              <Brain className="h-8 w-8 text-white" />
            </div>
            <div>
              <h3 className="font-heading font-semibold text-lg text-gray-900">
                Welcome to your assessment
              </h3>
              <p className="text-sm text-gray-500 mt-1 max-w-xs">
                Dr. Neo will guide you through a comprehensive homeopathic intake. Be open and
                honest — the more detail you share, the better.
              </p>
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={cn("flex gap-3", msg.role === "user" ? "justify-end" : "justify-start")}
          >
            {msg.role === "model" && (
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-1"
                style={{ background: "linear-gradient(135deg, #8A2BE2, #6A1DB2)" }}
              >
                <Brain className="h-4 w-4 text-white" />
              </div>
            )}

            <div
              className={cn(
                "max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                msg.role === "user"
                  ? "bg-[#2A5C8D] text-white rounded-tr-sm"
                  : "bg-white border border-gray-100 shadow-sm text-gray-800 rounded-tl-sm"
              )}
            >
              {msg.role === "model" && (
                <div className="flex items-center gap-2 mb-2">
                  <Badge
                    className="text-xs px-2 py-0 font-semibold"
                    style={{ backgroundColor: "#8A2BE2", color: "white" }}
                  >
                    Dr. Neo · AI
                  </Badge>
                </div>
              )}
              <p className="whitespace-pre-wrap">{msg.content}</p>
              {msg.role === "model" && msg.content === "" && isStreaming && (
                <span className="inline-flex gap-1 mt-1">
                  <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce [animation-delay:0ms]" />
                  <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce [animation-delay:150ms]" />
                  <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce [animation-delay:300ms]" />
                </span>
              )}
            </div>

            {msg.role === "user" && (
              <div className="w-8 h-8 rounded-xl bg-[#2A5C8D]/10 flex items-center justify-center shrink-0 mt-1">
                <span className="text-xs font-bold text-[#2A5C8D]">You</span>
              </div>
            )}
          </div>
        ))}

        <div ref={bottomRef} />
      </div>

      {/* Complete Assessment Banner */}
      {showCompleteButton && (
        <div className="px-4 py-3 bg-gradient-to-r from-purple-50 to-blue-50 border-t border-purple-100">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-[#8A2BE2] shrink-0" />
              <p className="text-sm text-gray-700">
                <span className="font-semibold">Ready to complete?</span> Dr. Neo has enough
                information to match you with the right doctor.
              </p>
            </div>
            <Button
              onClick={completeAssessment}
              disabled={completing}
              className="shrink-0 text-white font-semibold"
              style={{ backgroundColor: "#8A2BE2" }}
            >
              {completing ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...</>
              ) : (
                "Complete Assessment"
              )}
            </Button>
          </div>
        </div>
      )}

      {/* Input */}
      <div className="px-4 py-4 bg-white border-t border-gray-100">
        <div className="flex gap-3 items-end">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Share your symptoms, feelings, or answer Dr. Neo's question..."
            rows={1}
            disabled={isStreaming || isCompleted}
            className="flex-1 resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#8A2BE2]/30 focus:border-[#8A2BE2] transition-colors max-h-32 disabled:opacity-50"
          />
          <Button
            onClick={sendMessage}
            disabled={!input.trim() || isStreaming || isCompleted}
            className="h-11 w-11 rounded-xl p-0 shrink-0"
            style={{ backgroundColor: "#2A5C8D" }}
          >
            {isStreaming ? (
              <Loader2 className="h-4 w-4 animate-spin text-white" />
            ) : (
              <Send className="h-4 w-4 text-white" />
            )}
          </Button>
        </div>
        <p className="text-xs text-gray-400 mt-2 text-center">
          Press Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}
