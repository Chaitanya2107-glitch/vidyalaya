import Link from "next/link";
import { getStudentAssignments } from "@/app/(student)/student/assignments/actions";

function formatDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function statusLabel(status: string) {
  return status.replace("_", " ");
}

export default async function StudentAssignmentsPage() {
  const assignments = await getStudentAssignments();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
          My Assignments
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Presentations assigned by your teacher.
        </p>
      </div>

      {assignments.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--border)] bg-white p-12 text-center">
          <p className="text-sm text-[var(--text-muted)]">
            No assignments yet. Your teacher will assign presentations here.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {assignments.map((assignment) => (
            <article
              key={assignment.id}
              className="rounded-lg border border-[var(--border)] bg-white p-6 space-y-3"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">
                    {assignment.presentation_title}
                  </h2>
                  <p className="text-sm text-[var(--text-muted)]">
                    Topic: {assignment.topic_title}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Due {formatDate(assignment.due_date)} · Assigned{" "}
                    {formatDate(assignment.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs font-medium capitalize text-[var(--text-muted)]">
                    {statusLabel(assignment.status)}
                  </span>
                  {assignment.mastery_pct !== null && (
                    <span className="text-xs font-medium text-[var(--accent)]">
                      {assignment.mastery_pct}% mastery
                    </span>
                  )}
                  <Link
                    href={`/student/assignments/${assignment.id}`}
                    className="text-sm font-medium text-[var(--accent)] hover:underline"
                  >
                    Study →
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
