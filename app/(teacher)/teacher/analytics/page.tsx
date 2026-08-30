import Link from "next/link";
import DashboardRefresh from "@/components/shared/dashboard-refresh";
import { getClassAnalytics } from "@/app/(teacher)/teacher/students/actions";

export default async function TeacherAnalyticsPage() {
  const analytics = await getClassAnalytics();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-8">
      <DashboardRefresh />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
            Class Analytics
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Overview of assignments and student mastery.
          </p>
        </div>
        <p className="text-xs text-[var(--text-muted)]">
          Last updated {new Date(analytics.updated_at).toLocaleTimeString()}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
        <StatCard label="Students" value={analytics.student_count} />
        <StatCard label="Topics" value={analytics.topic_count} />
        <StatCard label="Presentations" value={analytics.presentation_count} />
        <StatCard label="Assignments" value={analytics.total_assignments} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
        <StatCard label="Completed" value={analytics.completed} />
        <StatCard label="In progress" value={analytics.in_progress} />
        <StatCard label="Not started" value={analytics.not_started} />
        <StatCard
          label="Avg mastery"
          value={analytics.avg_mastery ?? 0}
          suffix={analytics.avg_mastery !== null ? "%" : ""}
          empty={analytics.avg_mastery === null}
        />
      </div>

      <Link
        href="/teacher/students"
        className="inline-block text-sm font-medium text-[var(--accent)] hover:underline"
      >
        View individual students →
      </Link>
    </div>
  );
}

function StatCard({
  label,
  value,
  suffix = "",
  empty = false,
}: {
  label: string;
  value: number;
  suffix?: string;
  empty?: boolean;
}) {
  return (
    <div className="rounded-lg border border-[var(--border)] bg-white p-4">
      <p className="text-2xl font-semibold text-[var(--text-primary)]">
        {empty ? "—" : `${value}${suffix}`}
      </p>
      <p className="text-xs text-[var(--text-muted)]">{label}</p>
    </div>
  );
}
