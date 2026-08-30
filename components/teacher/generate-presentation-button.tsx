"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { generatePresentationAction } from "@/app/(teacher)/teacher/presentations/actions";

interface GeneratePresentationButtonProps {
  topicId: string;
}

export default function GeneratePresentationButton({
  topicId,
}: GeneratePresentationButtonProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleGenerate() {
    startTransition(async () => {
      const result = await generatePresentationAction(topicId);
      if (result.error) {
        alert(result.error);
        return;
      }

      router.refresh();
    });
  }

  return (
    <button
      type="button"
      onClick={handleGenerate}
      disabled={isPending}
      className="inline-flex items-center justify-center rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity disabled:opacity-50"
    >
      {isPending ? "Starting…" : "Generate presentation"}
    </button>
  );
}
