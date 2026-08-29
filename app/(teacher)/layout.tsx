import { redirect } from "next/navigation";
import { getProfile } from "@/app/(auth)/actions";
import Navbar from "@/components/layout/navbar";

export default async function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getProfile();

  if (!profile) redirect("/login");
  if (profile.role !== "teacher") redirect("/student/dashboard");

  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface)]">
      <Navbar fullName={profile.full_name} role="teacher" />
      <main className="flex-1">{children}</main>
    </div>
  );
}
