import { useMutation } from "@tanstack/react-query";
import { structSchema } from "@/schema";
import { z } from "zod";

type ErrorBody = {
  error?: string;
  message?: string;
  fields?: Array<{ name: string; reason: string }>;
};

export interface MockResult {
  data: unknown;
  seed: string | null;
  language: string | null;
  rootName: string | null;
}

export const useMockData = () => {
  return useMutation({
    mutationFn: async (
      values: z.infer<typeof structSchema>,
    ): Promise<MockResult> => {
      const response = await fetch("/api/send-mock", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        let body: ErrorBody = {};
        try {
          body = (await response.json()) as ErrorBody;
        } catch {
          // Non-JSON error bodies fall back to the generic message.
        }
        const detail = body.fields
          ?.map((field) => `${field.name}: ${field.reason}`)
          .join(", ");
        throw new Error(
          body.error ?? body.message ?? detail ?? "Something went wrong",
        );
      }

      return {
        data: await response.json(),
        seed: response.headers.get("x-structo-seed"),
        language: response.headers.get("x-structo-language"),
        rootName: response.headers.get("x-structo-root"),
      };
    },
  });
};
