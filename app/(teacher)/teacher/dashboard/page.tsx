import { getProfile } from "@/app/(auth)/actions";

export default async function TeacherDashboardPage() {
  const profile = await getProfile();
  const name = profile?.full_name ?? "Teacher";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
          Welcome, {name}
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Teacher dashboard
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-3">
        <EmptySection
          title="Your Topics"
          description="Topics and educational content you create will appear here."
          phase="Available in Phase 2"
        />
        <EmptySection
          title="Your Presentations"
          description="Presentations generated with Gamma AI will appear here."
          phase="Available in Phase 2"
        />
        <EmptySection
          title="Student Progress"
          description="Progress and assessment data for your students will appear here."
          phase="Available in Phase 7"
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
