"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { generateTutorReply, TutorApiError } from "@/lib/ai/tutor";
import { requireStudent } from "@/lib/auth/require-student";
import { assessAndSaveProgress } from "@/lib/progress/mastery";
import { createAdminClient } from "@/lib/supabase/admin";
import { SendChatMessageSchema } from "@/lib/validation/assignment";
import { getStudentAssignmentById } from "@/app/(student)/student/assignments/actions";

export async function getOrCreateChatSession(assignmentId: string) {
  const student = await requireStudent();
  const assignmentData = await getStudentAssignmentById(assignmentId);
  if (!assignmentData) return null;

  const supabase = createAdminClient();

  const { data: existing } = await supabase
    .from("chat_sessions")
    .select("id, status, created_at")
    .eq("assignment_id", assignmentId)
    .eq("student_id", student.id)
    .eq("status", "active")
    .maybeSingle();

  if (existing) {
    return {
      session: existing as { id: string; status: string; created_at: string },
      assignment: assignmentData.assignment,
      topic_content: assignmentData.topic_content,
    };
  }

  const { data: created, error } = await supabase
    .from("chat_sessions")
    .insert({
      assignment_id: assignmentId,
      student_id: student.id,
      status: "active",
    } as never)
    .select("id, status, created_at")
    .single();

  if (error || !created) {
    console.error("CREATE CHAT SESSION ERROR:", error);
    return null;
  }

  return {
    session: created as { id: string; status: string; created_at: string },
    assignment: assignmentData.assignment,
    topic_content: assignmentData.topic_content,
  };
}

export async function getChatMessages(sessionId: string) {
  const student = await requireStudent();
  const supabase = createAdminClient();

  const { data: session } = await supabase
    .from("chat_sessions")
    .select("id, student_id, assignment_id, status")
    .eq("id", sessionId)
    .maybeSingle();

  const row = session as {
    id: string;
    student_id: string;
    assignment_id: string;
    status: string;
  } | null;

  if (!row || row.student_id !== student.id) return null;

  const { data: messages } = await supabase
    .from("chat_messages")
    .select("id, role, content, created_at")
    .eq("session_id", sessionId)
    .order("created_at", { ascending: true });

  const assignmentData = await getStudentAssignmentById(row.assignment_id);

  return {
    session: row,
    messages: (messages ?? []) as Array<{
      id: string;
      role: "student" | "assistant";
      content: string;
      created_at: string;
    }>,
    assignment: assignmentData?.assignment ?? null,
    topic_content: assignmentData?.topic_content ?? "",
  };
}

export async function sendChatMessageAction(
  sessionId: string,
  content: string
): Promise<{ error?: string }> {
  const parsed = SendChatMessageSchema.safeParse({ sessionId, content });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid message." };
  }

<<<<<<< HEAD
  const student = await requireStudent();
=======
  await requireStudent();
>>>>>>> fa9b270 (Fix mastery avg bug, lint errors, and README migration docs)
  const supabase = createAdminClient();

  const chat = await getChatMessages(parsed.data.sessionId);
  if (!chat || chat.session.status !== "active" || !chat.assignment) {
    return { error: "Chat session not found or has ended." };
  }

  await supabase.from("chat_messages").insert({
    session_id: parsed.data.sessionId,
    role: "student",
    content: parsed.data.content,
  } as never);

  const history = [
    ...chat.messages.map((m) => ({
      role: m.role,
      content: m.content,
    })),
    { role: "student" as const, content: parsed.data.content },
  ];

  try {
    const reply = await generateTutorReply(
      chat.assignment.topic_title,
      chat.topic_content,
      history,
      parsed.data.content
    );

    await supabase.from("chat_messages").insert({
      session_id: parsed.data.sessionId,
      role: "assistant",
      content: reply,
    } as never);
  } catch (error) {
    const message =
      error instanceof TutorApiError
        ? error.message
        : "AI tutor is unavailable.";
    return { error: message };
  }

  revalidatePath(`/student/assignments/${chat.assignment.id}/chat`);
  return {};
}

export async function endChatSessionAction(
  sessionId: string
): Promise<{ error?: string; assessed?: boolean }> {
  const student = await requireStudent();
  const supabase = createAdminClient();
  const chat = await getChatMessages(sessionId);

  if (!chat || !chat.assignment) {
    return { error: "Chat session not found." };
  }

  await supabase
    .from("chat_sessions")
    .update({ status: "ended", ended_at: new Date().toISOString() } as never)
    .eq("id", sessionId)
    .eq("student_id", student.id);

  const conversation = chat.messages.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  const result = await assessAndSaveProgress(
    student.id,
    chat.assignment.topic_id,
    chat.assignment.topic_title,
    chat.topic_content,
    chat.assignment.id,
    conversation
  );

  revalidatePath("/student/progress");
  revalidatePath("/student/dashboard");
  revalidatePath(`/student/assignments/${chat.assignment.id}`);

  if (!result.saved) {
    return {
      assessed: false,
      error: result.error ?? "Session ended. Add OPENAI_API_KEY to enable mastery scoring.",
    };
  }

  return { assessed: true };
}

export async function startChatAndRedirect(assignmentId: string) {
  const session = await getOrCreateChatSession(assignmentId);
  if (!session) redirect("/student/assignments");
  redirect(`/student/assignments/${assignmentId}/chat`);
}
