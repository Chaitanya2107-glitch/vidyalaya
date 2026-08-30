"use client";

import { useTransition } from "react";
import { deleteTopicAction } from "@/app/(teacher)/teacher/topics/actions";

interface DeleteTopicButtonProps {
  topicId: string;
  topicTitle: string;
}

export default function DeleteTopicButton({
  topicId,
  topicTitle,
}: DeleteTopicButtonProps) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    const confirmed = window.confirm(
      `Delete "${topicTitle}"? This cannot be undone.`
    );
    if (!confirmed) return;

    startTransition(async () => {
      const result = await deleteTopicAction(topicId);
      if (result.error) {
        alert(result.error);
      }
    });
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isPending}
      className="text-xs font-medium text-red-600 hover:text-red-700 disabled:opacity-50"
    >
      {isPending ? "Deleting…" : "Delete"}
    </button>
  );
}
