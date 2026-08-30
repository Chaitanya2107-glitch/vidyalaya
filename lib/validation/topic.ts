import { z } from "zod";

export const CreateTopicSchema = z.object({
  title: z
    .string()
    .min(2, "Title must be at least 2 characters")
    .max(200, "Title must be under 200 characters")
    .trim(),

  subject: z
    .string()
    .max(100, "Subject must be under 100 characters")
    .trim()
    .optional()
    .or(z.literal("")),

  content: z
    .string()
    .min(20, "Content must be at least 20 characters")
    .max(50000, "Content must be under 50,000 characters")
    .trim(),
});

export type CreateTopicInput = z.infer<typeof CreateTopicSchema>;
