import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const turnSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(6000),
  images: z
    .array(
      z
        .string()
        .max(7_000_000)
        .regex(/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/)
        .refine((v) => {
          const b = v.split(",")[1] ?? "";
          return (
            (b.length * 3) / 4 - (b.endsWith("==") ? 2 : b.endsWith("=") ? 1 : 0) <= 5 * 1024 * 1024
          );
        }, "Image exceeds 5 MB"),
    )
    .max(10)
    .optional(),
});

const inputSchema = z.object({
  doctorId: z.literal("ai"),
  messages: z.array(turnSchema).min(1).max(80),
});

export const chatWithDoctor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => inputSchema.parse(input))
  .handler(async ({ data }) => {
    const { runDoctorChat } = await import("./doctor-ai.server");
    try {
      const reply = await runDoctorChat(data.doctorId, data.messages);
      return { ok: true as const, reply };
    } catch (error) {
      console.error("chatWithDoctor failed:", error);
      return {
        ok: false as const,
        error: error instanceof Error ? error.message : "AI request failed",
      };
    }
  });

export const generateHealthReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => inputSchema.parse(input))
  .handler(async ({ data }) => {
    const { runHealthReport } = await import("./doctor-ai.server");
    try {
      const report = await runHealthReport(data.doctorId, data.messages);
      return { ok: true as const, report };
    } catch (error) {
      console.error("generateHealthReport failed:", error);
      return {
        ok: false as const,
        error: error instanceof Error ? error.message : "Report generation failed",
      };
    }
  });
