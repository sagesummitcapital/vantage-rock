"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { EASE_OUT } from "@/lib/motion";
import { AGENTS, TEAMS } from "@/lib/agents";

/**
 * The problem, shown rather than charted. First: how most finance teams use AI
 * today — a chat window with no context and no controls, answering confidently.
 * Then: what it takes — a company brain, defined agents, and a person at the gate.
 * Plays while on screen; either view can be picked by hand.
 */

type Exchange = { prompt: string; answer: string; flags: string[] };

const EXCHANGES: Exchange[] = [
  {
    prompt: "Why did our margin drop last month?",
    answer:
      "Margins usually fall for a few reasons: rising input costs, pricing pressure, or a shift in product mix. Consider reviewing your cost of goods sold and pricing strategy.",
    flags: ["No access to the ledger", "Generic answer"],
  },
  {
    prompt: "Here's the export. Build the board deck.",
    answer:
      "Done. Revenue for the quarter was $4.2M, up 12% on last quarter, with gross margin at 61%. I've drafted 12 slides.",
    flags: ["Export is 6 weeks old", "Numbers can't be traced", "Nobody reviewed it"],
  },
  {
    prompt: "How much runway do we have?",
    answer: "With $1.8M in cash and $150K monthly burn, you have 12 months of runway.",
    flags: ["Ignores payables timing", "Wrong burn definition"],
  },
];

const BRAIN = [
  "Chart of accounts",
  "KPI definitions",
  "Close calendar",
  "Policies and thresholds",
  "Past board packs",
  "System access",
];

type View = "chat" | "system";

function Flag({ text, delay }: { text: string; delay: number }) {
  return (
    <motion.span
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: EASE_OUT }}
      className="inline-flex items-center gap-1.5 rounded-full border border-accent-warn/30 bg-accent-warn/[0.06] px-2.5 py-1 text-[12px] font-medium text-[#A3362F]"
    >
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
        <path d="M6 1.5l4.8 8.5H1.2L6 1.5z" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" />
        <path d="M6 5v2.2" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
        <circle cx="6" cy="8.6" r="0.6" fill="currentColor" />
      </svg>
      {text}
    </motion.span>
  );
}

function Chat({ run, reduce }: { run: boolean; reduce: boolean | null }) {
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState(0);
  const [phase, setPhase] = useState<"typing" | "thinking" | "answer">(reduce ? "answer" : "typing");
  const ex = EXCHANGES[i % EXCHANGES.length];

  useEffect(() => {
    if (reduce) {
      setTyped(ex.prompt.length);
      setPhase("answer");
      return;
    }
    if (!run) return;
    let t: number;
    if (phase === "typing") {
      if (typed < ex.prompt.length) {
        t = window.setTimeout(() => setTyped((n) => n + 1), 34 + Math.random() * 30);
      } else {
        t = window.setTimeout(() => setPhase("thinking"), 380);
      }
    } else if (phase === "thinking") {
      t = window.setTimeout(() => setPhase("answer"), 900);
    } else {
      t = window.setTimeout(() => {
        setI((n) => n + 1);
        setTyped(0);
        setPhase("typing");
      }, 3600 + ex.flags.length * 300);
    }
    return () => window.clearTimeout(t);
  }, [run, reduce, phase, typed, ex]);

  const sent = phase !== "typing";
  const prev = i > 0 ? EXCHANGES[(i - 1) % EXCHANGES.length] : null;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-line px-5 py-2.5 text-[11.5px] text-ink-dim md:px-6">
        <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-line-strong" aria-hidden />
        <span className="truncate">General-purpose assistant · no ledger connected · no review</span>
      </div>
      <div className="flex-1 space-y-4 overflow-hidden p-5 md:p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
            className="space-y-4"
          >
            {phase === "typing" && prev && (
              <div className="space-y-4 opacity-35" aria-hidden>
                <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-navy px-4 py-2.5 text-[14px] leading-[1.5] text-ink-invert">
                  {prev.prompt}
                </div>
                <div className="max-w-[92%] rounded-2xl rounded-bl-md border border-line bg-bg-sunken px-4 py-3 text-[14px] leading-[1.55] text-ink">
                  {prev.answer}
                </div>
              </div>
            )}
            {sent && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: EASE_OUT }}
                className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-navy px-4 py-2.5 text-[14px] leading-[1.5] text-ink-invert"
              >
                {ex.prompt}
              </motion.div>
            )}

            {phase === "thinking" && (
              <div className="flex gap-1.5 px-1 py-2" aria-hidden>
                {[0, 1, 2].map((d) => (
                  <motion.span
                    key={d}
                    className="h-1.5 w-1.5 rounded-full bg-ink-dim"
                    animate={{ opacity: [0.25, 1, 0.25] }}
                    transition={{ duration: 1, repeat: Infinity, delay: d * 0.15 }}
                  />
                ))}
              </div>
            )}

            {phase === "answer" && (
              <div className="max-w-[92%]">
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: EASE_OUT }}
                  className="rounded-2xl rounded-bl-md border border-line bg-bg-sunken px-4 py-3 text-[14px] leading-[1.55] text-ink"
                >
                  {ex.answer}
                </motion.div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {ex.flags.map((f, k) => (
                    <Flag key={f} text={f} delay={reduce ? 0 : 0.5 + k * 0.35} />
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* The prompt box */}
      <div className="border-t border-line p-4">
        <div className="flex items-center gap-3 rounded-lg border border-line-strong bg-bg-raised px-4 py-3">
          <span className="min-h-[21px] flex-1 truncate text-[14px] text-ink">
            {phase === "typing" ? (
              <>
                {ex.prompt.slice(0, typed)}
                <span className="ml-px inline-block h-[15px] w-px translate-y-[2px] animate-pulse bg-ink" aria-hidden />
              </>
            ) : (
              <span className="text-ink-dim">Ask anything…</span>
            )}
          </span>
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors duration-300 ${
              phase === "typing" && typed > 0 ? "bg-navy text-white" : "bg-bg-sunken text-ink-dim"
            }`}
            aria-hidden
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M6 10V2M2.5 5.5L6 2l3.5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
      </div>
    </div>
  );
}

function Drop({ delay, className = "h-6" }: { delay: number; className?: string }) {
  return (
    <motion.span
      className={`mx-auto block w-px origin-top bg-line-strong ${className}`}
      initial={{ scaleY: 0 }}
      animate={{ scaleY: 1 }}
      transition={{ duration: 0.45, delay, ease: EASE_OUT }}
      aria-hidden
    />
  );
}

function System() {
  const counts = TEAMS.map((t) => ({
    ...t,
    n: AGENTS.filter((a) => a.team === t.id).length,
  }));
  const short: Record<string, string> = {
    fpa: "FP&A",
    close: "Close",
    cash: "Cash",
    reporting: "Reporting",
  };

  return (
    <div className="p-5 md:p-6">
      {/* The company brain */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE_OUT }}
        className="rounded-lg border border-teal/35 bg-teal/[0.04] p-4"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="text-[14px] font-medium text-ink">Company brain</span>
          <span className="text-[11.5px] text-ink-dim">shared context, versioned</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {BRAIN.map((b, k) => (
            <motion.span
              key={b}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.25 + k * 0.06 }}
              className="rounded-full border border-teal/25 bg-bg-raised px-2.5 py-1 text-[11.5px] text-teal-deep"
            >
              {b}
            </motion.span>
          ))}
        </div>
      </motion.div>

      <Drop delay={0.6} />

      {/* Orchestrator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.75 }}
        className="flex items-center justify-between gap-3 rounded-lg border border-line-strong bg-bg-raised px-4 py-2.5"
      >
        <span className="text-[13.5px] font-medium text-ink">Orchestrator</span>
        <span className="text-[11.5px] text-ink-dim">runs agents in order, stops on exceptions</span>
      </motion.div>

      {/* Fan-out to the teams */}
      <div className="relative h-6" aria-hidden>
        <motion.span
          className="absolute left-[12.5%] right-[12.5%] top-1/2 block h-px origin-center bg-line-strong"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.5, delay: 0.95, ease: EASE_OUT }}
        />
        <motion.span
          className="absolute left-1/2 top-0 block h-1/2 w-px bg-line-strong"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
        />
        {[12.5, 37.5, 62.5, 87.5].map((x) => (
          <motion.span
            key={x}
            className="absolute bottom-0 top-1/2 block w-px bg-line-strong"
            style={{ left: `${x}%` }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
          />
        ))}
      </div>

      {/* Agent teams */}
      <div className="grid grid-cols-4 gap-2">
        {counts.map((t, k) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 1.25 + k * 0.08, ease: EASE_OUT }}
            className="rounded-lg border border-line bg-bg-raised px-2 py-3 text-center"
          >
            <span className="live-dot mx-auto mb-2 block !h-1.5 !w-1.5" aria-hidden />
            <div className="text-[12.5px] font-medium leading-tight text-ink">{short[t.id]}</div>
            <div className="tabular mt-0.5 text-[11px] text-ink-dim">{t.n} agents</div>
          </motion.div>
        ))}
      </div>

      <Drop delay={1.6} />

      {/* The gate */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 1.75 }}
        className="flex items-center justify-between gap-3 rounded-lg border border-brass/50 bg-[#FBF7EF] px-4 py-2.5"
      >
        <span className="flex items-center gap-2 text-[13.5px] font-medium text-ink">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
            <rect x="3" y="7" width="10" height="7" rx="1.5" stroke="#A8895A" strokeWidth="1.3" />
            <path d="M5.5 7V5a2.5 2.5 0 015 0v2" stroke="#A8895A" strokeWidth="1.3" />
          </svg>
          Review gate
        </span>
        <span className="text-[11.5px] font-medium text-[#7A6137]">a person signs</span>
      </motion.div>

      <Drop delay={1.9} className="h-5" />

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 2.05 }}
        className="text-center font-display text-[17px] italic text-ink"
      >
        Decisions leadership can act on.
      </motion.p>
    </div>
  );
}

export default function ProblemVisual() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { margin: "0px 0px -15% 0px" });
  const reduce = useReducedMotion();
  const [view, setView] = useState<View>("chat");
  const [manual, setManual] = useState(false);

  // Let the chat play through, then show the alternative, then come back.
  useEffect(() => {
    if (reduce || manual || !inView) return;
    const t = window.setTimeout(
      () => setView((v) => (v === "chat" ? "system" : "chat")),
      view === "chat" ? 23000 : 9000,
    );
    return () => window.clearTimeout(t);
  }, [view, manual, inView, reduce]);

  function pick(v: View) {
    setManual(true);
    setView(v);
  }

  const views: { id: View; label: string }[] = [
    { id: "chat", label: "How most teams use AI" },
    { id: "system", label: "How it has to be built" },
  ];

  return (
    <figure
      ref={ref}
      className="overflow-hidden rounded-xl border border-line-strong bg-bg-raised shadow-[0_40px_80px_-45px_rgba(11,26,42,0.35)]"
    >
      <div className="flex items-center justify-between gap-3 border-b border-line bg-bg-sunken/70 px-3 py-2.5">
        <div className="relative flex rounded-md bg-bg-sunken p-0.5" role="tablist" aria-label="Two ways to use AI in finance">
          {views.map((v) => {
            const on = view === v.id;
            return (
              <button
                key={v.id}
                role="tab"
                aria-selected={on}
                onClick={() => pick(v.id)}
                className={`relative rounded-[5px] px-3 py-1.5 text-[12.5px] font-medium transition-colors duration-300 ${
                  on ? "text-ink" : "text-ink-dim hover:text-ink"
                }`}
              >
                {on && (
                  <motion.span
                    layoutId="problem-view"
                    className="absolute inset-0 rounded-[5px] border border-line bg-bg-raised shadow-[0_1px_2px_rgba(11,26,42,0.08)]"
                    transition={{ duration: 0.4, ease: EASE_OUT }}
                  />
                )}
                <span className="relative">{v.label}</span>
              </button>
            );
          })}
        </div>
        <span className="hidden text-[11.5px] text-ink-dim sm:inline">Illustrative</span>
      </div>

      <div className="relative min-h-[520px] sm:min-h-[440px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={view}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className={view === "chat" ? "absolute inset-0" : ""}
          >
            {view === "chat" ? <Chat run={inView} reduce={reduce} /> : <System />}
          </motion.div>
        </AnimatePresence>
      </div>

      <figcaption className="border-t border-line px-5 py-3.5 text-[12.5px] leading-[1.55] text-ink-muted md:px-6">
        {view === "chat"
          ? "A chat window with no context, no source data and no review answers anyway, and sounds sure of itself."
          : "Shared context, defined agents for each job, and a person at the gate. That is the structure most teams skip."}
      </figcaption>
    </figure>
  );
}
