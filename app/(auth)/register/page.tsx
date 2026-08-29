"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { registerAction } from "@/app/(auth)/actions";
import {
  RegisterSchema,
  VALID_ROLES,
  type RegisterInput,
} from "@/lib/validation/auth";

const ROLE_LABELS: Record<(typeof VALID_ROLES)[number], string> = {
  student: "Student",
  teacher: "Teacher",
};

export default function RegisterPage() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(RegisterSchema),
  });

  async function onSubmit(values: RegisterInput) {
    setServerError(null);
    setSuccessMessage(null);

    const result = await registerAction(values);

    if (result.error) {
      setServerError(result.error);
      return;
    }

    setSuccessMessage(
      "Account created! You can now sign in with your email and password."
    );
  }

  return (
    <div className="w-full max-w-sm">
      <div className="bg-white rounded-lg border border-[var(--border)] p-8 space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
            Create account
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Join Tech Crystals
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
          >
            {serverError}
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="rounded-md bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700"
          >
            {successMessage}{" "}
            <Link href="/login" className="font-medium underline">
              Sign in
            </Link>
          </div>
        )}

        {!successMessage && (
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-4"
          >
            <div className="space-y-1">
              <label
                htmlFor="full_name"
                className="block text-sm font-medium text-[var(--text-primary)]"
              >
                Full name
              </label>
              <input
                id="full_name"
                type="text"
                autoComplete="name"
                className={`w-full rounded-md border px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] ${
                  errors.full_name
                    ? "border-red-400 focus:ring-red-400"
                    : "border-[var(--border)]"
                }`}
                placeholder="Jane Smith"
                {...register("full_name")}
              />
              {errors.full_name && (
                <p className="text-xs text-red-600">
                  {errors.full_name.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-[var(--text-primary)]"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                className={`w-full rounded-md border px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] ${
                  errors.email
                    ? "border-red-400 focus:ring-red-400"
                    : "border-[var(--border)]"
                }`}
                placeholder="you@example.com"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-xs text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-[var(--text-primary)]"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                className={`w-full rounded-md border px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] ${
                  errors.password
                    ? "border-red-400 focus:ring-red-400"
                    : "border-[var(--border)]"
                }`}
                placeholder="At least 8 characters"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-xs text-red-600">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label
                htmlFor="role"
                className="block text-sm font-medium text-[var(--text-primary)]"
              >
                I am a…
              </label>
              <select
                id="role"
                className={`w-full rounded-md border bg-white px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] ${
                  errors.role
                    ? "border-red-400 focus:ring-red-400"
                    : "border-[var(--border)]"
                }`}
                defaultValue=""
                {...register("role")}
              >
                <option value="" disabled>
                  Select your role
                </option>
                {VALID_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABELS[r]}
                  </option>
                ))}
              </select>
              {errors.role && (
                <p className="text-xs text-red-600">{errors.role.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
            >
              {isSubmitting ? "Creating account…" : "Create account"}
            </button>
          </form>
        )}

        {!successMessage && (
          <p className="text-center text-sm text-[var(--text-muted)]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-[var(--accent)] hover:underline"
            >
              Sign in
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
