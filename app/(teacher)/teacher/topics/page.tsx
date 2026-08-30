import Link from "next/link";
import DeleteTopicButton from "@/components/teacher/delete-topic-button";
import { getTeacherTopics } from "@/app/(teacher)/teacher/topics/actions";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default async function TeacherTopicsPage() {
  const topics = await getTeacherTopics();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
            Your Topics
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Create and manage educational topics for your lessons.
          </p>
        </div>
        <Link
          href="/teacher/topics/new"
          className="inline-flex items-center justify-center rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity"
        >
          + New topic
        </Link>
      </div>

      {topics.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--border)] bg-white p-12 text-center space-y-4">
          <p className="text-sm text-[var(--text-muted)]">
            No topics yet. Create your first topic to get started.
          </p>
          <Link
            href="/teacher/topics/new"
            className="inline-flex rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity"
          >
            Create your first topic
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {topics.map((topic) => (
            <article
              key={topic.id}
              className="rounded-lg border border-[var(--border)] bg-white p-6 space-y-3"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1 min-w-0">
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">
                    {topic.title}
                  </h2>
                  {topic.subject && (
                    <p className="text-xs font-medium text-[var(--accent)]">
                      {topic.subject}
                    </p>
                  )}
                  <p className="text-sm text-[var(--text-muted)] line-clamp-2">
                    {topic.content}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Created {formatDate(topic.created_at)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <Link
                    href={`/teacher/topics/${topic.id}/presentations`}
                    className="text-xs font-medium text-[var(--accent)] hover:underline"
                  >
                    Presentations
                  </Link>
                  <DeleteTopicButton
                    topicId={topic.id}
                    topicTitle={topic.title}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
