"use client";

import { useMockData } from "@/hooks/useMockData";
import { structSchema } from "@/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";
import ResponseBlock from "./ResponseBlock";
import formatCode from "@/helpers/FormatCode";

type FormValues = z.infer<typeof structSchema>;

const LANGUAGES = [
  { code: "typescript", name: "TypeScript" },
  { code: "golang", name: "Go" },
] as const;

const SETTINGS_KEY = "structo-settings-v1";

type Settings = Pick<
  FormValues,
  | "count"
  | "language"
  | "seed"
  | "arrayLength"
  | "nullProbability"
  | "omitProbability"
>;

const DEFAULTS: Settings = {
  count: 3,
  language: "typescript",
  seed: undefined,
  arrayLength: { min: 2, max: 4 },
  nullProbability: 0.2,
  omitProbability: 0.2,
};

const EXAMPLES: Record<string, string> = {
  typescript: `interface User {
  id: string;
  firstName: string;
  email: string;
  age: number;
  isActive: boolean;
  role: "admin" | "user";
  tags: string[];
  address: {
    street: string;
    city: string;
    country: string;
    zip: string;
  };
  createdAt: Date;
  nickname: string | null;
  phone?: string;
}`,
  golang: `type User struct {
  ID        string    \`json:"id"\`
  FirstName string    \`json:"firstName"\`
  Email     string    \`json:"email"\`
  Age       int       \`json:"age"\`
  Active    bool      \`json:"active"\`
  Tags      []string  \`json:"tags"\`
  Address   Address   \`json:"address"\`
  CreatedAt time.Time \`json:"createdAt"\`
  Nickname  *string   \`json:"nickname,omitempty"\`
}

type Address struct {
  Street string \`json:"street"\`
  City   string \`json:"city"\`
  Zip    string \`json:"zip"\`
}`,
};

function randomSeed(): number {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0]!;
}

const inputClass =
  "w-full border border-neutral-300 bg-white px-2 py-2 text-sm outline-none placeholder:text-neutral-400 focus:border-neutral-900";
const labelClass = "block text-[11px] font-bold uppercase tracking-widest text-neutral-500";
const errorClass = "mt-1 text-xs text-red-700";

const InterfaceForm = () => {
  const { handleSubmit, formState, register, setValue, watch, reset } =
    useForm<FormValues>({
      resolver: zodResolver(structSchema),
      defaultValues: { interface: "", ...DEFAULTS },
    });
  const { mutate, data, isPending, error } = useMockData();

  const language = watch("language");
  const nullProbability = watch("nullProbability") ?? 0;
  const omitProbability = watch("omitProbability") ?? 0;
  const errors = formState.errors;

  // Restore saved settings (source text is never persisted).
  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Partial<Settings>;
      reset((prev) => ({ ...prev, ...saved, interface: prev.interface }));
    } catch {
      // Corrupt/unavailable storage: keep defaults.
    }
  }, [reset]);

  const onSubmit = async (values: FormValues) => {
    const settings: Settings = {
      count: values.count,
      language: values.language,
      seed: values.seed,
      arrayLength: values.arrayLength,
      nullProbability: values.nullProbability,
      omitProbability: values.omitProbability,
    };
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Storage unavailable; generation still proceeds.
    }

    try {
      // Prettier only understands TypeScript here; Go source must reach the
      // parser byte-for-byte or struct tags and exported names change.
      const source =
        values.language === "golang"
          ? values.interface
          : await formatCode(values.interface, "typescript");
      mutate({ ...values, interface: source });
    } catch (err) {
      console.log(err);
    }
  };

  const insertExample = () => {
    setValue("interface", EXAMPLES[language] ?? EXAMPLES.typescript, {
      shouldDirty: true,
    });
  };

  return (
    <div className="mx-auto min-h-screen max-w-6xl px-4">
      <header className="flex items-end justify-between border-b-2 border-neutral-900 py-5">
        <div>
          <h1 className="text-xl font-bold uppercase tracking-widest">Structo</h1>
          <p className="mt-1 text-xs text-neutral-500">
            Mock data from a TypeScript interface or a Go struct.
          </p>
        </div>
        <p className="hidden text-[11px] uppercase tracking-widest text-neutral-400 sm:block">
          JSON generator
        </p>
      </header>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid items-start gap-4 py-6 lg:grid-cols-2"
      >
        {/* Input panel */}
        <section className="border border-neutral-900 bg-white">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-900 px-4 py-3">
            <h2 className="text-xs font-bold uppercase tracking-widest">Input</h2>
            <div className="flex items-center gap-2">
              <div className="flex border border-neutral-900" role="tablist" aria-label="Language">
                {LANGUAGES.map((lang) => {
                  const active = language === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() =>
                        setValue("language", lang.code, { shouldDirty: true })
                      }
                      className={`px-3 py-1 text-xs font-medium ${
                        active
                          ? "bg-neutral-900 text-white"
                          : "bg-white text-neutral-900 hover:bg-neutral-100"
                      }`}
                    >
                      {lang.name}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={insertExample}
                className="border border-neutral-300 px-3 py-1 text-xs font-medium hover:border-neutral-900"
              >
                Example
              </button>
            </div>
          </header>

          <div className="space-y-4 p-4">
            <div>
              <textarea
                {...register("interface")}
                placeholder={
                  language === "golang"
                    ? "type User struct { ... }"
                    : "interface User { ... }"
                }
                spellCheck={false}
                aria-label="Interface or struct source"
                className="h-64 w-full resize-y border border-neutral-300 bg-white p-3 font-mono text-sm leading-relaxed outline-none placeholder:text-neutral-400 focus:border-neutral-900"
              />
              {errors.interface?.message && (
                <p className={errorClass}>{errors.interface.message}</p>
              )}
              {errors.language?.message && (
                <p className={errorClass}>{errors.language.message}</p>
              )}
            </div>

            {/* Settings */}
            <fieldset className="border-t border-neutral-200 pt-4">
              <legend className="pr-2 text-[11px] font-bold uppercase tracking-widest text-neutral-500">
                Settings
              </legend>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="count" className={labelClass}>
                    Count
                  </label>
                  <input
                    id="count"
                    type="number"
                    min={1}
                    max={100}
                    {...register("count", { valueAsNumber: true })}
                    className={`mt-1 ${inputClass}`}
                  />
                  {errors.count?.message && (
                    <p className={errorClass}>{errors.count.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="seed" className={labelClass}>
                    Seed
                  </label>
                  <div className="mt-1 flex">
                    <input
                      id="seed"
                      type="number"
                      min={0}
                      placeholder="Random"
                      {...register("seed", { valueAsNumber: true })}
                      className={`${inputClass} border-r-0`}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setValue("seed", randomSeed(), { shouldDirty: true })
                      }
                      className="shrink-0 border border-neutral-300 px-3 text-xs font-medium hover:border-neutral-900 hover:bg-neutral-900 hover:text-white"
                    >
                      Random
                    </button>
                  </div>
                  {errors.seed?.message && (
                    <p className={errorClass}>{String(errors.seed.message)}</p>
                  )}
                </div>

                <div>
                  <span className={labelClass}>Array length</span>
                  <div className="mt-1 grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min={0}
                      max={20}
                      aria-label="Minimum array length"
                      {...register("arrayLength.min", { valueAsNumber: true })}
                      className={inputClass}
                    />
                    <input
                      type="number"
                      min={0}
                      max={20}
                      aria-label="Maximum array length"
                      {...register("arrayLength.max", { valueAsNumber: true })}
                      className={inputClass}
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-neutral-400">min — max items</p>
                  {errors.arrayLength?.message && (
                    <p className={errorClass}>{errors.arrayLength.message}</p>
                  )}
                  {errors.arrayLength?.min?.message && (
                    <p className={errorClass}>{errors.arrayLength.min.message}</p>
                  )}
                  {errors.arrayLength?.max?.message && (
                    <p className={errorClass}>{errors.arrayLength.max.message}</p>
                  )}
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex items-baseline justify-between">
                      <label htmlFor="nullProbability" className={labelClass}>
                        Null chance
                      </label>
                      <span className="text-xs tabular-nums text-neutral-500">
                        {Math.round(nullProbability * 100)}%
                      </span>
                    </div>
                    <input
                      id="nullProbability"
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      {...register("nullProbability", { valueAsNumber: true })}
                      className="mt-2 w-full"
                    />
                    <p className="mt-1 text-[11px] text-neutral-400">
                      Nullable fields (T | null)
                    </p>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between">
                      <label htmlFor="omitProbability" className={labelClass}>
                        Omit chance
                      </label>
                      <span className="text-xs tabular-nums text-neutral-500">
                        {Math.round(omitProbability * 100)}%
                      </span>
                    </div>
                    <input
                      id="omitProbability"
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      {...register("omitProbability", { valueAsNumber: true })}
                      className="mt-2 w-full"
                    />
                    <p className="mt-1 text-[11px] text-neutral-400">
                      Optional fields (age?)
                    </p>
                  </div>
                </div>
              </div>
            </fieldset>

            {error && (
              <p className="border border-red-700 px-3 py-2 text-xs text-red-700">
                {error.message}
              </p>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="w-full bg-neutral-900 py-3 text-sm font-bold uppercase tracking-widest text-white hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? "Generating…" : "Generate data"}
            </button>
          </div>
        </section>

        {/* Output panel (inside the form grid so both columns align) */}
        <ResponseBlock result={data} isPending={isPending} />
      </form>

      <footer className="border-t border-neutral-300 py-4 text-[11px] text-neutral-400">
        Same seed + same settings = identical output.
      </footer>
    </div>
  );
};

export default InterfaceForm;
