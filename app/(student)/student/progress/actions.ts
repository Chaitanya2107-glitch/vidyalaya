"use server";

import { requireStudent } from "@/lib/auth/require-student";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStudentAssignmentStats } from "@/app/(student)/student/assignments/actions";

export async function getStudentProgressOverview() {
  const student = await requireStudent();
  const supabase = createAdminClient();
  const overview = await getStudentAssignmentStats();

  const { data: progressRows } = await supabase
    .from("student_progress")
    .select("mastery_pct, strengths, weaknesses, recommendations, assignment_id")
    .eq("student_id", student.id);

  const progressList = (progressRows ?? []) as Array<{
    mastery_pct: number;
    strengths: string[];
    weaknesses: string[];
    recommendations: string[];
    assignment_id: string;
  }>;

  const assignmentIds = progressList.map((p) => p.assignment_id);
  let topics: Array<{
    topic_title: string;
    presentation_title: string;
    mastery_pct: number;
  }> = [];

  if (assignmentIds.length > 0) {
    const { data: assignments } = await supabase
      .from("assignments")
      .select("id, presentation_id")
      .in("id", assignmentIds);

    const presentationIds = [
      ...new Set(
        ((assignments ?? []) as Array<{ presentation_id: string }>).map(
          (a) => a.presentation_id
        )
      ),
    ];

    const { data: presentations } = await supabase
      .from("presentations")
      .select("id, title, topic_id")
      .in("id", presentationIds);

    const presentationMap = new Map(
      ((presentations ?? []) as Array<{ id: string; title: string; topic_id: string }>).map(
        (p) => [p.id, p]
      )
    );

    const topicIds = [
      ...new Set(
        ((presentations ?? []) as Array<{ topic_id: string }>).map((p) => p.topic_id)
      ),
    ];

    const { data: topicRows } = await supabase
      .from("topics")
      .select("id, title")
      .in("id", topicIds);

    const topicMap = new Map(
      ((topicRows ?? []) as Array<{ id: string; title: string }>).map((t) => [
        t.id,
        t.title,
      ])
    );

    const assignmentPresentationMap = new Map(
      ((assignments ?? []) as Array<{ id: string; presentation_id: string }>).map(
        (a) => [a.id, a.presentation_id]
      )
    );

    topics = progressList.map((p) => {
      const presentationId = assignmentPresentationMap.get(p.assignment_id);
      const presentation = presentationId
        ? presentationMap.get(presentationId)
        : null;
      const topicTitle = presentation
        ? topicMap.get(presentation.topic_id) ?? "Unknown"
        : "Unknown";
      return {
        topic_title: topicTitle,
        presentation_title: presentation?.title ?? "Unknown",
        mastery_pct: p.mastery_pct,
      };
    });
  }

  const { data: concepts } = await supabase
    .from("concept_mastery")
    .select("concept_name, score, topic_id")
    .eq("student_id", student.id)
    .order("updated_at", { ascending: false });

  const topicIdsForConcepts = [
    ...new Set(
      ((concepts ?? []) as Array<{ topic_id: string }>).map((c) => c.topic_id)
    ),
  ];

  let topicTitleMap = new Map<string, string>();
  if (topicIdsForConcepts.length > 0) {
    const { data: topicRows } = await supabase
      .from("topics")
      .select("id, title")
      .in("id", topicIdsForConcepts);
    topicTitleMap = new Map(
      ((topicRows ?? []) as Array<{ id: string; title: string }>).map((t) => [
        t.id,
        t.title,
      ])
    );
  }

  const conceptRows = ((concepts ?? []) as Array<{
    concept_name: string;
    score: number;
    topic_id: string;
  }>).map((c) => ({
    topic_title: topicTitleMap.get(c.topic_id) ?? "Unknown",
    name: c.concept_name,
    score: c.score,
  }));

  const allStrengths = progressList.flatMap((r) => r.strengths);
  const allWeaknesses = progressList.flatMap((r) => r.weaknesses);
  const allRecommendations = progressList.flatMap((r) => r.recommendations);

  return {
    overview,
    topics,
    concepts: conceptRows,
    strengths: [...new Set(allStrengths)],
    weaknesses: [...new Set(allWeaknesses)],
    recommendations: [...new Set(allRecommendations)],
    updated_at: new Date().toISOString(),
  };
}
