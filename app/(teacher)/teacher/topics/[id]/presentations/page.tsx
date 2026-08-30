import Link from "next/link";
import { notFound } from "next/navigation";
import GeneratePresentationButton from "@/components/teacher/generate-presentation-button";
import { getTopicPresentations } from "@/app/(teacher)/teacher/presentations/actions";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function statusLabel(status: string) {
  switch (status) {
    case "ready":
      return "Ready";
    case "failed":
      return "Failed";
    default:
      return "Generating…";
  }
}

export default async function TopicPresentationsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { topic, presentations } = await getTopicPresentations(id);

  if (!topic) notFound();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-sm text-[var(--text-muted)]">
          <Link href="/teacher/topics" className="hover:underline">
            Topics
          </Link>
          {" → "}
          <span className="text-[var(--text-primary)]">{topic.title}</span>
        </p>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
              Presentations
            </h1>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Generate AI presentations from this topic&apos;s lesson content.
            </p>
          </div>
          <GeneratePresentationButton topicId={topic.id} />
        </div>
      </div>

      {presentations.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--border)] bg-white p-12 text-center space-y-4">
          <p className="text-sm text-[var(--text-muted)]">
            No presentations yet. Generate one from the topic content.
          </p>
          <GeneratePresentationButton topicId={topic.id} />
        </div>
      ) : (
        <div className="grid gap-4">
          {presentations.map((presentation) => (
            <article
              key={presentation.id}
              className="rounded-lg border border-[var(--border)] bg-white p-6 space-y-3"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1 min-w-0">
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">
                    {presentation.title}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Created {formatDate(presentation.created_at)}
                  </p>
                  {presentation.status === "failed" && presentation.error_message && (
                    <p className="text-sm text-red-600">{presentation.error_message}</p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span
                    className={`text-xs font-medium ${
                      presentation.status === "ready"
                        ? "text-green-700"
                        : presentation.status === "failed"
                          ? "text-red-600"
                          : "text-[var(--text-muted)]"
                    }`}
                  >
                    {statusLabel(presentation.status)}
                  </span>
                  {presentation.status === "ready" && presentation.gamma_url && (
                    <Link
                      href={`/teacher/presentations/${presentation.id}`}
                      className="text-sm font-medium text-[var(--accent)] hover:underline"
                    >
                      View →
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
