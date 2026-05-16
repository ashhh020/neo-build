import { create } from "zustand";

export interface ChatMessage {
  role: "user" | "model";
  content: string;
}

interface AssessmentStore {
  assessmentId: string | null;
  messages: ChatMessage[];
  isStreaming: boolean;
  exchangeCount: number;
  isCompleted: boolean;
  summary: Record<string, unknown> | null;

  setAssessmentId: (id: string) => void;
  addMessage: (msg: ChatMessage) => void;
  setStreaming: (val: boolean) => void;
  appendToLastMessage: (text: string) => void;
  incrementExchanges: () => void;
  setSummary: (summary: Record<string, unknown>) => void;
  reset: () => void;
}

export const useAssessmentStore = create<AssessmentStore>((set) => ({
  assessmentId: null,
  messages: [],
  isStreaming: false,
  exchangeCount: 0,
  isCompleted: false,
  summary: null,

  setAssessmentId: (id) => set({ assessmentId: id }),

  addMessage: (msg) =>
    set((state) => ({ messages: [...state.messages, msg] })),

  setStreaming: (val) => set({ isStreaming: val }),

  appendToLastMessage: (text) =>
    set((state) => {
      const msgs = [...state.messages];
      if (msgs.length > 0 && msgs[msgs.length - 1].role === "model") {
        msgs[msgs.length - 1] = {
          ...msgs[msgs.length - 1],
          content: msgs[msgs.length - 1].content + text,
        };
      }
      return { messages: msgs };
    }),

  incrementExchanges: () =>
    set((state) => ({ exchangeCount: state.exchangeCount + 1 })),

  setSummary: (summary) => set({ summary, isCompleted: true }),

  reset: () =>
    set({
      assessmentId: null,
      messages: [],
      isStreaming: false,
      exchangeCount: 0,
      isCompleted: false,
      summary: null,
    }),
}));
