import BookingForm from "../BookingForm";
import Contours from "../Contours";
import Reveal from "../Reveal";
import {
  CONTACT_EMAIL,
  FOUNDER_LINKEDIN,
  COMPANY_LINKEDIN,
  X_URL,
} from "@/lib/site";

const assurances = [
  "You talk to the founder, not a salesperson",
  "It is a fit-check. We don't diagnose on the call",
  "Reply within one business day",
];

export default function FinalCTA() {
  return (
    <section id="book" className="relative overflow-hidden border-b border-line bg-bg-sunken text-ink">
      {/* The rock from the top of the page returns, fainter, so the page ends where it began. */}
      <div
        className="pointer-events-none absolute inset-y-0 left-[-20%] w-[120%] text-navy/[0.18] lg:left-[-14%] lg:w-[70%]"
        style={{
          maskImage: "linear-gradient(90deg, #000 0%, #000 45%, transparent 92%)",
          WebkitMaskImage: "linear-gradient(90deg, #000 0%, #000 45%, transparent 92%)",
        }}
        aria-hidden
      >
        <Contours className="h-full w-full" glow="#0F7F78" id="book" />
      </div>

      <div className="relative mx-auto max-w-[1280px] px-6 py-24 md:px-10 md:py-32">
        <div className="grid gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
          {/* Framing */}
          <div>
            <Reveal>
              <div className="section-label">Next step</div>
            </Reveal>

            <Reveal delay={0.08}>
              <h2 className="mt-6 max-w-[560px] font-display text-display-xl">
                <span>Book a <span className="whitespace-nowrap">15–30 minute</span> </span>
                <span className="italic text-teal-deep">Introduction Call.</span>
              </h2>
            </Reveal>

            <Reveal delay={0.14}>
              <p className="mt-7 max-w-[480px] text-[17px] leading-[1.7] text-ink-muted">
                It is a fit-check, not a sales call. We don&apos;t diagnose on the
                call and you don&apos;t leave with a plan. Thirty minutes tells us
                both whether there&apos;s work here worth doing.
              </p>
            </Reveal>

            <Reveal delay={0.2}>
              <ul className="mt-9 space-y-3">
                {assurances.map((t) => (
                  <li key={t} className="flex items-center gap-3 text-[14.5px] text-ink">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                      <circle cx="8" cy="8" r="7" stroke="#0F7F78" strokeOpacity="0.45" strokeWidth="1.1" />
                      <path
                        d="M5 8l2 2 4-4.5"
                        stroke="#0F7F78"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    {t}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={0.26}>
              <div className="mt-10 border-t border-line pt-7">
                <div className="mono-label mb-4">Or reach out directly</div>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[14px]">
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="font-medium text-teal underline decoration-teal/25 underline-offset-4 transition-colors hover:text-ink"
                  >
                    {CONTACT_EMAIL}
                  </a>
                  <a
                    href={FOUNDER_LINKEDIN}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-teal underline decoration-teal/25 underline-offset-4 transition-colors hover:text-ink"
                  >
                    LinkedIn — Stavros
                  </a>
                  <a
                    href={COMPANY_LINKEDIN}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-teal underline decoration-teal/25 underline-offset-4 transition-colors hover:text-ink"
                  >
                    LinkedIn — Vantage Rock
                  </a>
                  <a
                    href={X_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-teal underline decoration-teal/25 underline-offset-4 transition-colors hover:text-ink"
                  >
                    @VantageRock
                  </a>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Form */}
          <Reveal delay={0.15}>
            <BookingForm />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
