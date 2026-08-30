"use server";

import { revalidatePath } from "next/cache";
import { requireStudent } from "@/lib/auth/require-student";
import { createAdminClient } from "@/lib/supabase/admin";
import type { AssignmentStatus } from "@/lib/validation/assignment";

export type StudentAssignment = {
  id: string;
  status: AssignmentStatus;
  due_date: string | null;
  created_at: string;
  presentation_id: string;
  presentation_title: string;
  presentation_url: string | null;
  topic_id: string;
  topic_title: string;
  topic_subject: string | null;
  mastery_pct: number | null;
};

export async function getStudentAssignments(): Promise<StudentAssignment[]> {
  const student = await requireStudent();
  const supabase = createAdminClient();

  const { data: assignmentRows, error } = await supabase
    .from("assignments")
    .select("id, status, due_date, created_at, presentation_id")
    .eq("student_id", student.id)
    .order("created_at", { ascending: false });

  if (error || !assignmentRows?.length) {
    if (error) console.error("GET STUDENT ASSIGNMENTS ERROR:", error);
    return [];
  }

  const rows = assignmentRows as Array<{
    id: string;
    status: AssignmentStatus;
    due_date: string | null;
    created_at: string;
    presentation_id: string;
  }>;

  const presentationIds = [...new Set(rows.map((r) => r.presentation_id))];
  const { data: presentations } = await supabase
    .from("presentations")
    .select("id, title, gamma_url, topic_id")
    .in("id", presentationIds);

  const presentationMap = new Map(
    ((presentations ?? []) as Array<{
      id: string;
      title: string;
      gamma_url: string | null;
      topic_id: string;
    }>).map((p) => [p.id, p])
  );

  const topicIds = [
    ...new Set(
      ((presentations ?? []) as Array<{ topic_id: string }>).map((p) => p.topic_id)
    ),
  ];

  const { data: topics } = await supabase
    .from("topics")
    .select("id, title, subject, content")
    .in("id", topicIds);

  const topicMap = new Map(
    ((topics ?? []) as Array<{
      id: string;
      title: string;
      subject: string | null;
      content: string;
    }>).map((t) => [t.id, t])
  );

  const assignmentIds = rows.map((r) => r.id);
  const { data: progress } = await supabase
    .from("student_progress")
    .select("assignment_id, mastery_pct")
    .in("assignment_id", assignmentIds);

  const progressMap = new Map(
    ((progress ?? []) as Array<{ assignment_id: string; mastery_pct: number }>).map(
      (p) => [p.assignment_id, p.mastery_pct]
    )
  );

  return rows
    .map((row) => {
      const presentation = presentationMap.get(row.presentation_id);
      if (!presentation) return null;
      const topic = topicMap.get(presentation.topic_id);
      if (!topic) return null;

      return {
        id: row.id,
        status: row.status,
        due_date: row.due_date,
        created_at: row.created_at,
        presentation_id: row.presentation_id,
        presentation_title: presentation.title,
        presentation_url: presentation.gamma_url,
        topic_id: topic.id,
        topic_title: topic.title,
        topic_subject: topic.subject,
        mastery_pct: progressMap.get(row.id) ?? null,
      };
    })
    .filter((row): row is StudentAssignment => row !== null);
}

export async function getStudentAssignmentById(assignmentId: string) {
  const assignments = await getStudentAssignments();
  const assignment = assignments.find((a) => a.id === assignmentId);
  if (!assignment) return null;

  const supabase = createAdminClient();
  const { data } = await supabase
    .from("topics")
    .select("content")
    .eq("id", assignment.topic_id)
    .maybeSingle();

  return {
    assignment,
    topic_content: (data as { content: string } | null)?.content ?? "",
  };
}

export async function markAssignmentInProgress(assignmentId: string) {
  const student = await requireStudent();
  const supabase = createAdminClient();

  const { data } = await supabase
    .from("assignments")
    .select("id, status, student_id")
    .eq("id", assignmentId)
    .maybeSingle();

  const row = data as {
    id: string;
    status: AssignmentStatus;
    student_id: string;
  } | null;

  if (!row || row.student_id !== student.id) return;

  if (row.status === "not_started") {
    await supabase
      .from("assignments")
      .update({ status: "in_progress" } as never)
      .eq("id", assignmentId);
    revalidatePath("/student/assignments");
    revalidatePath(`/student/assignments/${assignmentId}`);
    revalidatePath("/student/dashboard");
  }
}

export async function getStudentAssignmentStats() {
  const assignments = await getStudentAssignments();
  const inProgress = assignments.filter((a) => a.status === "in_progress").length;
  const completed = assignments.filter((a) => a.status === "completed").length;
  const notStarted = assignments.filter((a) => a.status === "not_started").length;
  const needsWork = assignments.filter(
    (a) => a.mastery_pct !== null && a.mastery_pct < 70
  ).length;

  return {
    assigned: assignments.length,
    in_progress: inProgress,
    completed,
    not_started: notStarted,
    needs_work: needsWork,
  };
}
