import { z } from "zod";

export const PresentationStatusSchema = z.enum([
  "generating",
  "ready",
  "failed",
]);

export type PresentationStatus = z.infer<typeof PresentationStatusSchema>;

export const GeneratePresentationSchema = z.object({
  topicId: z.string().uuid("Invalid topic ID."),
});

export type GeneratePresentationInput = z.infer<
  typeof GeneratePresentationSchema
>;
