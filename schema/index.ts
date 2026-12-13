import * as z from "zod";

const optionalSeed = z.preprocess(
  (value) => (typeof value === "number" && Number.isNaN(value) ? undefined : value),
  z
    .number()
    .int({ message: "Seed must be a whole number" })
    .min(0, { message: "Seed must be at least 0" })
    .max(4_294_967_295, { message: "Seed is too large" })
    .optional(),
);

const probability = (label: string) =>
  z
    .number()
    .min(0, { message: `${label} must be at least 0%` })
    .max(1, { message: `${label} must be at most 100%` });

export const structSchema = z.object({
  interface: z.string().min(1, {
    message: "More than one character is required",
  }),
  count: z
    .number()
    .int({ message: "Count must be a whole number" })
    .min(1, { message: "The count must be at least 1" })
    .max(100, { message: "The count must not exceed 100" }),
  language: z.string().min(1, {
    message: "Language is required",
  }),
  // Settings (all optional on the API; defaults applied server-side too).
  seed: optionalSeed,
  arrayLength: z
    .object({
      min: z
        .number()
        .int({ message: "Minimum array length must be a whole number" })
        .min(0, { message: "Array length must be at least 0" })
        .max(20, { message: "Array length must not exceed 20" }),
      max: z
        .number()
        .int({ message: "Maximum array length must be a whole number" })
        .min(0, { message: "Array length must be at least 0" })
        .max(20, { message: "Array length must not exceed 20" }),
    })
    .refine((value) => value.min <= value.max, {
      message: "Minimum array length must not exceed maximum",
      path: ["min"],
    }),
  nullProbability: probability("Null probability"),
  omitProbability: probability("Omit probability"),
});
