import { createAdminClient } from "@/lib/supabase/admin";
import {
  assessUnderstanding,
  TutorApiError,
  type MasteryAssessment,
} from "@/lib/ai/tutor";
import type { TutorMessage } from "@/lib/ai/tutor";

export async function saveMasteryFromAssessment(
  studentId: string,
  topicId: string,
  assignmentId: string,
  assessment: MasteryAssessment
) {
  const supabase = createAdminClient();

  for (const concept of assessment.concepts) {
    await supabase.from("concept_mastery").upsert(
      {
        student_id: studentId,
        topic_id: topicId,
        concept_name: concept.name,
        score: concept.score,
      } as never,
      { onConflict: "student_id,topic_id,concept_name" }
    );
  }

  await supabase.from("student_progress").upsert(
    {
      student_id: studentId,
      assignment_id: assignmentId,
      mastery_pct: assessment.mastery_pct,
      strengths: assessment.strengths,
      weaknesses: assessment.weaknesses,
      recommendations: assessment.recommendations,
    } as never,
    { onConflict: "assignment_id" }
  );

  const status =
    assessment.mastery_pct >= 70 ? "completed" : "in_progress";

  await supabase
    .from("assignments")
    .update({ status } as never)
    .eq("id", assignmentId);
}

export async function assessAndSaveProgress(
  studentId: string,
  topicId: string,
  topicTitle: string,
  topicContent: string,
  assignmentId: string,
  conversation: TutorMessage[]
): Promise<{ saved: boolean; error?: string }> {
  if (conversation.length < 2) {
    return { saved: false, error: "Not enough conversation to assess." };
  }

  try {
    const assessment = await assessUnderstanding(
      topicTitle,
      topicContent,
      conversation
    );
    await saveMasteryFromAssessment(
      studentId,
      topicId,
      assignmentId,
      assessment
    );
    return { saved: true };
  } catch (error) {
    const message =
      error instanceof TutorApiError
        ? error.message
        : "Could not assess understanding.";
    return { saved: false, error: message };
  }
}
