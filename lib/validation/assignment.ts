import { z } from "zod";

export const AssignmentStatusSchema = z.enum([
  "not_started",
  "in_progress",
  "completed",
]);

export type AssignmentStatus = z.infer<typeof AssignmentStatusSchema>;

export const AssignPresentationSchema = z.object({
  presentationId: z.string().uuid("Invalid presentation ID."),
  studentIds: z
    .array(z.string().uuid("Invalid student ID."))
    .min(1, "Select at least one student."),
  dueDate: z.string().optional(),
});

export type AssignPresentationInput = z.infer<typeof AssignPresentationSchema>;

export const SendChatMessageSchema = z.object({
  sessionId: z.string().uuid("Invalid session ID."),
  content: z
    .string()
    .min(1, "Message cannot be empty.")
    .max(4000, "Message is too long.")
    .trim(),
});

export type SendChatMessageInput = z.infer<typeof SendChatMessageSchema>;
