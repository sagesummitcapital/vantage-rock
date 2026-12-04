import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type Variant = "primary" | "ghost" | "light";

interface CTAButtonProps {
  children: ReactNode;
  variant?: Variant;
  className?: string;
  href?: string;
  /** A small arrow that steps forward on hover. */
  arrow?: boolean;
}

export default function CTAButton({
  children,
  variant = "primary",
  className,
  href = "#book",
  arrow = false,
}: CTAButtonProps) {
  const base =
    "group inline-flex items-center justify-center gap-2.5 rounded-md font-medium tracking-[0.01em] transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.97]";

  const styles: Record<Variant, string> = {
    // On the light page
    primary:
      "bg-navy text-ink-invert px-7 py-[15px] text-[14px] hover:bg-teal-deep shadow-[0_1px_0_rgba(255,255,255,0.08)_inset,0_10px_24px_-14px_rgba(11,26,42,0.55)]",
    // On navy sections
    light: "bg-ink-invert text-navy px-7 py-[15px] text-[14px] hover:bg-white",
    // Nav
    ghost:
      "border border-line-strong text-ink px-[16px] py-[9px] text-[12.5px] hover:border-navy hover:bg-navy hover:text-ink-invert",
  };

  return (
    <a href={href} className={cn(base, styles[variant], className)}>
      {children}
      {arrow && (
        <svg
          width="13"
          height="13"
          viewBox="0 0 14 14"
          fill="none"
          aria-hidden
          className="transition-transform duration-300 ease-out group-hover:translate-x-[3px]"
        >
          <path
            d="M2 7h9.5M8 3.5L11.5 7 8 10.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </a>
  );
}
