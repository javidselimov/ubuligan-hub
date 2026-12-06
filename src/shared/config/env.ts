import { z } from "zod";

// Browser-safe only: everything VITE_* ships to the client. A static SPA has no secrets.
const EnvSchema = z.object({
  /** owner/repo that hosts registry/, public/skills.json and receives "add skill" issues */
  HUB_REPO: z
    .string()
    .regex(/^[\w.-]+\/[\w.-]+$/, "Expected owner/repo")
    .default("javidselimov/ubuligan-hub"),
});

export const env = EnvSchema.parse({ HUB_REPO: import.meta.env.VITE_HUB_REPO || undefined });
