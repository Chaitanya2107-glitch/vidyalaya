"use server";

import { redirect } from "next/navigation";
import { setSessionCookie, clearSessionCookie, getSession } from "@/lib/auth/session";
import type { LoginInput, RegisterInput } from "@/lib/validation/auth";
import type { Role } from "@/lib/validation/auth";

const AUTH_API_URL = process.env.AUTH_API_URL ?? "http://localhost:8000";

interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  role: Role;
}

async function callAuthApi<T>(
  path: string,
  body: unknown
): Promise<{ data?: T; error?: string; status: number }> {
  try {
    const res = await fetch(`${AUTH_API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const json = await res.json().catch(() => ({}));

    if (!res.ok) {
      const detail =
        typeof json.detail === "string"
          ? json.detail
          : "Something went wrong. Please try again.";
      return { error: detail, status: res.status };
    }

    return { data: json as T, status: res.status };
  } catch {
    return {
      error: "Cannot reach the auth service. Is the Python backend running?",
      status: 503,
    };
  }
}

export async function registerAction(
  values: RegisterInput
): Promise<{ error?: string; success?: boolean }> {
  const result = await callAuthApi<AuthUser>("/auth/register", values);

  if (result.error) {
    if (result.status === 409) {
      return { error: "An account with this email already exists. Please sign in." };
    }
    return { error: result.error };
  }

  return { success: true };
}

export async function loginAction(
  values: LoginInput
): Promise<{ error?: string }> {
  const result = await callAuthApi<AuthUser>("/auth/login", values);

  if (result.error) {
    if (result.status === 401) {
      return { error: "Incorrect email or password. Please try again." };
    }
    return { error: result.error };
  }

  const user = result.data!;
  await setSessionCookie({
    sub: user.id,
    email: user.email,
    full_name: user.full_name,
    role: user.role,
  });

  const destination =
    user.role === "teacher" ? "/teacher/dashboard" : "/student/dashboard";
  redirect(destination);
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
