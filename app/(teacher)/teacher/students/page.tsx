import Link from "next/link";
import { getTeacherStudents } from "@/app/(teacher)/teacher/students/actions";

export default async function TeacherStudentsPage() {
  const students = await getTeacherStudents();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
          Students
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Students with assignments from your presentations.
        </p>
      </div>

      {students.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--border)] bg-white p-12 text-center">
          <p className="text-sm text-[var(--text-muted)]">
            No students assigned yet. Assign a presentation to get started.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {students.map((student) => (
            <article
              key={student.id}
              className="rounded-lg border border-[var(--border)] bg-white p-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  {student.full_name}
                </h2>
                <p className="text-sm text-[var(--text-muted)]">{student.email}</p>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  {student.assignments} assignment{student.assignments === 1 ? "" : "s"} ·{" "}
                  {student.completed} completed
                  {student.avg_mastery !== null && ` · ${student.avg_mastery}% avg mastery`}
                </p>
              </div>
              <Link
                href={`/teacher/students/${student.id}`}
                className="text-sm font-medium text-[var(--accent)] hover:underline shrink-0"
              >
                View details →
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
