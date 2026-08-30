"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { assignPresentationAction } from "@/app/(teacher)/teacher/assignments/actions";

interface AssignPresentationFormProps {
  presentationId: string;
  students: Array<{ id: string; full_name: string; email: string }>;
  assignedStudentIds: string[];
}

export default function AssignPresentationForm({
  presentationId,
  students,
  assignedStudentIds,
}: AssignPresentationFormProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const available = students.filter((s) => !assignedStudentIds.includes(s.id));

  function toggleStudent(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }

  function handleAssign() {
    setError(null);
    startTransition(async () => {
      const result = await assignPresentationAction(
        presentationId,
        selected,
        dueDate || undefined
      );
      if (result.error) {
        setError(result.error);
        return;
      }
      setSelected([]);
      router.refresh();
    });
  }

  if (students.length === 0) {
    return (
      <p className="text-sm text-[var(--text-muted)]">
        No student accounts yet. Register student accounts first.
      </p>
    );
  }

  return (
    <div className="rounded-lg border border-[var(--border)] bg-white p-6 space-y-4">
      <h2 className="text-sm font-semibold text-[var(--text-primary)]">
        Assign to students
      </h2>

      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      {available.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">
          All registered students have been assigned this presentation.
        </p>
      ) : (
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {available.map((student) => (
            <label
              key={student.id}
              className="flex items-center gap-3 text-sm cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selected.includes(student.id)}
                onChange={() => toggleStudent(student.id)}
                className="rounded border-[var(--border)]"
              />
              <span className="text-[var(--text-primary)]">
                {student.full_name}
              </span>
              <span className="text-[var(--text-muted)]">{student.email}</span>
            </label>
          ))}
        </div>
      )}

      <div className="space-y-1">
        <label
          htmlFor="due_date"
          className="block text-xs font-medium text-[var(--text-muted)]"
        >
          Due date (optional)
        </label>
        <input
          id="due_date"
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="rounded-md border border-[var(--border)] px-3 py-2 text-sm"
        />
      </div>

      <button
        type="button"
        onClick={handleAssign}
        disabled={isPending || selected.length === 0}
        className="inline-flex rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
      >
        {isPending ? "Assigning…" : `Assign to ${selected.length || ""} student${selected.length === 1 ? "" : "s"}`}
      </button>
    </div>
  );
}
