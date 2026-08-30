import Link from "next/link";
import { notFound } from "next/navigation";
import { getTeacherStudentDetail } from "@/app/(teacher)/teacher/students/actions";

export default async function TeacherStudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getTeacherStudentDetail(id);
  if (!data) notFound();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-sm text-[var(--text-muted)]">
          <Link href="/teacher/students" className="hover:underline">
            Students
          </Link>
          {" → "}
          <span className="text-[var(--text-primary)]">{data.student.full_name}</span>
        </p>
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
          {data.student.full_name}
        </h1>
        <p className="text-sm text-[var(--text-muted)]">{data.student.email}</p>
      </div>

      <section className="rounded-lg border border-[var(--border)] bg-white p-6 space-y-4">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">Assignments</h2>
        {data.assignments.map((a) => (
          <div
            key={a.id}
            className="border-b border-[var(--border)] last:border-0 pb-4 last:pb-0 space-y-2"
          >
            <div className="flex justify-between text-sm">
              <span className="font-medium">{a.presentation_title}</span>
              <span className="capitalize text-[var(--text-muted)]">
                {a.status.replace("_", " ")}
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)]">Topic: {a.topic_title}</p>
            {a.mastery_pct !== null && (
              <p className="text-xs text-[var(--accent)]">Mastery: {a.mastery_pct}%</p>
            )}
            {a.strengths.length > 0 && (
              <p className="text-xs text-[var(--text-muted)]">
                Strengths: {a.strengths.join(", ")}
              </p>
            )}
            {a.weaknesses.length > 0 && (
              <p className="text-xs text-[var(--text-muted)]">
                Weaknesses: {a.weaknesses.join(", ")}
              </p>
            )}
          </div>
        ))}
      </section>

      {data.concepts.length > 0 && (
        <section className="rounded-lg border border-[var(--border)] bg-white p-6 space-y-3">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Concept scores</h2>
          {data.concepts.map((c) => (
            <div
              key={`${c.topic_title}-${c.name}`}
              className="flex justify-between text-sm text-[var(--text-muted)]"
            >
              <span>
                {c.name} ({c.topic_title})
              </span>
              <span>{c.score}%</span>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
