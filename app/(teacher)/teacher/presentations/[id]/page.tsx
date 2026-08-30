import Link from "next/link";
import { notFound } from "next/navigation";
import AssignPresentationForm from "@/components/teacher/assign-presentation-form";
import { getPresentationAssignments } from "@/app/(teacher)/teacher/assignments/actions";
import { getPresentationById } from "@/app/(teacher)/teacher/presentations/actions";

export default async function PresentationPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await getPresentationById(id);

  if (!result) notFound();

  const { presentation, topic } = result;
  const { assignments, students } = await getPresentationAssignments(id);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-sm text-[var(--text-muted)]">
          <Link href="/teacher/topics" className="hover:underline">
            Topics
          </Link>
          {" → "}
          <Link
            href={`/teacher/topics/${topic.id}/presentations`}
            className="hover:underline"
          >
            {topic.title}
          </Link>
          {" → "}
          <span className="text-[var(--text-primary)]">Preview</span>
        </p>
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
          {presentation.title}
        </h1>
        {topic.subject && (
          <p className="text-sm font-medium text-[var(--accent)]">{topic.subject}</p>
        )}
      </div>

      {presentation.status === "generating" && (
        <div className="rounded-lg border border-[var(--border)] bg-white p-8 text-center">
          <p className="text-sm text-[var(--text-muted)]">
            Presentation is still generating. Refresh this page in a moment.
          </p>
        </div>
      )}

      {presentation.status === "failed" && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-8 space-y-3">
          <p className="text-sm text-red-700">
            {presentation.error_message ?? "Presentation generation failed."}
          </p>
          <Link
            href={`/teacher/topics/${topic.id}/presentations`}
            className="inline-block text-sm font-medium text-[var(--accent)] hover:underline"
          >
            Back to presentations
          </Link>
        </div>
      )}

      {presentation.status === "ready" && presentation.gamma_url && (
        <div className="space-y-6">
          <div className="rounded-lg border border-[var(--border)] bg-white overflow-hidden">
            <iframe
              src={presentation.gamma_url}
              title={presentation.title}
              className="w-full min-h-[70vh] border-0"
              allowFullScreen
            />
          </div>
          <div className="flex flex-wrap gap-4">
            <a
              href={presentation.gamma_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-[var(--accent)] hover:underline"
            >
              Open in Gamma →
            </a>
            <Link
              href={`/teacher/topics/${topic.id}/presentations`}
              className="text-sm font-medium text-[var(--text-muted)] hover:underline"
            >
              Back to presentations
            </Link>
          </div>

          <AssignPresentationForm
            presentationId={presentation.id}
            students={students}
            assignedStudentIds={assignments.map((a) => a.student_id)}
          />

          {assignments.length > 0 && (
            <div className="rounded-lg border border-[var(--border)] bg-white p-6 space-y-3">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Assigned students ({assignments.length})
              </h2>
              <ul className="space-y-2">
                {assignments.map((a) => (
                  <li
                    key={a.id}
                    className="flex justify-between text-sm text-[var(--text-muted)]"
                  >
                    <span>
                      {a.student_name}{" "}
                      <span className="text-xs">({a.student_email})</span>
                    </span>
                    <span className="capitalize">{a.status.replace("_", " ")}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
