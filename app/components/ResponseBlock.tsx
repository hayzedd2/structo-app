"use client";

import React from "react";
import type { MockResult } from "@/hooks/useMockData";

interface ResponseBlockProps {
  result?: MockResult;
  isPending: boolean;
}

const ExpandIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="square"
    strokeLinejoin="miter"
    className="shrink-0"
    aria-hidden="true"
  >
    <path d="M15 3h6v6" />
    <path d="M9 21H3v-6" />
    <path d="M21 3l-7 7" />
    <path d="M3 21l7-7" />
  </svg>
);

const CollapseIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="square"
    strokeLinejoin="miter"
    className="shrink-0"
    aria-hidden="true"
  >
    <path d="M8 3v5a2 2 0 0 1-2 2H1" />
    <path d="M21 8h-5a2 2 0 0 1-2-2V1" />
    <path d="M3 16h5a2 2 0 0 1 2 2v5" />
    <path d="M16 21v-5a2 2 0 0 1 2-2h5" />
  </svg>
);

const ResponseBlock = ({ result, isPending }: ResponseBlockProps) => {
  const [copied, setCopied] = React.useState(false);
  const [expanded, setExpanded] = React.useState(false);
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

  // Close on Escape when expanded.
  React.useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(false);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [expanded]);

  const body = (
    <>
      <div className="min-h-[16rem] flex-1 sm:min-h-[20rem] lg:min-h-0">
        {text ? (
          <pre className="max-h-[60vh] overflow-auto whitespace-pre p-4 font-mono text-[12px] leading-relaxed sm:max-h-[70vh] lg:h-full lg:max-h-none">
            {text}
          </pre>
        ) : (
          <div className="flex h-full min-h-[16rem] items-center justify-center p-6 sm:min-h-[20rem] sm:p-8">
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
    </>
  );

  const header = (inOverlay: boolean) => (
    <header className="flex items-center justify-between border-b border-neutral-900 px-4 py-3">
      <h2 className="text-xs font-bold uppercase tracking-widest">Output</h2>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={copy}
          disabled={!text}
          className="border border-neutral-900 bg-white px-3 py-1 text-xs font-medium hover:bg-neutral-900 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-neutral-900"
        >
          {copied ? "Copied" : "Copy JSON"}
        </button>
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          aria-label={expanded ? "Collapse output" : "Expand output"}
          title={expanded ? "Collapse" : "Expand"}
          className="flex h-8 w-8 shrink-0 items-center justify-center border border-neutral-900 bg-white hover:bg-neutral-900 hover:text-white"
        >
          {inOverlay ? <CollapseIcon /> : <ExpandIcon />}
        </button>
      </div>
    </header>
  );

  if (!expanded) {
    return (
      <section className="flex min-h-0 flex-col border border-neutral-900 bg-white lg:min-h-[30rem]">
        {header(false)}
        {body}
      </section>
    );
  }

  return (
    <>
      {/* Inline placeholder keeps layout stable while overlay is open */}
      <section className="flex min-h-0 flex-col border border-neutral-900 bg-white lg:min-h-[30rem]" aria-hidden="true">
        {header(false)}
        {body}
      </section>

      {/* Fullscreen (modal) expanded view */}
      <div
        className="fixed inset-0 z-50 flex flex-col bg-black/60 p-4 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-label="Expanded output"
        onClick={() => setExpanded(false)}
      >
        <div
          className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col border border-neutral-900 bg-white"
          onClick={(e) => e.stopPropagation()}
        >
          {header(true)}
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-auto">
              {text ? (
                <pre className="h-full overflow-auto whitespace-pre p-4 font-mono text-[12px] leading-relaxed sm:p-6 sm:text-[13px]">
                  {text}
                </pre>
              ) : (
                <div className="flex h-full items-center justify-center p-8">
                  <p className="text-xs text-neutral-500">
                    {isPending ? "Generating…" : "Nothing here yet."}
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
          </div>
        </div>
      </div>
    </>
  );
};

export default ResponseBlock;
