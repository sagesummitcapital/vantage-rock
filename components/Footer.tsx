import Image from "next/image";
import {
  CONTACT_EMAIL,
  FOUNDER_LINKEDIN,
  COMPANY_LINKEDIN,
  X_URL,
  YOUTUBE_URL,
  CTA_LABEL,
  LOCATION,
  GITHUB_AGENTS_URL,
} from "@/lib/site";

const columns: { h: string; links: { label: string; href: string; external?: boolean }[] }[] = [
  {
    h: "Services",
    links: [
      { label: "Fractional CFO", href: "/fractional-cfo" },
      { label: "FP&A", href: "/fpa" },
      { label: "AI-enabled finance", href: "/ai-enabled-finance" },
      { label: "CFO AI agents", href: "/cfo-ai-agents" },
      { label: "PE portfolio finance", href: "/pe-portfolio-finance" },
      { label: "Free FP&A agents (GitHub)", href: GITHUB_AGENTS_URL, external: true },
    ],
  },
  {
    h: "The firm",
    links: [
      { label: "How it works", href: "/#how" },
      { label: "The agents", href: "/#agents" },
      { label: "Engagements", href: "/#engagements" },
      { label: "About", href: "/#about" },
      { label: "Insights", href: "/insights" },
    ],
  },
  {
    h: "Contact",
    links: [
      { label: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
      { label: "LinkedIn — Stavros", href: FOUNDER_LINKEDIN, external: true },
      { label: "LinkedIn — Vantage Rock", href: COMPANY_LINKEDIN, external: true },
      { label: "X — @VantageRock", href: X_URL, external: true },
      { label: "YouTube", href: YOUTUBE_URL, external: true },
    ],
  },
];

function Arrow() {
  return (
    <svg
      width="14"
      height="14"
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
  );
}

export default function Footer() {
  return (
    <footer className="relative z-10 bg-bg-raised">
      <div className="mx-auto max-w-[1280px] px-6 pt-20 md:px-10 md:pt-24">
        {/* Identity band: the line, and the one action */}
        <div className="grid gap-10 border-b border-line pb-14 md:grid-cols-[1.4fr_1fr] md:items-end">
          <p className="max-w-[720px] font-display text-[clamp(1.75rem,3.6vw,2.9rem)] font-light leading-[1.12] tracking-[-0.025em] text-ink">
            AI-enabled finance.{" "}
            <span className="italic text-teal-deep">
              A human between the systems and the decisions.
            </span>
          </p>
          <div className="md:justify-self-end">
            <a
              href="/#book"
              className="group inline-flex items-center gap-3 border-b border-ink pb-2 text-[15px] font-medium text-ink transition-colors hover:border-teal hover:text-teal-deep"
            >
              {CTA_LABEL}
              <Arrow />
            </a>
          </div>
        </div>

        {/* Columns */}
        <div className="grid gap-12 py-14 md:grid-cols-[1.2fr_1fr_1fr_1.3fr]">
          <div>
            <Image
              src="/logo-light.png"
              alt="Vantage Rock Financial"
              width={1042}
              height={459}
              unoptimized
              className="h-12 w-auto"
            />
            <p className="mt-5 max-w-[260px] text-[13.5px] leading-[1.6] text-ink-muted">
              Fractional CFO, FP&amp;A and AI implementation. {LOCATION.city},{" "}
              {LOCATION.region}. Working with companies across the United States.
            </p>
          </div>

          {columns.map((c) => (
            <nav key={c.h} aria-label={c.h}>
              <div className="mono-label mb-5">{c.h}</div>
              <ul className="space-y-3">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="text-[14px] text-ink-muted transition-colors hover:text-ink"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-line py-7 text-[12px] text-ink-dim md:flex-row">
          <div>© 2026 Vantage Rock Financial</div>
          <div>AI-Native Financial Leadership</div>
        </div>
      </div>
    </footer>
  );
}
