import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import ChatInterface from "@/components/student/chat-interface";
import {
  getChatMessages,
  getOrCreateChatSession,
} from "@/app/(student)/student/assignments/[id]/chat/actions";

export default async function StudentChatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: assignmentId } = await params;
  const sessionData = await getOrCreateChatSession(assignmentId);
  if (!sessionData) notFound();

  const chat = await getChatMessages(sessionData.session.id);
  if (!chat || !chat.assignment) notFound();

  if (chat.session.status === "ended") {
    redirect(`/student/assignments/${assignmentId}`);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 space-y-6">
      <div className="space-y-1">
        <p className="text-sm text-[var(--text-muted)]">
          <Link href={`/student/assignments/${assignmentId}`} className="hover:underline">
            Study
          </Link>
          {" → "}
          <span className="text-[var(--text-primary)]">AI Learning Session</span>
        </p>
        <h1 className="text-xl font-semibold text-[var(--text-primary)]">
          {chat.assignment.topic_title}
        </h1>
        <p className="text-sm text-[var(--text-muted)]">AI Learning Session</p>
      </div>

      <ChatInterface
        sessionId={chat.session.id}
        assignmentId={assignmentId}
        topicTitle={chat.assignment.topic_title}
        initialMessages={chat.messages}
        sessionStatus={chat.session.status}
      />
    </div>
  );
}
