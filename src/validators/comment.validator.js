import { z } from "zod";

export const createCommentValidator = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Comment content is required")
    .max(1000, "Comment can not be more than 1000 characters long")
});

export const updateCommentValidator = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Comment content is required")
    .max(1000, "Comment can not be more than 1000 characters long")
});
