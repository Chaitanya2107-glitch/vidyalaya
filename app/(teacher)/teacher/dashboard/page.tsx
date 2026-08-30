import Link from "next/link";
import DashboardRefresh from "@/components/shared/dashboard-refresh";
import { getProfile } from "@/app/(auth)/actions";
import { getClassAnalytics } from "@/app/(teacher)/teacher/students/actions";
import { getTeacherPresentationCount } from "@/app/(teacher)/teacher/presentations/actions";
import { getTeacherTopics } from "@/app/(teacher)/teacher/topics/actions";

export default async function TeacherDashboardPage() {
  const profile = await getProfile();
  const name = profile?.full_name ?? "Teacher";
  const topics = await getTeacherTopics();
  const presentationCount = await getTeacherPresentationCount();
  const analytics = await getClassAnalytics();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-8">
      <DashboardRefresh />
      <div>
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
          Welcome, {name}
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Teacher dashboard
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-3">
        <DashboardCard
          title="Your Topics"
          description={
            topics.length === 0
              ? "Create your first topic to start building lessons."
              : `You have ${topics.length} topic${topics.length === 1 ? "" : "s"}.`
          }
          href="/teacher/topics"
          actionLabel={topics.length === 0 ? "Create topic" : "View topics"}
        />
        <DashboardCard
          title="Your Presentations"
          description={
            presentationCount === 0
              ? "Generate presentations from your topics with Gamma AI."
              : `You have ${presentationCount} presentation${presentationCount === 1 ? "" : "s"}.`
          }
          href="/teacher/topics"
          actionLabel={presentationCount === 0 ? "Go to topics" : "View topics"}
        />
        <DashboardCard
          title="Student Progress"
          description={
            analytics.student_count === 0
              ? "Assign presentations to students to track progress."
              : `${analytics.student_count} students · ${analytics.completed} completed · avg ${analytics.avg_mastery ?? "—"}% mastery`
          }
          href="/teacher/analytics"
          actionLabel="View analytics"
        />
      </div>
    </div>
  );
}

function DashboardCard({
  title,
  description,
  href,
  actionLabel,
}: {
  title: string;
  description: string;
  href: string;
  actionLabel: string;
}) {
  return (
    <div className="rounded-lg border border-[var(--border)] bg-white p-6 space-y-3">
      <h2 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h2>
      <p className="text-sm text-[var(--text-muted)]">{description}</p>
      <Link
        href={href}
        className="inline-block text-sm font-medium text-[var(--accent)] hover:underline"
      >
        {actionLabel} →
      </Link>
    </div>
  );
}
