"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { createTopicAction } from "@/app/(teacher)/teacher/topics/actions";
import {
  CreateTopicSchema,
  type CreateTopicInput,
} from "@/lib/validation/topic";

export default function NewTopicPage() {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateTopicInput>({
    resolver: zodResolver(CreateTopicSchema),
  });

  async function onSubmit(values: CreateTopicInput) {
    setServerError(null);
    const result = await createTopicAction(values);
    if (result?.error) {
      setServerError(result.error);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 space-y-8">
      <div className="space-y-1">
        <Link
          href="/teacher/topics"
          className="text-sm text-[var(--text-muted)] hover:text-[var(--accent)]"
        >
          ← Back to topics
        </Link>
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
          New topic
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Add educational content for this topic. It will be used to generate
          presentations in a later step.
        </p>
      </div>

      <div className="rounded-lg border border-[var(--border)] bg-white p-6">
        {serverError && (
          <div
            role="alert"
            className="mb-4 rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
          >
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <div className="space-y-1">
            <label
              htmlFor="title"
              className="block text-sm font-medium text-[var(--text-primary)]"
            >
              Title
            </label>
            <input
              id="title"
              type="text"
              placeholder="e.g. Photosynthesis"
              className={`w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] ${
                errors.title ? "border-red-400" : "border-[var(--border)]"
              }`}
              {...register("title")}
            />
            {errors.title && (
              <p className="text-xs text-red-600">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-1">
            <label
              htmlFor="subject"
              className="block text-sm font-medium text-[var(--text-primary)]"
            >
              Subject <span className="text-[var(--text-muted)]">(optional)</span>
            </label>
            <input
              id="subject"
              type="text"
              placeholder="e.g. Biology"
              className={`w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] ${
                errors.subject ? "border-red-400" : "border-[var(--border)]"
              }`}
              {...register("subject")}
            />
            {errors.subject && (
              <p className="text-xs text-red-600">{errors.subject.message}</p>
            )}
          </div>

          <div className="space-y-1">
            <label
              htmlFor="content"
              className="block text-sm font-medium text-[var(--text-primary)]"
            >
              Educational content
            </label>
            <textarea
              id="content"
              rows={12}
              placeholder="Paste or write the lesson content here..."
              className={`w-full rounded-md border px-3 py-2 text-sm resize-y focus:outline-none focus:ring-2 focus:ring-[var(--accent)] ${
                errors.content ? "border-red-400" : "border-[var(--border)]"
              }`}
              {...register("content")}
            />
            {errors.content && (
              <p className="text-xs text-red-600">{errors.content.message}</p>
            )}
            <p className="text-xs text-[var(--text-muted)]">
              Minimum 20 characters. This text will be sent to Gamma AI when
              presentation generation is enabled.
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              {isSubmitting ? "Saving…" : "Save topic"}
            </button>
            <Link
              href="/teacher/topics"
              className="rounded-md border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--text-muted)] hover:bg-[var(--surface)] transition-colors"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
