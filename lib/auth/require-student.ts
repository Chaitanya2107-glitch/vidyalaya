import { getProfile } from "@/app/(auth)/actions";
import { redirect } from "next/navigation";

export async function requireStudent() {
  const profile = await getProfile();

  if (!profile) redirect("/login");
  if (profile.role !== "student") redirect("/teacher/dashboard");

  return profile;
}
