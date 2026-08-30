import Link from "next/link";
import DashboardRefresh from "@/components/shared/dashboard-refresh";
import { getProfile } from "@/app/(auth)/actions";
import {
  getStudentAssignmentStats,
  getStudentAssignments,
} from "@/app/(student)/student/assignments/actions";

export default async function StudentDashboardPage() {
  const profile = await getProfile();
  const name = profile?.full_name ?? "Student";
  const stats = await getStudentAssignmentStats();
  const assignments = await getStudentAssignments();
  const recent = assignments.slice(0, 3);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-8">
      <DashboardRefresh />
      <div>
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
          Welcome, {name}
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Student dashboard
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-3">
        <DashboardCard
          title="My Assignments"
          description={
            stats.assigned === 0
              ? "No assignments yet."
              : `${stats.assigned} assigned · ${stats.in_progress} in progress`
          }
          href="/student/assignments"
          actionLabel="View assignments"
        />
        <DashboardCard
          title="My Learning Progress"
          description={
            stats.completed === 0
              ? "Complete a learning session to see mastery."
              : `${stats.completed} completed · ${stats.needs_work} need work`
          }
          href="/student/progress"
          actionLabel="View progress"
        />
        <DashboardCard
          title="AI Learning Chatbot"
          description={
            stats.assigned === 0
              ? "Start from an assigned presentation."
              : "Open an assignment and start a session."
          }
          href={recent[0] ? `/student/assignments/${recent[0].id}/chat` : "/student/assignments"}
          actionLabel={recent[0] ? "Start session" : "Go to assignments"}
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
