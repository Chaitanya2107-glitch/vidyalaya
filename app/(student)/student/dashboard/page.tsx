import { getProfile } from "@/app/(auth)/actions";

export default async function StudentDashboardPage() {
  const profile = await getProfile();
  const name = profile?.full_name ?? "Student";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
          Welcome, {name}
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Student dashboard
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-3">
        <EmptySection
          title="My Assignments"
          description="Presentations assigned to you by your teacher will appear here."
          phase="Available in Phase 3"
        />
        <EmptySection
          title="My Learning Progress"
          description="Your topic mastery and concept scores will appear here."
          phase="Available in Phase 5"
        />
        <EmptySection
          title="AI Learning Chatbot"
          description="Start a learning session with the AI chatbot for your assigned topics."
          phase="Available in Phase 4"
        />
      </div>
    </div>
  );
}

function EmptySection({
  title,
  description,
  phase,
}: {
  title: string;
  description: string;
  phase: string;
}) {
  return (
    <div className="rounded-lg border border-[var(--border)] bg-white p-6 space-y-2">
      <h2 className="text-sm font-semibold text-[var(--text-primary)]">
        {title}
      </h2>
      <p className="text-sm text-[var(--text-muted)]">{description}</p>
      <p className="text-xs text-[var(--text-muted)] opacity-60">{phase}</p>
    </div>
  );
}
