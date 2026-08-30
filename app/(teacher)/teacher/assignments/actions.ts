"use server";

import { revalidatePath } from "next/cache";
import { requireTeacher } from "@/lib/auth/require-teacher";
import { createAdminClient } from "@/lib/supabase/admin";
import { AssignPresentationSchema } from "@/lib/validation/assignment";
import { getPresentationById } from "@/app/(teacher)/teacher/presentations/actions";

export async function getStudentsForAssignment() {
  await requireTeacher();
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email")
    .eq("role", "student")
    .order("full_name", { ascending: true });

  if (error) {
    console.error("GET STUDENTS ERROR:", error);
    return [];
  }

  return (data ?? []) as Array<{
    id: string;
    full_name: string;
    email: string;
  }>;
}

export async function getPresentationAssignments(presentationId: string) {
  const teacher = await requireTeacher();
  const supabase = createAdminClient();

  const result = await getPresentationById(presentationId);
  if (!result) return { assignments: [], students: [] };

  const { data, error } = await supabase
    .from("assignments")
    .select("id, presentation_id, student_id, status, due_date, created_at")
    .eq("presentation_id", presentationId)
    .eq("teacher_id", teacher.id);

  if (error) {
    console.error("GET PRESENTATION ASSIGNMENTS ERROR:", error);
    return { assignments: [], students: await getStudentsForAssignment() };
  }

  const rows = (data ?? []) as Array<{
    id: string;
    presentation_id: string;
    student_id: string;
    status: string;
    due_date: string | null;
    created_at: string;
  }>;

  const studentIds = [...new Set(rows.map((r) => r.student_id))];
  let studentMap = new Map<string, { full_name: string; email: string }>();

  if (studentIds.length > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, full_name, email")
      .in("id", studentIds);

    studentMap = new Map(
      ((profiles ?? []) as Array<{ id: string; full_name: string; email: string }>).map(
        (p) => [p.id, { full_name: p.full_name, email: p.email }]
      )
    );
  }

  const assignments = rows.map((row) => {
    const student = studentMap.get(row.student_id);
    return {
      id: row.id,
      student_id: row.student_id,
      student_name: student?.full_name ?? "Unknown",
      student_email: student?.email ?? "",
      status: row.status,
      due_date: row.due_date,
      created_at: row.created_at,
    };
  });

  return {
    assignments,
    students: await getStudentsForAssignment(),
  };
}

export async function assignPresentationAction(
  presentationId: string,
  studentIds: string[],
  dueDate?: string
): Promise<{ error?: string; assigned?: number }> {
  const teacher = await requireTeacher();
  const parsed = AssignPresentationSchema.safeParse({
    presentationId,
    studentIds,
    dueDate,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const result = await getPresentationById(parsed.data.presentationId);
  if (!result) {
    return { error: "Presentation not found." };
  }

  if (result.presentation.status !== "ready") {
    return { error: "Presentation must be ready before assigning." };
  }

  const supabase = createAdminClient();
  const due = parsed.data.dueDate
    ? new Date(parsed.data.dueDate).toISOString()
    : null;

  const rows = parsed.data.studentIds.map((studentId) => ({
    presentation_id: parsed.data.presentationId,
    student_id: studentId,
    teacher_id: teacher.id,
    due_date: due,
    status: "not_started",
  }));

  const { data, error } = await supabase
    .from("assignments")
    .upsert(rows as never, {
      onConflict: "presentation_id,student_id",
      ignoreDuplicates: false,
    })
    .select("id");

  if (error) {
    console.error("ASSIGN PRESENTATION ERROR:", error);
    if (error.code === "42P01") {
      return {
        error:
          "Assignments table not found. Run supabase/migrations/RUN_ALL_PENDING.sql.",
      };
    }
    return { error: "Could not assign presentation." };
  }

  revalidatePath(`/teacher/presentations/${parsed.data.presentationId}`);
  revalidatePath("/teacher/students");
  revalidatePath("/teacher/analytics");

  return { assigned: data?.length ?? parsed.data.studentIds.length };
}
