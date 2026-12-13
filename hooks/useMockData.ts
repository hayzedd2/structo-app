import { useMutation } from "@tanstack/react-query";
import { structSchema } from "@/schema";
import { z } from "zod";

type ErrorBody = {
  error?: string;
  message?: string;
  fields?: Array<{ name: string; reason: string }>;
};

export const useMockData = () => {
  return useMutation({
    mutationFn: async (values: z.infer<typeof structSchema>) => {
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
      return response.json();
    },
  });
};
