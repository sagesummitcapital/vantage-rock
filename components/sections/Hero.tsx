"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import CTAButton from "../CTAButton";
import Contours from "../Contours";
import { CTA_LABEL } from "@/lib/site";
import { EASE_OUT } from "@/lib/motion";

const pillars = ["Fractional CFO", "FP&A", "AI Implementation"];

const facts = [
  {
    k: "Who it's for",
    v: "Founder-led and sponsor-backed companies from $1M in revenue.",
  },
  {
    k: "Where it's strongest",
    v: "Healthcare, retail, professional services, technology and SaaS, and multi-entity groups.",
  },
  {
    k: "What you get",
    v: "Senior finance leadership, with AI on the work, without a full-time hire.",
  },
];

/** What a sample agent run looks like, one line at a time. Illustrative. */
const activity = [
  { agent: "Close Agent", text: "22 of 22 bank accounts reconciled, 3 exceptions held for review" },
  { agent: "Flux Agent", text: "Variance commentary drafted for 11 P&L lines" },
  { agent: "Cashflow Agent", text: "7 invoices flagged before they slip" },
  { agent: "Expense Agent", text: "Software spend up 18%. Cause attached" },
  { agent: "Daily Brief", text: "4 meetings prepared for tomorrow" },
];

/** How far each headline line drifts toward the cursor, in px. */
const DEPTH = [5, 9];

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const typeRef = useRef<HTMLHeadingElement>(null);
  const lineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const reduce = useReducedMotion();
  const [tick, setTick] = useState(0);

  // The drawing settles upward and fades a little as the page leaves the hero.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const artY = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const artOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.4]);

  // Cycle the sample activity line.
  useEffect(() => {
    if (reduce) return;
    const t = window.setInterval(() => setTick((n) => n + 1), 3400);
    return () => window.clearInterval(t);
  }, [reduce]);

  // Headline lines answer the cursor: each one drifts a few pixels toward it
  // (nearer lines less, the second line more) and the letters under the
  // pointer take on verdigris. Pointer devices only.
  useEffect(() => {
    const host = sectionRef.current;
    const type = typeRef.current;
    if (!host || !type) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !window.matchMedia("(hover: hover)").matches
    ) {
      return;
    }

    let raf = 0;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let cx = -9999;
    let cy = -9999;
    let running = false;

    const frame = () => {
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      lineRefs.current.forEach((el, i) => {
        if (!el) return;
        const d = DEPTH[i] ?? 6;
        el.style.transform = `translate3d(${(x * d).toFixed(2)}px, ${(y * d * 0.45).toFixed(2)}px, 0)`;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--hx", `${cx - r.left}px`);
        el.style.setProperty("--hy", `${cy - r.top}px`);
      });
      if (Math.abs(tx - x) + Math.abs(ty - y) > 0.001) {
        raf = requestAnimationFrame(frame);
      } else {
        running = false;
      }
    };
    const start = () => {
      if (!running) {
        running = true;
        raf = requestAnimationFrame(frame);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = host.getBoundingClientRect();
      tx = (e.clientX - (r.left + r.width / 2)) / r.width;
      ty = (e.clientY - (r.top + r.height / 2)) / r.height;
      cx = e.clientX;
      cy = e.clientY;
      type.classList.add("is-lit");
      start();
      // Keep the light glued to the cursor even after the drift has settled.
      lineRefs.current.forEach((el) => {
        if (!el) return;
        const lr = el.getBoundingClientRect();
        el.style.setProperty("--hx", `${cx - lr.left}px`);
        el.style.setProperty("--hy", `${cy - lr.top}px`);
      });
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      type.classList.remove("is-lit");
      start();
    };

    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  const rise = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease: EASE_OUT },
  });

  const current = activity[tick % activity.length];

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative overflow-hidden border-b border-line bg-bg"
    >
      {/* The rock, drawn as a survey map draws it, in ink on paper. */}
      <motion.div
        style={reduce ? undefined : { y: artY, opacity: artOpacity }}
        className="pointer-events-none absolute inset-y-0 right-[-30%] w-[130%] text-navy/40 md:right-[-6%] md:w-[74%]"
        aria-hidden
      >
        <div
          className="h-full w-full"
          style={{
            maskImage: "linear-gradient(90deg, transparent 0%, #000 42%, #000 100%)",
            WebkitMaskImage: "linear-gradient(90deg, transparent 0%, #000 42%, #000 100%)",
          }}
        >
          <Contours className="h-full w-full" glow="#0F7F78" id="hero" />
        </div>
      </motion.div>

      {/* A wash of paper behind the copy on small screens keeps it legible. */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-bg via-bg/80 to-transparent md:via-bg/40"
        aria-hidden
      />

      <div className="relative mx-auto flex min-h-[calc(100svh-73px)] max-w-[1280px] flex-col justify-center px-6 pb-20 pt-20 md:px-10 md:pb-28 md:pt-28">
        <div className="max-w-[920px]">
          <motion.ul
            {...rise(0.05)}
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-medium text-ink-muted"
          >
            {pillars.map((p, i) => (
              <li key={p} className="flex items-center gap-5">
                {i > 0 && <span className="h-3 w-px bg-brass" aria-hidden />}
                {p}
              </li>
            ))}
          </motion.ul>

          <h1 ref={typeRef} className="hero-type mt-9 font-display text-display-2xl">
            {["AI-enabled finance.", "Fractional CFO. Without the full-time hire."].map(
              (line, i) => (
                <span key={line} className="block overflow-hidden pb-[0.08em]">
                  <motion.span
                    className="block"
                    initial={reduce ? false : { y: "105%" }}
                    animate={{ y: "0%" }}
                    transition={{ duration: 1.1, delay: 0.15 + i * 0.12, ease: EASE_OUT }}
                  >
                    <span
                      ref={(el) => {
                        lineRefs.current[i] = el;
                      }}
                      className={`hero-line inline-block will-change-transform ${
                        i === 1 ? "hero-line--accent italic" : ""
                      }`}
                    >
                      {line}
                    </span>
                  </motion.span>
                </span>
              ),
            )}
          </h1>

          <motion.p
            {...rise(0.45)}
            className="mt-10 max-w-[600px] text-[18.5px] leading-[1.65] text-ink-muted"
          >
            Vantage Rock is a fractional CFO firm that uses AI so close, cash, and
            reporting keep up with the business. You get senior finance leadership
            without the cost or commitment of a full-time hire.
          </motion.p>

          <motion.div
            {...rise(0.55)}
            className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-4"
          >
            <CTAButton href="#book" arrow>
              {CTA_LABEL}
            </CTAButton>
            <span className="max-w-[300px] text-[13.5px] leading-[1.5] text-ink-dim">
              Direct with the founder. A fit-check. We don&apos;t diagnose on the call.
            </span>
          </motion.div>

          {/* What the agents do, one line at a time */}
          <motion.div
            {...rise(0.7)}
            className="mt-14 flex max-w-[600px] items-center gap-3 border-t border-line pt-5"
          >
            <span className="live-dot flex-shrink-0" aria-hidden />
            <span className="text-[12.5px] font-medium text-ink-dim">Sample run</span>
            <span className="h-3 w-px bg-line-strong" aria-hidden />
            <div className="relative h-[20px] flex-1 overflow-hidden" aria-live="off">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={tick}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.45, ease: EASE_OUT }}
                  className="absolute inset-0 truncate text-[13.5px] leading-[20px] text-ink-muted"
                >
                  <span className="font-medium text-ink">{current.agent}</span>
                  <span className="text-ink-dim"> · </span>
                  {current.text}
                </motion.p>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Tells the right visitor they are in the right place */}
      <div className="relative border-t border-line bg-bg-raised/85 backdrop-blur-[2px]">
        <dl className="mx-auto grid max-w-[1280px] md:grid-cols-3">
          {facts.map((c, i) => (
            <motion.div
              key={c.k}
              {...rise(0.8 + i * 0.08)}
              className={`px-6 py-8 md:px-10 md:py-9 ${
                i > 0 ? "border-t border-line md:border-l md:border-t-0" : ""
              }`}
            >
              <dt className="text-[12.5px] font-medium text-brass">{c.k}</dt>
              <dd className="mt-3 text-[15px] leading-[1.6] text-ink">{c.v}</dd>
            </motion.div>
          ))}
        </dl>
      </div>
    </section>
  );
}
