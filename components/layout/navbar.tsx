import Link from "next/link";
import { logout } from "@/app/(auth)/actions";

interface NavbarProps {
  fullName: string;
  role: "teacher" | "student";
}

export default function Navbar({ fullName, role }: NavbarProps) {
  const dashboardHref =
    role === "teacher" ? "/teacher/dashboard" : "/student/dashboard";

  return (
    <header className="border-b border-[var(--border)] bg-white">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link
          href={dashboardHref}
          className="text-sm font-semibold text-[var(--text-primary)] hover:opacity-80 transition-opacity"
        >
          Tech Crystals
        </Link>

        <div className="flex items-center gap-4">
          <span className="text-sm text-[var(--text-muted)]">
            {fullName}
            <span className="ml-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] px-2 py-0.5 text-xs capitalize">
              {role}
            </span>
          </span>
          <form action={logout}>
            <button
              type="submit"
              className="rounded-md border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:bg-[var(--surface)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:ring-offset-1 transition-colors"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
