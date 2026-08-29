import { redirect } from "next/navigation";
import { getProfile } from "@/app/(auth)/actions";
import Navbar from "@/components/layout/navbar";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getProfile();

  if (!profile) redirect("/login");
  if (profile.role !== "student") redirect("/teacher/dashboard");

  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface)]">
      <Navbar fullName={profile.full_name} role="student" />
      <main className="flex-1">{children}</main>
    </div>
  );
}
