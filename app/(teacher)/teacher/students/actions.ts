"use server";

import { requireTeacher } from "@/lib/auth/require-teacher";
import { createAdminClient } from "@/lib/supabase/admin";

export async function getTeacherStudents() {
  const teacher = await requireTeacher();
  const supabase = createAdminClient();

  const { data: assignments, error } = await supabase
    .from("assignments")
    .select("id, status, student_id, student_progress(mastery_pct)")
    .eq("teacher_id", teacher.id);

  if (error) {
    console.error("GET TEACHER STUDENTS ERROR:", error);
    return [];
  }

  const rows = (assignments ?? []) as Array<{
    id: string;
    status: string;
    student_id: string;
<<<<<<< HEAD
    student_progress: Array<{ mastery_pct: number }> | null;
=======
    // student_progress.assignment_id is UNIQUE, so PostgREST embeds this
    // as a single to-one object (or null), never an array.
    student_progress: { mastery_pct: number } | null;
>>>>>>> fa9b270 (Fix mastery avg bug, lint errors, and README migration docs)
  }>;

  const studentIds = [...new Set(rows.map((r) => r.student_id))];
  if (studentIds.length === 0) return [];

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name, email")
    .in("id", studentIds);

  const profileMap = new Map(
    ((profiles ?? []) as Array<{ id: string; full_name: string; email: string }>).map(
      (p) => [p.id, p]
    )
  );

  const studentMap = new Map<
    string,
    {
      id: string;
      full_name: string;
      email: string;
      assignments: number;
      completed: number;
      avg_mastery: number | null;
      masteryTotal: number;
      masteryCount: number;
    }
  >();

  for (const row of rows) {
    const profile = profileMap.get(row.student_id);
    if (!profile) continue;

    const existing = studentMap.get(row.student_id) ?? {
      id: profile.id,
      full_name: profile.full_name,
      email: profile.email,
      assignments: 0,
      completed: 0,
      avg_mastery: null as number | null,
      masteryTotal: 0,
      masteryCount: 0,
    };

    existing.assignments += 1;
    if (row.status === "completed") existing.completed += 1;

<<<<<<< HEAD
    const mastery = row.student_progress?.[0]?.mastery_pct;
=======
    const mastery = row.student_progress?.mastery_pct;
>>>>>>> fa9b270 (Fix mastery avg bug, lint errors, and README migration docs)
    if (mastery !== undefined) {
      existing.masteryTotal += mastery;
      existing.masteryCount += 1;
      existing.avg_mastery = Math.round(
        existing.masteryTotal / existing.masteryCount
      );
    }

    studentMap.set(row.student_id, existing);
  }

  return Array.from(studentMap.values())
<<<<<<< HEAD
    .map(({ masteryTotal: _t, masteryCount: _c, ...rest }) => rest)
=======
    .map((s) => ({
      id: s.id,
      full_name: s.full_name,
      email: s.email,
      assignments: s.assignments,
      completed: s.completed,
      avg_mastery: s.avg_mastery,
    }))
>>>>>>> fa9b270 (Fix mastery avg bug, lint errors, and README migration docs)
    .sort((a, b) => a.full_name.localeCompare(b.full_name));
}

export async function getTeacherStudentDetail(studentId: string) {
  const teacher = await requireTeacher();
  const supabase = createAdminClient();

  const { data: assignments } = await supabase
    .from("assignments")
    .select("id, status, due_date, created_at, presentation_id, student_id")
    .eq("teacher_id", teacher.id)
    .eq("student_id", studentId);

  const rows = (assignments ?? []) as Array<{
    id: string;
    status: string;
    due_date: string | null;
    created_at: string;
    presentation_id: string;
    student_id: string;
  }>;

  if (rows.length === 0) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, email")
    .eq("id", studentId)
    .maybeSingle();

  if (!profile) return null;

  const presentationIds = rows.map((r) => r.presentation_id);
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
  const { data: topics } = await supabase
    .from("topics")
    .select("id, title, subject")
    .in("id", topicIds);

  const topicMap = new Map(
    ((topics ?? []) as Array<{ id: string; title: string; subject: string | null }>).map(
      (t) => [t.id, t]
    )
  );

  const assignmentIds = rows.map((r) => r.id);
  const { data: progressRows } = await supabase
    .from("student_progress")
    .select("assignment_id, mastery_pct, strengths, weaknesses, recommendations")
    .in("assignment_id", assignmentIds);

  const progressMap = new Map(
    ((progressRows ?? []) as Array<{
      assignment_id: string;
      mastery_pct: number;
      strengths: string[];
      weaknesses: string[];
      recommendations: string[];
    }>).map((p) => [p.assignment_id, p])
  );

  const { data: concepts } = await supabase
    .from("concept_mastery")
    .select("concept_name, score, topic_id")
    .eq("student_id", studentId);

  return {
    student: profile as { id: string; full_name: string; email: string },
    assignments: rows.map((row) => {
      const presentation = presentationMap.get(row.presentation_id);
      const topic = presentation ? topicMap.get(presentation.topic_id) : null;
      const progress = progressMap.get(row.id);
      return {
        id: row.id,
        status: row.status,
        due_date: row.due_date,
        presentation_title: presentation?.title ?? "Unknown",
        topic_title: topic?.title ?? "Unknown",
        topic_subject: topic?.subject ?? null,
        mastery_pct: progress?.mastery_pct ?? null,
        strengths: progress?.strengths ?? [],
        weaknesses: progress?.weaknesses ?? [],
        recommendations: progress?.recommendations ?? [],
      };
    }),
    concepts: ((concepts ?? []) as Array<{
      concept_name: string;
      score: number;
      topic_id: string;
    }>).map((c) => ({
      topic_title: topicMap.get(c.topic_id)?.title ?? "Unknown",
      name: c.concept_name,
      score: c.score,
    })),
  };
}

export async function getClassAnalytics() {
  const teacher = await requireTeacher();
  const supabase = createAdminClient();

  const { data: assignments } = await supabase
    .from("assignments")
    .select("id, status, student_id, student_progress(mastery_pct)")
    .eq("teacher_id", teacher.id);

  const rows = (assignments ?? []) as Array<{
    id: string;
    status: string;
    student_id: string;
<<<<<<< HEAD
    student_progress: Array<{ mastery_pct: number }> | null;
=======
    // student_progress.assignment_id is UNIQUE, so PostgREST embeds this
    // as a single to-one object (or null), never an array.
    student_progress: { mastery_pct: number } | null;
>>>>>>> fa9b270 (Fix mastery avg bug, lint errors, and README migration docs)
  }>;

  const total = rows.length;
  const completed = rows.filter((r) => r.status === "completed").length;
  const inProgress = rows.filter((r) => r.status === "in_progress").length;
  const masteryScores = rows
<<<<<<< HEAD
    .map((r) => r.student_progress?.[0]?.mastery_pct)
=======
    .map((r) => r.student_progress?.mastery_pct)
>>>>>>> fa9b270 (Fix mastery avg bug, lint errors, and README migration docs)
    .filter((s): s is number => s !== undefined && s !== null);

  const avgMastery =
    masteryScores.length > 0
      ? Math.round(
          masteryScores.reduce((sum, s) => sum + s, 0) / masteryScores.length
        )
      : null;

  const { count: topicCount } = await supabase
    .from("topics")
    .select("id", { count: "exact", head: true })
    .eq("teacher_id", teacher.id);

  const { data: topicIds } = await supabase
    .from("topics")
    .select("id")
    .eq("teacher_id", teacher.id);

  const ids = ((topicIds ?? []) as Array<{ id: string }>).map((t) => t.id);
  let presentationCount = 0;

  if (ids.length > 0) {
    const { count } = await supabase
      .from("presentations")
      .select("id", { count: "exact", head: true })
      .in("topic_id", ids);
    presentationCount = count ?? 0;
  }

  const studentCount = new Set(rows.map((r) => r.student_id)).size;

  return {
    total_assignments: total,
    completed,
    in_progress: inProgress,
    not_started: total - completed - inProgress,
    avg_mastery: avgMastery,
    topic_count: topicCount ?? 0,
    presentation_count: presentationCount,
    student_count: studentCount,
    updated_at: new Date().toISOString(),
  };
}
