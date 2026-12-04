"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import Reveal from "../Reveal";
import SectionHead from "../SectionHead";
import { EASE_OUT } from "@/lib/motion";
import { GITHUB_AGENTS_URL } from "@/lib/site";
import { AGENTS, PLATFORM, TEAMS, teamOf } from "@/lib/agents";

/**
 * The agents, shown working. Pick one and its run plays out step by step,
 * ending at the review gate where a person signs. While the section is on
 * screen the console moves to the next agent on its own; hovering or focusing
 * it pauses that. Every agent's question, description, steps and gate are in
 * the HTML, so the page reads fully without JavaScript and to an AI crawler.
 *
 * The figures are a sample run on illustrative data, and say so.
 */

const agents = AGENTS;

const STEP_MS = 780; // between steps
const HOLD_MS = 3400; // on the finished run, before the next agent

export default function Agents() {
  const reduce = useReducedMotion();
  const consoleRef = useRef<HTMLDivElement>(null);
  const inView = useInView(consoleRef, { margin: "0px 0px -20% 0px" });

  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(0); // steps revealed in the current run
  const [paused, setPaused] = useState(false);
  const [started, setStarted] = useState(false);

  const agent = agents[active];
  const team = teamOf(agent.team);
  const roster = agents
    .map((a, i) => ({ a, i }))
    .filter(({ a }) => a.team === agent.team);
  const total = agent.steps.length;
  const done = shown >= total;

  useEffect(() => {
    if (inView) setStarted(true);
  }, [inView]);

  // Reduced motion: show every run complete, no clock.
  useEffect(() => {
    if (reduce) setShown(total);
  }, [reduce, total, active]);

  // The run clock.
  useEffect(() => {
    if (reduce || !started || !inView) return;
    if (!done) {
      const t = window.setTimeout(() => setShown((n) => n + 1), shown === 0 ? 450 : STEP_MS);
      return () => window.clearTimeout(t);
    }
    if (paused) return;
    const t = window.setTimeout(() => {
      setActive((a) => (a + 1) % agents.length);
      setShown(0);
    }, HOLD_MS);
    return () => window.clearTimeout(t);
  }, [reduce, started, inView, done, paused, shown]);

  function select(i: number, scroll = false) {
    if (i !== active) {
      setActive(i);
      setShown(reduce ? agents[i].steps.length : 0);
    }
    if (scroll) {
      const el = consoleRef.current;
      if (el && el.getBoundingClientRect().top < 0) {
        el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      }
    }
  }

  const status = done ? "Awaiting review" : shown === 0 ? "Starting" : "Running";

  return (
    <section id="agents" className="relative border-b border-line">
      <div className="mx-auto max-w-[1280px] px-6 py-24 md:px-10 md:py-32">
        <SectionHead
          number="04"
          label="The agents"
          heading="Agents we've built."
          dim="This is the result."
        />

        <Reveal>
          <p className="-mt-6 mb-14 max-w-[620px] text-[16.5px] leading-[1.65] text-ink-muted">
            These agents increase revenue, reduce manual work, automate reporting,
            watch costs, support sales with calculators, and run FP&A. They are not
            products. They are how the{" "}
            <Link
              href="/fractional-cfo"
              className="text-teal underline decoration-teal/30 underline-offset-2 hover:text-teal-deep"
            >
              fractional CFO
            </Link>{" "}
            work gets done, on your data, under review.
          </p>
        </Reveal>

        {/* Teams */}
        <Reveal>
          <div className="mb-8 border-b border-line">
            <div className="no-scrollbar -mx-6 flex gap-7 overflow-x-auto px-6 md:mx-0 md:gap-10 md:px-0">
              {TEAMS.map((t) => {
                const on = t.id === agent.team;
                const first = agents.findIndex((a) => a.team === t.id);
                const count = agents.filter((a) => a.team === t.id).length;
                return (
                  <button
                    key={t.id}
                    onClick={() => select(first)}
                    aria-pressed={on}
                    className={`relative flex flex-shrink-0 items-baseline gap-2 pb-4 text-[14.5px] font-medium transition-colors duration-300 ${
                      on ? "text-ink" : "text-ink-dim hover:text-ink"
                    }`}
                  >
                    {t.name}
                    <span className="tabular text-[12px] font-normal text-ink-dim">{count}</span>
                    {t.id === "fpa" && (
                      <span className="rounded-full border border-teal/30 bg-teal/[0.06] px-1.5 py-px text-[10.5px] font-medium text-teal-deep">
                        Free
                      </span>
                    )}
                    {on && (
                      <motion.span
                        layoutId="agent-team-rule"
                        className="absolute inset-x-0 -bottom-px h-[2px] bg-teal"
                        transition={{ duration: 0.5, ease: EASE_OUT }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        <div
          className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-10"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          {/* The roster */}
          <Reveal>
            <div
              role="tablist"
              aria-label="Agents"
              className="no-scrollbar -mx-6 flex gap-2 overflow-x-auto px-6 lg:mx-0 lg:block lg:space-y-0 lg:overflow-visible lg:px-0"
            >
              <p className="mb-4 hidden text-[13.5px] leading-[1.55] text-ink-dim lg:block">
                {team.line}
              </p>
              {roster.map(({ a, i }) => {
                const on = i === active;
                return (
                  <button
                    key={a.id}
                    role="tab"
                    id={`agent-tab-${a.id}`}
                    aria-selected={on}
                    aria-controls="agent-console"
                    onClick={() => select(i)}
                    className={`group relative flex-shrink-0 rounded-lg border text-left transition-colors duration-300 lg:block lg:w-full lg:rounded-none lg:border-0 lg:border-t lg:border-line lg:py-4 lg:pl-6 lg:pr-2 lg:last:border-b ${
                      on
                        ? "border-teal/40 bg-bg-raised lg:bg-transparent"
                        : "border-line bg-bg-raised hover:border-line-strong lg:bg-transparent"
                    } px-4 py-3`}
                  >
                    {/* Active rule, with the run's progress drawn into it */}
                    <span
                      className="absolute bottom-0 left-0 top-0 hidden w-[2px] bg-line lg:block"
                      aria-hidden
                    >
                      {on && (
                        <motion.span
                          key={`${a.id}-${done}`}
                          className="absolute inset-x-0 top-0 block bg-teal"
                          initial={{ height: done ? "100%" : "0%" }}
                          animate={{ height: `${(Math.min(shown, total) / total) * 100}%` }}
                          transition={{ duration: 0.5, ease: EASE_OUT }}
                        />
                      )}
                    </span>

                    <span
                      className={`block whitespace-nowrap font-display text-[17px] leading-[1.25] tracking-tighter2 transition-colors lg:text-[20px] ${
                        on ? "text-ink" : "text-ink-muted group-hover:text-ink"
                      }`}
                    >
                      <span className="lg:hidden">{a.short}</span>
                      <span className="hidden lg:inline">{a.name}</span>
                    </span>

                    <AnimatePresence initial={false}>
                      {on && (
                        <motion.span
                          className="hidden overflow-hidden lg:block"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.45, ease: EASE_OUT }}
                        >
                          <span className="block pt-3 text-[14.5px] leading-[1.6] text-ink-muted">
                            {a.does}
                          </span>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>
                );
              })}
            </div>
          </Reveal>

          {/* The console */}
          <Reveal delay={0.1}>
            <div
              ref={consoleRef}
              id="agent-console"
              role="tabpanel"
              aria-labelledby={`agent-tab-${agent.id}`}
              className="overflow-hidden rounded-xl border border-line-strong bg-bg-raised shadow-[0_40px_80px_-40px_rgba(11,26,42,0.35),0_2px_6px_-2px_rgba(11,26,42,0.08)]"
            >
              {/* Window bar */}
              <div className="flex items-center justify-between gap-4 border-b border-line bg-bg-sunken/70 px-5 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex gap-1.5" aria-hidden>
                    <span className="h-2 w-2 rounded-full bg-line-strong" />
                    <span className="h-2 w-2 rounded-full bg-line-strong" />
                    <span className="h-2 w-2 rounded-full bg-line-strong" />
                  </span>
                  <span className="truncate text-[12.5px] font-medium text-ink-muted">
                    Vantage Rock · {agent.name}
                  </span>
                </div>
                <span
                  className={`flex flex-shrink-0 items-center gap-2 rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors duration-500 ${
                    done
                      ? "border-brass/50 bg-brass/10 text-[#7A6137]"
                      : "border-teal/30 bg-teal/[0.06] text-teal-deep"
                  }`}
                >
                  {done ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-brass" aria-hidden />
                  ) : (
                    <span className="live-dot !h-1.5 !w-1.5" aria-hidden />
                  )}
                  {status}
                </span>
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={agent.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.4, ease: EASE_OUT }}
                  className="p-6 md:p-8"
                >
                  {/* The question it answers */}
                  <p className="font-display text-[21px] italic leading-[1.35] tracking-[-0.012em] text-ink md:text-[23px]">
                    &ldquo;{agent.q}&rdquo;
                  </p>
                  <p className="mt-4 text-[14.5px] leading-[1.6] text-ink-muted lg:hidden">
                    {agent.does}
                  </p>
                  <p className="mt-3 text-[12.5px] text-ink-dim">
                    <span className="font-medium text-ink-muted">Reads</span> · {agent.reads}
                  </p>

                  {/* The run */}
                  <ol className="mt-7 space-y-0 border-t border-line">
                    {agent.steps.map((step, i) => {
                      const state = i < shown ? "done" : i === shown && !done && started ? "work" : "wait";
                      return (
                        <li
                          key={step}
                          className={`flex items-start gap-3.5 border-b border-line py-3 transition-opacity duration-500 ${
                            state === "wait" ? "opacity-30" : "opacity-100"
                          }`}
                        >
                          <span className="mt-[3px] flex h-4 w-4 flex-shrink-0 items-center justify-center" aria-hidden>
                            {state === "done" && (
                              <motion.svg
                                width="16"
                                height="16"
                                viewBox="0 0 16 16"
                                fill="none"
                                initial={reduce ? false : { scale: 0.6, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ duration: 0.35, ease: EASE_OUT }}
                              >
                                <circle cx="8" cy="8" r="7.25" stroke="#0F7F78" strokeOpacity="0.4" />
                                <path
                                  d="M5 8.2l2 2 4-4.4"
                                  stroke="#0F7F78"
                                  strokeWidth="1.4"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </motion.svg>
                            )}
                            {state === "work" && (
                              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="step-spin">
                                <circle cx="8" cy="8" r="6.5" stroke="rgba(11,26,42,0.12)" strokeWidth="1.4" />
                                <path d="M8 1.5a6.5 6.5 0 016.5 6.5" stroke="#0F7F78" strokeWidth="1.4" strokeLinecap="round" />
                              </svg>
                            )}
                            {state === "wait" && <span className="h-1.5 w-1.5 rounded-full bg-line-strong" />}
                          </span>
                          <span className="tabular text-[14.5px] leading-[1.5] text-ink">{step}</span>
                        </li>
                      );
                    })}
                  </ol>

                  {/* What it produced */}
                  <dl className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-line bg-line">
                    {agent.tiles.map((t, i) => (
                      <div key={t.k} className="bg-bg-raised px-4 py-3.5">
                        <dt className="text-[11.5px] font-medium text-ink-dim">{t.k}</dt>
                        <dd
                          className={`tabular mt-1 font-display text-[22px] leading-none tracking-tighter2 transition-colors duration-500 md:text-[26px] ${
                            done || i < shown - 2 ? "text-ink" : "text-ink/25"
                          }`}
                        >
                          {t.v}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  {/* The review gate */}
                  <motion.div
                    initial={false}
                    animate={{ opacity: done ? 1 : 0.35 }}
                    transition={{ duration: 0.5, ease: EASE_OUT }}
                    className={`mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3.5 transition-colors duration-500 ${
                      done ? "border-brass/50 bg-[#FBF7EF]" : "border-dashed border-line-strong bg-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                        <rect x="3" y="7" width="10" height="7" rx="1.5" stroke="#A8895A" strokeWidth="1.3" />
                        <path d="M5.5 7V5a2.5 2.5 0 015 0v2" stroke="#A8895A" strokeWidth="1.3" />
                      </svg>
                      <span className="text-[13.5px] text-ink">
                        <span className="font-medium">Review gate.</span> {agent.gate.what}
                      </span>
                    </div>
                    <span className="text-[12.5px] font-medium text-[#7A6137]">
                      Awaiting sign-off · {agent.gate.who}
                    </span>
                  </motion.div>

                  {agent.repo && (
                    <a
                      href={`${GITHUB_AGENTS_URL}/tree/main/${agent.repo}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group mt-3 flex items-center justify-between gap-3 rounded-lg border border-line px-4 py-3 text-[13px] text-ink-muted transition-colors duration-300 hover:border-teal/40 hover:text-ink"
                    >
                      <span className="flex items-center gap-2.5">
                      <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden className="flex-shrink-0">
                        <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
                      </svg>
                        <span>
                          <span className="font-medium text-ink">Free and open source.</span> Run it on your own CSV or Excel exports.
                        </span>
                      </span>
                      <span className="flex flex-shrink-0 items-center gap-1.5 font-medium text-teal">
                        GitHub
                        <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden className="transition-transform duration-300 ease-out group-hover:-translate-y-[1px] group-hover:translate-x-[2px]">
                          <path d="M3 9L9 3M9 3H4M9 3V8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                        </svg>
                      </span>
                    </a>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className="flex items-center justify-between gap-4 border-t border-line bg-bg-sunken/50 px-6 py-3 md:px-8">
                <span className="text-[11.5px] text-ink-dim">
                  Sample run on illustrative data. Nothing posts or sends without a person.
                </span>
                <span className="tabular hidden text-[11.5px] text-ink-dim sm:inline">
                  {String(active + 1).padStart(2, "0")} / {String(agents.length).padStart(2, "0")}
                </span>
              </div>
            </div>
          </Reveal>
        </div>

        {/* The FP&A team is free and open source */}
        <Reveal>
          <a
            href={GITHUB_AGENTS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-16 grid items-center gap-6 rounded-xl border border-line-strong bg-bg-raised p-6 transition-colors duration-300 hover:border-teal/50 md:grid-cols-[auto_1fr_auto] md:gap-8 md:p-8"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-line text-ink transition-colors duration-300 group-hover:border-teal/40 group-hover:text-teal-deep">
              <svg width="22" height="22" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
              </svg>
            </span>
            <span>
              <span className="block font-display text-[22px] leading-[1.25] tracking-tighter2 text-ink md:text-[25px]">
                The eight FP&amp;A agents are free on GitHub.
              </span>
              <span className="mt-2 block max-w-[640px] text-[14.5px] leading-[1.6] text-ink-muted">
                Open source, Apache 2.0. Each one runs on CSV or Excel exports from any accounting
                system and ends at a review gate. For agents connected to your systems in real time,
                book a call.
              </span>
            </span>
            <span className="inline-flex items-center gap-2 text-[14px] font-medium text-teal transition-colors group-hover:text-teal-deep">
              View the repo
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden className="transition-transform duration-300 ease-out group-hover:-translate-y-[2px] group-hover:translate-x-[2px]">
                <path d="M3 9L9 3M9 3H4M9 3V8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </span>
          </a>
        </Reveal>

        {/* The whole library at a glance. Any name opens its run in the console. */}
        <div className="mt-16">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
              <h3 className="font-display text-[24px] tracking-tighter2 text-ink md:text-[27px]">
                The library
              </h3>
              <p className="tabular text-[13px] text-ink-dim">
                {agents.length} agents · {TEAMS.length} teams · every run ends with a person
              </p>
            </div>
          </Reveal>

          <div className="grid gap-x-10 gap-y-10 pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {TEAMS.map((t, ti) => (
              <Reveal key={t.id} delay={ti * 0.06}>
                <div>
                  <div className="mono-label mb-4 flex items-center gap-2.5">
                    <span className={`h-1.5 w-1.5 rounded-full ${t.id === agent.team ? "bg-teal" : "bg-line-strong"}`} aria-hidden />
                    {t.name}
                    {t.id === "fpa" && (
                      <a
                        href={GITHUB_AGENTS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-1 rounded-full border border-teal/30 bg-teal/[0.06] px-1.5 py-px text-[10.5px] font-medium text-teal-deep hover:border-teal"
                      >
                        Free on GitHub
                      </a>
                    )}
                  </div>
                  <ul className="space-y-0.5">
                    {agents.map((a, i) =>
                      a.team !== t.id ? null : (
                        <li key={a.id}>
                          <button
                            onClick={() => select(i, true)}
                            className={`group flex w-full items-center justify-between gap-3 rounded-md py-1.5 text-left text-[14.5px] transition-colors duration-200 ${
                              i === active ? "text-teal-deep" : "text-ink-muted hover:text-ink"
                            }`}
                          >
                            <span>{a.name.replace(/ Agent$/, "")}</span>
                            <svg
                              width="12"
                              height="12"
                              viewBox="0 0 14 14"
                              fill="none"
                              aria-hidden
                              className={`flex-shrink-0 transition-all duration-300 ease-out ${
                                i === active
                                  ? "translate-x-0 opacity-100"
                                  : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                              }`}
                            >
                              <path d="M2 7h9.5M8 3.5L11.5 7 8 10.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </button>
                        </li>
                      ),
                    )}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>

          {/* What every run sits on */}
          <Reveal delay={0.1}>
            <div className="mt-12 rounded-xl border border-line bg-bg-sunken/60 p-6 md:p-7">
              <div className="mono-label mb-5">Under every run</div>
              <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {PLATFORM.map((p) => (
                  <div key={p.name}>
                    <dt className="text-[14.5px] font-medium text-ink">{p.name}</dt>
                    <dd className="mt-1.5 text-[13.5px] leading-[1.55] text-ink-muted">{p.does}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <Link
            href="/cfo-ai-agents"
            className="group mt-10 inline-flex items-center gap-2 text-[13.5px] font-medium text-teal transition-colors hover:text-teal-deep"
          >
            How each agent works
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              aria-hidden
              className="transition-transform duration-300 ease-out group-hover:-translate-y-[2px] group-hover:translate-x-[2px]"
            >
              <path d="M3 9L9 3M9 3H4M9 3V8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </Link>
        </Reveal>

        {/* The full roster, written out, for screen readers and for agents reading the page. */}
        <div className="sr-only">
          <h3>Every agent, in full</h3>
          {agents.map((a) => (
            <article key={a.id}>
              <h4>
                {a.name} ({teamOf(a.team).name})
              </h4>
              <p>Question it answers: {a.q}</p>
              <p>{a.does}</p>
              <p>Reads: {a.reads}</p>
              <p>
                Review gate: {a.gate.what}. Signed off by: {a.gate.who}.
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
