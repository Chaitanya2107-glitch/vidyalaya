import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getStudentAssignmentById,
  markAssignmentInProgress,
} from "@/app/(student)/student/assignments/actions";

export default async function StudentAssignmentStudyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getStudentAssignmentById(id);
  if (!data) notFound();

  await markAssignmentInProgress(id);

  const { assignment } = data;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-sm text-[var(--text-muted)]">
          <Link href="/student/assignments" className="hover:underline">
            Assignments
          </Link>
          {" → "}
          <span className="text-[var(--text-primary)]">{assignment.topic_title}</span>
        </p>
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
          {assignment.presentation_title}
        </h1>
        <p className="text-sm text-[var(--text-muted)] capitalize">
          Status: {assignment.status.replace("_", " ")}
        </p>
      </div>

      {assignment.presentation_url ? (
        <div className="rounded-lg border border-[var(--border)] bg-white overflow-hidden">
          <iframe
            src={assignment.presentation_url}
            title={assignment.presentation_title}
            className="w-full min-h-[60vh] border-0"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="rounded-lg border border-[var(--border)] bg-white p-8 text-center">
          <p className="text-sm text-[var(--text-muted)]">
            Presentation is not available yet.
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-4">
        <Link
          href={`/student/assignments/${assignment.id}/chat`}
          className="inline-flex rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          Start AI learning session
        </Link>
        <Link
          href="/student/assignments"
          className="text-sm font-medium text-[var(--text-muted)] hover:underline"
        >
          Back to assignments
        </Link>
      </div>
    </div>
  );
}
