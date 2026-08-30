import { createAdminClient } from "@/lib/supabase/admin";
import type { Role } from "@/lib/validation/auth";

export interface UserRecord {
  id: string;
  email: string;
  full_name: string;
  role: Role;
  password_hash: string;
}

function getClient() {
  try {
    return createAdminClient();
  } catch (error) {
    console.error("DATABASE CONFIG ERROR:", error);
    return null;
  }
}

export async function findUserByEmail(
  email: string
): Promise<UserRecord | null> {
  const supabase = getClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, password_hash")
    .eq("email", email)
    .maybeSingle();

  if (error) {
    console.error("FIND USER ERROR:", error);
    return null;
  }

  return (data as UserRecord | null) ?? null;
}

export async function createUser(input: {
  email: string;
  password_hash: string;
  full_name: string;
  role: Role;
}): Promise<{ user?: UserRecord; error?: string }> {
  const supabase = getClient();
  if (!supabase) {
    return {
      error:
        "Database is not configured. Set SUPABASE_SERVICE_ROLE_KEY in .env.local.",
    };
  }

  const { data, error } = await supabase
    .from("profiles")
    .insert({
      email: input.email,
      password_hash: input.password_hash,
      full_name: input.full_name,
      role: input.role,
    } as never)
    .select("id, email, full_name, role, password_hash")
    .single();

  if (error) {
    console.error("CREATE USER ERROR:", error);

    if (error.code === "23505") {
      return { error: "An account with this email already exists. Please sign in." };
    }

    if (error.code === "42P01") {
      return {
        error:
          "Profiles table not found. Run migration 20240102000000_custom_auth.sql in Supabase.",
      };
    }

    return { error: "Could not create account. Please try again." };
  }

  return { user: data as UserRecord };
}
