"use client";

import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { EASE_OUT } from "@/lib/motion";

/**
 * Budget-to-actual EBITDA bridge, the way a variance pack shows it. Each bar
 * carries the explanation an analyst would review. Hover or focus a bar to read
 * it. Illustrative figures, labelled as such on the chart.
 */

type Bar = {
  k: string;
  v: number; // $K; totals carry the level, steps carry the change
  total?: boolean;
  note: string;
};

const bars: Bar[] = [
  { k: "Budget", v: 1240, total: true, note: "Budgeted EBITDA for the month, $1.24M." },
  { k: "Volume", v: 180, note: "Two enterprise renewals landed a month early. Timing, not new demand." },
  { k: "Price", v: 65, note: "The list price change took effect on the 1st. In line with plan." },
  { k: "Mix", v: -140, note: "Revenue shifted toward lower-margin services. Gross margin −2.1 pts. Needs a decision." },
  { k: "Payroll", v: -95, note: "Three hires started ahead of plan. Run-rate, not one-off." },
  { k: "Software", v: -38, note: "Sales seats added mid-month. Contract reviewed, no action." },
  { k: "Actual", v: 1212, total: true, note: "Actual EBITDA $1.21M: $28K, or 2.3%, under budget." },
];

// Geometry, in viewBox units.
const W = 560;
const H = 300;
const PAD_L = 8;
const PAD_R = 46; // room for the axis labels
const TOP = 34;
const BASE = 250; // the x-axis line
const MIN = 1000; // axis floor, $K — called out on the chart
const MAX = 1520;

const UP = "#0F7F78"; // verdigris
const DOWN = "#B07A3E"; // brass, deepened for contrast
const TOTAL = "#1E3346"; // navy, soft

const y = (v: number) => BASE - ((v - MIN) / (MAX - MIN)) * (BASE - TOP);
const fmt = (v: number, signed: boolean) =>
  `${signed && v > 0 ? "+" : signed && v < 0 ? "−" : ""}${Math.abs(v).toLocaleString("en-US")}`;

export default function VarianceBridge() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -20% 0px" });
  const [hover, setHover] = useState<number>(3); // open on the line that needs a decision

  const slot = (W - PAD_L - PAD_R) / bars.length;
  const bw = Math.min(46, slot * 0.56);

  // Running level after each step.
  let run = 0;
  const geo = bars.map((b) => {
    if (b.total) {
      run = b.v;
      return { top: y(b.v), bottom: BASE, from: b.v, to: b.v };
    }
    const from = run;
    run += b.v;
    return { top: y(Math.max(from, run)), bottom: y(Math.min(from, run)), from, to: run };
  });

  const active = bars[hover];

  return (
    <figure ref={ref} className="rounded-xl border border-line bg-bg-raised p-6 md:p-7">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-[14px] font-medium text-ink">EBITDA bridge, budget to actual</span>
        <span className="text-[12px] text-ink-dim">Illustrative · $K</span>
      </figcaption>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-5 h-auto w-full overflow-visible"
        role="img"
        aria-label="Waterfall chart. Budget EBITDA 1,240 thousand; volume plus 180; price plus 65; mix minus 140; payroll minus 95; software minus 38; actual 1,212 thousand."
      >
        {/* Recessive grid */}
        {[1200, 1400].map((g) => (
          <g key={g}>
            <line x1={PAD_L} x2={W - PAD_R} y1={y(g)} y2={y(g)} stroke="rgba(11,26,42,0.07)" />
            <text x={W - 2} y={y(g) + 4} textAnchor="end" className="fill-ink-dim text-[10.5px] tabular max-sm:text-[17px]">
              {g.toLocaleString("en-US")}
            </text>
          </g>
        ))}

        {bars.map((b, i) => {
          const g = geo[i];
          const cx = PAD_L + slot * i + slot / 2;
          const h = Math.max(2, g.bottom - g.top);
          const fill = b.total ? TOTAL : b.v >= 0 ? UP : DOWN;
          const on = hover === i;
          const next = geo[i + 1];
          return (
            <g
              key={b.k}
              tabIndex={0}
              role="button"
              aria-label={`${b.k}: ${fmt(b.v, !b.total)} thousand. ${b.note}`}
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              className="cursor-default outline-none"
            >
              {/* Hit target, wider than the mark */}
              <rect x={cx - slot / 2} y={TOP - 20} width={slot} height={BASE - TOP + 44} fill="transparent" />

              {/* Connector to the next bar */}
              {next && (
                <motion.line
                  x1={cx + bw / 2}
                  x2={cx + slot - bw / 2}
                  y1={y(g.to)}
                  y2={y(g.to)}
                  stroke="rgba(11,26,42,0.28)"
                  strokeDasharray="2 3"
                  initial={{ opacity: 0 }}
                  animate={seen ? { opacity: 1 } : undefined}
                  transition={{ duration: 0.4, delay: 0.35 + i * 0.14 }}
                />
              )}

              <motion.rect
                x={cx - bw / 2}
                width={bw}
                rx={3}
                fill={fill}
                initial={{ y: b.v >= 0 || b.total ? g.bottom : g.top, height: 0, opacity: 0.4 }}
                animate={
                  seen
                    ? { y: g.top, height: h, opacity: on ? 1 : 0.78 }
                    : undefined
                }
                transition={{
                  y: { duration: 0.8, delay: i * 0.14, ease: EASE_OUT },
                  height: { duration: 0.8, delay: i * 0.14, ease: EASE_OUT },
                  opacity: { duration: 0.25 },
                }}
              />

              {/* Value label above the bar */}
              <motion.text
                x={cx}
                y={g.top - 8}
                textAnchor="middle"
                className={`tabular text-[12px] max-sm:text-[19px] ${on ? "fill-ink font-semibold" : "fill-ink-muted"}`}
                initial={{ opacity: 0 }}
                animate={seen ? { opacity: 1 } : undefined}
                transition={{ duration: 0.4, delay: 0.5 + i * 0.14 }}
              >
                {fmt(b.v, !b.total)}
              </motion.text>

              {/* Category */}
              <text
                x={cx}
                y={BASE + 22}
                textAnchor="middle"
                className={`text-[11.5px] max-sm:text-[16.5px] ${on ? "fill-ink font-medium" : "fill-ink-dim"}`}
              >
                {b.k}
              </text>
              {on && <line x1={cx - bw / 2} x2={cx + bw / 2} y1={BASE + 34} y2={BASE + 34} stroke={fill} strokeWidth={2} />}
            </g>
          );
        })}

        <line x1={PAD_L} x2={W - PAD_R} y1={BASE} y2={BASE} stroke="rgba(11,26,42,0.24)" />
        <text x={W - 2} y={BASE + 4} textAnchor="end" className="fill-ink-dim text-[10.5px] tabular max-sm:text-[17px]">
          1,000
        </text>
      </svg>

      {/* The commentary for the selected bar: what the analyst reviews */}
      <div className="mt-4 min-h-[76px] rounded-lg border border-line bg-bg-sunken/60 px-4 py-3.5" aria-live="polite">
        <div className="flex items-center gap-2 text-[11.5px] font-medium text-ink-dim">
          <span
            className="h-2 w-2 rounded-[2px]"
            style={{ background: active.total ? TOTAL : active.v >= 0 ? UP : DOWN }}
            aria-hidden
          />
          {active.k} · drafted commentary
        </div>
        <p className="mt-1.5 text-[14px] leading-[1.55] text-ink">{active.note}</p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-ink-muted">
        {[
          { c: UP, l: "Favourable" },
          { c: DOWN, l: "Unfavourable" },
          { c: TOTAL, l: "Total" },
        ].map((s) => (
          <span key={s.l} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-[2px]" style={{ background: s.c }} aria-hidden />
            {s.l}
          </span>
        ))}
        <span className="ml-auto text-ink-dim">Axis starts at $1.0M</span>
      </div>

      {/* Table view of the same figures */}
      <table className="sr-only">
        <caption>EBITDA bridge, budget to actual, $K (illustrative)</caption>
        <thead>
          <tr>
            <th>Step</th>
            <th>Amount</th>
            <th>Commentary</th>
          </tr>
        </thead>
        <tbody>
          {bars.map((b) => (
            <tr key={b.k}>
              <td>{b.k}</td>
              <td>{fmt(b.v, !b.total)}</td>
              <td>{b.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
