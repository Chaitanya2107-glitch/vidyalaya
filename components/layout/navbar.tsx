import Link from "next/link";
import { logout } from "@/app/(auth)/actions";

interface NavbarProps {
  fullName: string;
  role: "teacher" | "student";
}

const TEACHER_LINKS = [
  { href: "/teacher/dashboard", label: "Dashboard" },
  { href: "/teacher/topics", label: "Topics" },
  { href: "/teacher/students", label: "Students" },
  { href: "/teacher/analytics", label: "Analytics" },
] as const;

const STUDENT_LINKS = [
  { href: "/student/dashboard", label: "Dashboard" },
  { href: "/student/assignments", label: "Assignments" },
  { href: "/student/progress", label: "Progress" },
] as const;

export default function Navbar({ fullName, role }: NavbarProps) {
  const links = role === "teacher" ? TEACHER_LINKS : STUDENT_LINKS;
  const dashboardHref =
    role === "teacher" ? "/teacher/dashboard" : "/student/dashboard";

  return (
    <header className="border-b border-[var(--border)] bg-white">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 gap-4">
        <div className="flex items-center gap-6 min-w-0">
          <Link
            href={dashboardHref}
            className="text-sm font-semibold text-[var(--text-primary)] hover:opacity-80 transition-opacity shrink-0"
          >
            Tech Crystals
          </Link>
          <nav className="hidden sm:flex items-center gap-4">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4 shrink-0">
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
