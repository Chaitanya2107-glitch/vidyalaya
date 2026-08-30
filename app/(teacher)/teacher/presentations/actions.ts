"use server";

import { revalidatePath } from "next/cache";
import { requireTeacher } from "@/lib/auth/require-teacher";
import {
  createGeneration,
  GammaApiError,
  getGeneration,
  isGenerationComplete,
  isGenerationFailed,
} from "@/lib/ai/gamma";
import { createAdminClient } from "@/lib/supabase/admin";
import { GeneratePresentationSchema } from "@/lib/validation/presentation";
import type { Presentation, PresentationStatus } from "@/types/database";

type TopicRow = {
  id: string;
  teacher_id: string;
  title: string;
  subject: string | null;
  content: string;
};

type PresentationRow = Presentation;

async function getOwnedTopic(topicId: string): Promise<TopicRow | null> {
  const teacher = await requireTeacher();
  const supabase = createAdminClient();

  const { data } = await supabase
    .from("topics")
    .select("id, teacher_id, title, subject, content")
    .eq("id", topicId)
    .maybeSingle();

  const topic = data as TopicRow | null;
  if (!topic || topic.teacher_id !== teacher.id) return null;
  return topic;
}

async function syncPresentationStatus(
  presentation: PresentationRow
): Promise<PresentationRow> {
  if (
    presentation.status !== "generating" ||
    !presentation.gamma_generation_id
  ) {
    return presentation;
  }

  try {
    const result = await getGeneration(presentation.gamma_generation_id);
    const supabase = createAdminClient();

    if (isGenerationComplete(result.status)) {
      const updates = {
        status: "ready" as PresentationStatus,
        gamma_url: result.gammaUrl,
        gamma_id: result.gammaId,
        error_message: null,
      };

      await supabase
        .from("presentations")
        .update(updates as never)
        .eq("id", presentation.id);

      return { ...presentation, ...updates };
    }

    if (isGenerationFailed(result.status)) {
      const updates = {
        status: "failed" as PresentationStatus,
        error_message: result.errorMessage ?? "Presentation generation failed.",
      };

      await supabase
        .from("presentations")
        .update(updates as never)
        .eq("id", presentation.id);

      return { ...presentation, ...updates };
    }
  } catch (error) {
    console.error("SYNC PRESENTATION ERROR:", error);
  }

  return presentation;
}

export async function generatePresentationAction(
  topicId: string
): Promise<{ error?: string; presentationId?: string }> {
  const parsed = GeneratePresentationSchema.safeParse({ topicId });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const topic = await getOwnedTopic(parsed.data.topicId);
  if (!topic) {
    return { error: "Topic not found." };
  }

  const supabase = createAdminClient();
  const presentationTitle = `${topic.title} — Presentation`;

  const { data: created, error: insertError } = await supabase
    .from("presentations")
    .insert({
      topic_id: topic.id,
      title: presentationTitle,
      status: "generating",
    } as never)
    .select("id")
    .single();

  if (insertError || !created) {
    console.error("CREATE PRESENTATION ERROR:", insertError);
    return { error: "Could not start presentation generation." };
  }

  const presentationId = (created as { id: string }).id;

  try {
    const { generationId } = await createGeneration({
      inputText: topic.content,
      title: presentationTitle,
      textMode: "preserve",
    });

    const { error: updateError } = await supabase
      .from("presentations")
      .update({ gamma_generation_id: generationId } as never)
      .eq("id", presentationId);

    if (updateError) {
      console.error("UPDATE PRESENTATION GENERATION ID ERROR:", updateError);
      return { error: "Presentation started but could not save job ID." };
    }
  } catch (error) {
    const message =
      error instanceof GammaApiError
        ? error.message
        : "Could not reach Gamma AI. Please try again.";

    await supabase
      .from("presentations")
      .update({
        status: "failed",
        error_message: message,
      } as never)
      .eq("id", presentationId);

    return { error: message };
  }

  revalidatePath(`/teacher/topics/${topic.id}/presentations`);
  revalidatePath("/teacher/topics");
  revalidatePath("/teacher/dashboard");

  return { presentationId };
}

export async function getTopicPresentations(topicId: string) {
  const topic = await getOwnedTopic(topicId);
  if (!topic) return { topic: null, presentations: [] as PresentationRow[] };

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("presentations")
    .select(
      "id, topic_id, title, status, gamma_url, gamma_id, gamma_generation_id, error_message, created_at, updated_at"
    )
    .eq("topic_id", topicId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("GET PRESENTATIONS ERROR:", error);
    return { topic, presentations: [] as PresentationRow[] };
  }

  const presentations = (data ?? []) as PresentationRow[];
  const synced = await Promise.all(
    presentations.map((presentation) => syncPresentationStatus(presentation))
  );

  return { topic, presentations: synced };
}

export async function getPresentationById(presentationId: string) {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("presentations")
    .select(
      "id, topic_id, title, status, gamma_url, gamma_id, gamma_generation_id, error_message, created_at, updated_at"
    )
    .eq("id", presentationId)
    .maybeSingle();

  if (error) {
    console.error("GET PRESENTATION ERROR:", error);
    return null;
  }

  if (!data) return null;

  const presentation = data as PresentationRow;
  const topic = await getOwnedTopic(presentation.topic_id);
  if (!topic) return null;

  const synced = await syncPresentationStatus(presentation);

  return {
    presentation: synced,
    topic: {
      id: topic.id,
      title: topic.title,
      subject: topic.subject,
    },
  };
}

export async function getTeacherPresentationCount() {
  const teacher = await requireTeacher();
  const supabase = createAdminClient();

  const { data: topics } = await supabase
    .from("topics")
    .select("id")
    .eq("teacher_id", teacher.id);

  const topicIds = ((topics ?? []) as Array<{ id: string }>).map((t) => t.id);
  if (topicIds.length === 0) return 0;

  const { count, error } = await supabase
    .from("presentations")
    .select("id", { count: "exact", head: true })
    .in("topic_id", topicIds);

  if (error) {
    console.error("GET PRESENTATION COUNT ERROR:", error);
    return 0;
  }

  return count ?? 0;
}
