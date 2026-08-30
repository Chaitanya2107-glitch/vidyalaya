"use server";

import { redirect } from "next/navigation";
import {
  setSessionCookie,
  clearSessionCookie,
  getSession,
} from "@/lib/auth/session";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createUser, findUserByEmail } from "@/lib/auth/users";
import type { LoginInput, RegisterInput, Role } from "@/lib/validation/auth";

async function startSession(user: {
  id: string;
  email: string;
  full_name: string;
  role: Role;
}) {
  await setSessionCookie({
    sub: user.id,
    email: user.email,
    full_name: user.full_name,
    role: user.role,
  });
}

function dashboardForRole(role: Role) {
  return role === "teacher" ? "/teacher/dashboard" : "/student/dashboard";
}

export async function registerAction(
  values: RegisterInput
): Promise<{ error?: string }> {
  const email = values.email.toLowerCase().trim();
  const fullName = values.full_name.trim();

  const existing = await findUserByEmail(email);
  if (existing) {
    return { error: "An account with this email already exists. Please sign in." };
  }

  const passwordHash = await hashPassword(values.password);
  const result = await createUser({
    email,
    password_hash: passwordHash,
    full_name: fullName,
    role: values.role,
  });

  if (result.error || !result.user) {
    return { error: result.error ?? "Could not create account. Please try again." };
  }

  await startSession(result.user);
  redirect(dashboardForRole(result.user.role));
}

export async function loginAction(
  values: LoginInput
): Promise<{ error?: string }> {
  const email = values.email.toLowerCase().trim();
  const user = await findUserByEmail(email);

  if (!user || !(await verifyPassword(values.password, user.password_hash))) {
    return { error: "Incorrect email or password. Please try again." };
  }

  await startSession(user);
  redirect(dashboardForRole(user.role));
}

export async function logout() {
  await clearSessionCookie();
  redirect("/login");
}

export async function getProfile(): Promise<{
  id: string;
  full_name: string;
  role: Role;
  email: string;
} | null> {
  const session = await getSession();
  if (!session) return null;

  return {
    id: session.sub,
    full_name: session.full_name,
    role: session.role,
    email: session.email,
  };
}
