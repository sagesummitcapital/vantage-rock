"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import Reveal from "../Reveal";
import { EASE_OUT } from "@/lib/motion";
import SectionHead from "../SectionHead";

const stages = [
  {
    k: "Sources",
    items: ["General ledger", "AR / AP sub-ledgers", "Bank feeds", "Payroll", "CRM and billing"],
  },
  {
    k: "Agents",
    items: [
      "Pull and reconcile",
      "Draft accruals and entries",
      "Track receivables",
      "Write the variance narrative",
    ],
  },
];

const outputs = [
  "Board and investor reporting",
  "Cash calls and covenant headroom",
  "Pricing and margin decisions",
  "Hiring and capacity planning",
];

const controls = [
  {
    t: "Every figure traces to a source record.",
    d: "If a number can't be tied back, it isn't produced — not flagged, not produced. A plausible wrong number is more dangerous than one that fails loudly.",
  },
  {
    t: "Nothing posts to the ledger unreviewed.",
    d: "Agents propose journal entries with the calculation and support attached. A person posts them. Every time, including the routine ones.",
  },
  {
    t: "A person signs anything that leaves the building.",
    d: "Board commentary, lender packages, investor reporting. The system drafts. I own it. That is the design, not a transitional arrangement.",
  },
];

function Chevron({ on, delay }: { on: boolean; delay: number }) {
  return (
    <motion.div
      className="flex items-center justify-center py-2 lg:py-0"
      aria-hidden
      initial={{ opacity: 0, x: -6 }}
      animate={on ? { opacity: 1, x: 0 } : undefined}
      transition={{ duration: 0.6, delay, ease: EASE_OUT }}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        className="rotate-90 text-teal/60 lg:rotate-0"
      >
        <path
          d="M7 4l6 6-6 6"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </motion.div>
  );
}

function Step({
  on,
  delay,
  children,
  className = "",
}: {
  on: boolean;
  delay: number;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      animate={on ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.8, delay, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}

function Panel({ k, items }: { k: string; items: string[] }) {
  return (
    <div className="h-full rounded-xl border border-line bg-bg-raised p-6">
      <div className="mono-label mb-4">{k}</div>
      <ul className="space-y-2">
        {items.map((i) => (
          <li key={i} className="text-[13.5px] leading-[1.5] text-ink-muted">
            {i}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function HowItWorks() {
  const flowRef = useRef<HTMLDivElement>(null);
  const seen = useInView(flowRef, { once: true, margin: "0px 0px -15% 0px" });
  const live = useInView(flowRef, { margin: "0px 0px -10% 0px" });

  return (
    <section id="how" className="border-b border-line bg-bg-sunken">
      <div className="mx-auto max-w-[1280px] px-6 py-24 md:px-10 md:py-28">
        <SectionHead
          number="03"
          label="How we do it"
          heading="We come in as the fractional CFO."
          dim="Then we find where AI belongs."
        />

        <Reveal>
          <p className="-mt-6 mb-14 max-w-[620px] text-[16.5px] leading-[1.65] text-ink-muted">
            We identify where AI should be implemented so the company can report and
            scale without adding headcount. Agents draft. A person reviews, posts, and
            owns the number.
          </p>
        </Reveal>

        {/* The flow. A short teal segment runs the length of it while it is on screen. */}
        <div ref={flowRef}>
          <div
            className="flow-track mb-6 hidden lg:block"
            style={{ ["--flow-state" as string]: live ? "running" : "paused" }}
            aria-hidden
          />
          <div className="grid items-stretch gap-2 lg:grid-cols-[1fr_auto_1fr_auto_1.15fr_auto_1fr]">
            <Step on={seen} delay={0}>
              <Panel k={stages[0].k} items={stages[0].items} />
            </Step>
            <Chevron on={seen} delay={0.2} />
            <Step on={seen} delay={0.25}>
              <Panel k={stages[1].k} items={stages[1].items} />
            </Step>
            <Chevron on={seen} delay={0.45} />

            {/* The operator — the hinge. Raised, ruled in verdigris. */}
            <Step on={seen} delay={0.5}>
              <div className="relative h-full overflow-hidden rounded-xl border border-teal/35 bg-bg-raised p-6 shadow-[0_28px_60px_-30px_rgba(10,95,90,0.45)]">
                <div className="absolute inset-x-0 top-0 h-[3px] bg-teal" aria-hidden />
                <div
                  className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full blur-3xl"
                  style={{ background: "rgba(15,127,120,0.10)" }}
                  aria-hidden
                />
                <div className="relative">
                  <div className="mono-label mb-4 !text-teal">The operator</div>
                  <p className="font-display text-[20px] leading-[1.25] tracking-tighter2 text-ink">
                    Reviews, decides, and owns the number.
                  </p>
                  <ul className="mt-5 space-y-2">
                    {[
                      "Reviews what the agents produced",
                      "Applies business context",
                      "Signs what goes out",
                      "Answers for it in the room",
                    ].map((i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-[13.5px] leading-[1.5] text-ink-muted"
                      >
                        <span
                          className="mt-[7px] h-[5px] w-[5px] flex-shrink-0 rounded-full bg-teal"
                          aria-hidden
                        />
                        {i}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Step>

            <Chevron on={seen} delay={0.7} />
            <Step on={seen} delay={0.75}>
              <Panel k="Decisions" items={outputs} />
            </Step>
          </div>
        </div>

        {/* The controls that make it defensible */}
        <div className="mt-16">
          <Reveal>
            <h3 className="font-display text-[24px] tracking-tighter2 text-ink md:text-[27px]">
              The three rules that don&apos;t move
            </h3>
            <p className="mt-3 max-w-[600px] text-[15.5px] leading-[1.6] text-ink-muted">
              These three do not move.
            </p>
          </Reveal>

          <div className="mt-9 grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-3">
            {controls.map((c, i) => (
              <div key={c.t} className="bg-bg-raised">
              <Reveal delay={i * 0.07} className="h-full p-7">
                <div>
                  <div className="tabular font-mono text-[12px] text-teal">
                    0{i + 1}
                  </div>
                  <p className="mt-4 text-[15.5px] font-medium leading-[1.45] text-ink">
                    {c.t}
                  </p>
                  <p className="mt-3 text-[14.5px] leading-[1.6] text-ink-muted">{c.d}</p>
                </div>
              </Reveal>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
