"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireTeacher } from "@/lib/auth/require-teacher";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  CreateTopicSchema,
  type CreateTopicInput,
} from "@/lib/validation/topic";

export async function createTopicAction(
  values: CreateTopicInput
): Promise<{ error?: string }> {
  const teacher = await requireTeacher();
  const parsed = CreateTopicSchema.safeParse(values);

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const { title, subject, content } = parsed.data;
  const supabase = createAdminClient();

  const { error } = await supabase.from("topics").insert({
    teacher_id: teacher.id,
    title,
    subject: subject || null,
    content,
  } as never);

  if (error) {
    console.error("CREATE TOPIC ERROR:", error);
    return { error: "Something went wrong. Please try again." };
  }

  revalidatePath("/teacher/topics");
  revalidatePath("/teacher/dashboard");
  redirect("/teacher/topics");
}

export async function deleteTopicAction(
  topicId: string
): Promise<{ error?: string }> {
  const teacher = await requireTeacher();
  const supabase = createAdminClient();

  const { data: topic } = await supabase
    .from("topics")
    .select("id, teacher_id")
    .eq("id", topicId)
    .maybeSingle();

  const row = topic as { id: string; teacher_id: string } | null;

  if (!row || row.teacher_id !== teacher.id) {
    return { error: "Topic not found." };
  }

  const { error } = await supabase.from("topics").delete().eq("id", topicId);

  if (error) {
    console.error("DELETE TOPIC ERROR:", error);
    return { error: "Could not delete topic. Please try again." };
  }

  revalidatePath("/teacher/topics");
  revalidatePath("/teacher/dashboard");
  return {};
}

export async function getTeacherTopics() {
  const teacher = await requireTeacher();
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("topics")
    .select("id, title, subject, content, created_at, updated_at")
    .eq("teacher_id", teacher.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("GET TOPICS ERROR:", error);
    return [];
  }

  return (data ?? []) as Array<{
    id: string;
    title: string;
    subject: string | null;
    content: string;
    created_at: string;
    updated_at: string;
  }>;
}
