import { getProfile } from "@/app/(auth)/actions";
import { redirect } from "next/navigation";

export async function requireTeacher() {
  const profile = await getProfile();

  if (!profile) redirect("/login");
  if (profile.role !== "teacher") redirect("/student/dashboard");

  return profile;
}
