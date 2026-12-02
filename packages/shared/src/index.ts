import { z } from "zod";

export const healthSchema = z.object({
  status: z.enum(["ok", "degraded"]),
  service: z.enum(["web", "api", "ai"]),
  dependencies: z.record(z.string(), z.enum(["up", "down"])),
});

export type Health = z.infer<typeof healthSchema>;
