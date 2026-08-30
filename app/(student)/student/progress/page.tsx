import Link from "next/link";
import DashboardRefresh from "@/components/shared/dashboard-refresh";
import { getStudentProgressOverview } from "@/app/(student)/student/progress/actions";

export default async function StudentProgressPage() {
  const data = await getStudentProgressOverview();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-8">
      <DashboardRefresh />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
            My Learning Progress
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Mastery data from your AI learning sessions.
          </p>
        </div>
        <p className="text-xs text-[var(--text-muted)]">
          Last updated {new Date(data.updated_at).toLocaleTimeString()}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
        <StatCard label="Assigned" value={data.overview.assigned} />
        <StatCard label="In progress" value={data.overview.in_progress} />
        <StatCard label="Completed" value={data.overview.completed} />
        <StatCard label="Needs work" value={data.overview.needs_work} />
      </div>

      {data.topics.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--border)] bg-white p-12 text-center">
          <p className="text-sm text-[var(--text-muted)]">
            Complete an AI learning session to see mastery data here.
          </p>
          <Link
            href="/student/assignments"
            className="mt-4 inline-block text-sm font-medium text-[var(--accent)] hover:underline"
          >
            Go to assignments →
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <section className="rounded-lg border border-[var(--border)] bg-white p-6 space-y-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Topic mastery
            </h2>
            {data.topics.map((topic) => (
              <div key={`${topic.topic_title}-${topic.presentation_title}`} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>{topic.topic_title}</span>
                  <span className="font-medium">{topic.mastery_pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-[var(--surface)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent)]"
                    style={{ width: `${topic.mastery_pct}%` }}
                  />
                </div>
              </div>
            ))}
          </section>

          {data.concepts.length > 0 && (
            <section className="rounded-lg border border-[var(--border)] bg-white p-6 space-y-3">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Concepts
              </h2>
              {data.concepts.map((c) => (
                <div
                  key={`${c.topic_title}-${c.name}`}
                  className="flex justify-between text-sm text-[var(--text-muted)]"
                >
                  <span>
                    {c.name}{" "}
                    <span className="text-xs">({c.topic_title})</span>
                  </span>
                  <span>{c.score}%</span>
                </div>
              ))}
            </section>
          )}

          <InsightSection title="Strengths" items={data.strengths} />
          <InsightSection title="Areas to improve" items={data.weaknesses} />
          <InsightSection title="Recommendations" items={data.recommendations} />
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-[var(--border)] bg-white p-4">
      <p className="text-2xl font-semibold text-[var(--text-primary)]">{value}</p>
      <p className="text-xs text-[var(--text-muted)]">{label}</p>
    </div>
  );
}

function InsightSection({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <section className="rounded-lg border border-[var(--border)] bg-white p-6 space-y-2">
      <h2 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h2>
      <ul className="list-disc list-inside text-sm text-[var(--text-muted)] space-y-1">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
