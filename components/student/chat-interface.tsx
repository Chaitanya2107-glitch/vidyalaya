"use client";

import { useState, useTransition, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  sendChatMessageAction,
  endChatSessionAction,
} from "@/app/(student)/student/assignments/[id]/chat/actions";

interface ChatMessage {
  id: string;
  role: "student" | "assistant";
  content: string;
  created_at: string;
}

interface ChatInterfaceProps {
  sessionId: string;
  assignmentId: string;
  topicTitle: string;
  initialMessages: ChatMessage[];
  sessionStatus: string;
}

export default function ChatInterface({
  sessionId,
  assignmentId,
  topicTitle,
  initialMessages,
  sessionStatus,
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState(initialMessages);
<<<<<<< HEAD
=======
  const [prevInitialMessages, setPrevInitialMessages] = useState(initialMessages);
>>>>>>> fa9b270 (Fix mastery avg bug, lint errors, and README migration docs)
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const bottomRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const isEnded = sessionStatus === "ended";

<<<<<<< HEAD
  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);
=======
  // Resync local message state when fresh data arrives from the server
  // (e.g. after router.refresh()). Adjusting state during render instead of
  // in an Effect avoids an extra cascading render.
  if (initialMessages !== prevInitialMessages) {
    setPrevInitialMessages(initialMessages);
    setMessages(initialMessages);
  }
>>>>>>> fa9b270 (Fix mastery avg bug, lint errors, and README migration docs)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || isEnded) return;

    const text = input.trim();
    setInput("");
    setError(null);

    const optimistic: ChatMessage = {
      id: `temp-${Date.now()}`,
      role: "student",
      content: text,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);

    startTransition(async () => {
      const result = await sendChatMessageAction(sessionId, text);
      if (result.error) {
        setError(result.error);
        setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
        setInput(text);
        return;
      }
      router.refresh();
    });
  }

  function handleEnd() {
    startTransition(async () => {
      const result = await endChatSessionAction(sessionId);
      if (result.error && !result.assessed) {
        setError(result.error);
      }
      router.refresh();
      router.push(`/student/assignments/${assignmentId}`);
    });
  }

  return (
    <div className="flex flex-col h-[70vh] rounded-lg border border-[var(--border)] bg-white overflow-hidden">
      <div className="border-b border-[var(--border)] px-4 py-3 bg-[var(--surface)]">
        <p className="text-xs text-[var(--text-muted)]">
          Discussing: <span className="font-medium">{topicTitle}</span>
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <p className="text-sm text-[var(--text-muted)] text-center py-8">
            Ask a question about this topic to start learning.
          </p>
        )}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === "student" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                msg.role === "student"
                  ? "bg-[var(--accent)] text-white"
                  : "bg-[var(--surface)] text-[var(--text-primary)] border border-[var(--border)]"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {error && (
        <p className="px-4 text-xs text-red-600" role="alert">
          {error}
        </p>
      )}

      <div className="border-t border-[var(--border)] p-4 space-y-2">
        {!isEnded ? (
          <form onSubmit={handleSend} className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about this topic…"
              disabled={isPending}
              className="flex-1 rounded-md border border-[var(--border)] px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={isPending || !input.trim()}
              className="rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              Send
            </button>
          </form>
        ) : (
          <p className="text-sm text-[var(--text-muted)]">Session ended.</p>
        )}
        {!isEnded && (
          <button
            type="button"
            onClick={handleEnd}
            disabled={isPending}
            className="text-xs text-[var(--text-muted)] hover:underline"
          >
            End session & assess understanding
          </button>
        )}
      </div>
    </div>
  );
}
