import Reveal from "../Reveal";
import SectionHead from "../SectionHead";
import ProblemVisual from "../ProblemVisual";

/**
 * The problem. The copy names the symptoms; the visual names the cause most
 * teams have now: AI used as a chat window, with no company context, no defined
 * agents and no review, instead of a structure that can be trusted.
 */

export default function TheRatio() {
  return (
    <section id="problem" className="border-b border-line bg-bg-sunken">
      <div className="mx-auto max-w-[1280px] px-6 py-24 md:px-10 md:py-28">
        <SectionHead
          number="01"
          label="The problem"
          heading="Finance is not keeping up"
          dim="with the business."
        />

        <div className="grid grid-cols-[minmax(0,1fr)] gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <Reveal>
            <div className="max-w-[540px] space-y-6 text-[16.5px] leading-[1.7] text-ink-muted">
              <p>
                Companies look for a fractional CFO for a lot of reasons. The numbers
                are not trusted, or they arrive too late to use. Cash is this
                morning&apos;s bank balance. Growth has outrun the finance team. A new
                product is launching with no model. There is revenue in the existing
                customer base that nobody has captured. Margin is hard to find.
              </p>
              <p>
                Board, bank, or investor reporting takes a week to pull together. A
                full-time CFO is not justified yet, but the gap is visible. Multi-entity
                or post-acquisition work has made the books harder, not clearer.
              </p>
              <p className="text-ink">
                The common thread is the same. Finance is not keeping up with the
                business.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <ProblemVisual />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
