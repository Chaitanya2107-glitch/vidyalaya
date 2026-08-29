/**
 * Minimal layout for auth pages (/login, /register).
 * No navbar or sidebar — keeps auth pages clean and focused.
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--surface)] px-4 py-12">
      {children}
    </div>
  );
}
