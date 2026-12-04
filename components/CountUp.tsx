"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";

/**
 * A figure that runs from `from` to `to` once, when it first comes into view.
 * Server-rendered with the final value, so the number is right without JS.
 */
export default function CountUp({
  from = 0,
  to,
  suffix = "",
  duration = 1.6,
  className,
}: {
  from?: number;
  to: number;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = useReducedMotion();
  const [val, setVal] = useState(to);
  const [armed, setArmed] = useState(false);

  // Arm on mount (client only) so the server HTML keeps the true value.
  useEffect(() => {
    if (!reduce) {
      setVal(from);
      setArmed(true);
    }
  }, [from, reduce]);

  useEffect(() => {
    if (!armed || !seen) return;
    const c = animate(from, to, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setVal(v),
    });
    return () => c.stop();
  }, [armed, seen, from, to, duration]);

  return (
    <span ref={ref} className={className}>
      {Math.round(val)}
      {suffix}
    </span>
  );
}
