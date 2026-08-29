import Link from "next/link";
import { redirect } from "next/navigation";
import { getProfile } from "@/app/(auth)/actions";

export default async function RootPage() {
  const profile = await getProfile();

  if (profile) {
    redirect(
      profile.role === "teacher" ? "/teacher/dashboard" : "/student/dashboard"
    );
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-24">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            Tech Crystals
          </h1>
          <p className="text-[var(--text-muted)]">
            AI-powered personalized learning platform.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/login"
            className="w-full sm:w-auto rounded-md bg-[var(--accent)] px-5 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="w-full sm:w-auto rounded-md border border-[var(--border)] bg-white px-5 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface)] transition-colors"
          >
            Create account
          </Link>
        </div>
      </div>
    </main>
  );
}
