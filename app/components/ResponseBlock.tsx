"use client";

import React from "react";
import type { MockResult } from "@/hooks/useMockData";

interface ResponseBlockProps {
  result?: MockResult;
  isPending: boolean;
}

const ResponseBlock = ({ result, isPending }: ResponseBlockProps) => {
  const [copied, setCopied] = React.useState(false);
  const text = result ? JSON.stringify(result.data, null, 2) : "";

  const copy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable (permissions); leave the text selectable.
    }
  };

  return (
    <section className="flex min-h-0 flex-col border border-neutral-900 bg-white">
      <header className="flex items-center justify-between border-b border-neutral-900 px-4 py-3">
        <h2 className="text-xs font-bold uppercase tracking-widest">Output</h2>
        <button
          type="button"
          onClick={copy}
          disabled={!text}
          className="border border-neutral-900 bg-white px-3 py-1 text-xs font-medium hover:bg-neutral-900 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-neutral-900"
        >
          {copied ? "Copied" : "Copy JSON"}
        </button>
      </header>

      <div className="min-h-[24rem] flex-1 lg:min-h-0">
        {text ? (
          <pre className="max-h-[38rem] overflow-auto whitespace-pre p-4 text-xs leading-relaxed lg:max-h-none lg:h-full">
            {text}
          </pre>
        ) : (
          <div className="flex h-full min-h-[24rem] items-center justify-center p-8">
            <p className="max-w-[16rem] text-center text-xs leading-relaxed text-neutral-500">
              {isPending
                ? "Generating…"
                : "Nothing here yet. Write an interface and press Generate."}
            </p>
          </div>
        )}
      </div>

      {result && (
        <footer className="border-t border-neutral-900 px-4 py-2 text-[11px] text-neutral-500">
          root: {result.rootName ?? "—"} · language: {result.language ?? "—"} ·
          seed: {result.seed ?? "—"}
        </footer>
      )}
    </section>
  );
};

export default ResponseBlock;
