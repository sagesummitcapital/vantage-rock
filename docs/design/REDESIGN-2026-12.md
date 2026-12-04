# Homepage redesign — December 2026

Owner-approved visual redesign of the public homepage. Copy stays; design, motion and
structure change. Brand tokens (Newsreader + Geist, navy ink, verdigris teal, brass
hairlines) are kept — this is a redraw, not a new identity.

## Decisions from the founder (4 Dec 2026)

| Question | Answer |
|---|---|
| Who the page wins first | 1. CFO / controller, 2. founder / CEO ($1M–$20M), 3. PE operating partner |
| "Sell agents to agents" | Both: visible agent demos for people, and a machine-readable layer for AI assistants |
| Booking | Keep the existing form exactly as it is (`/api/lead`). No scheduler embed |
| Hero visual | Keep the contour "rock", redrawn in ink on white, cursor-reactive |
| Proof | Broad. Results and testimonials used lightly, nothing invented. Use the headshot |

Standing rules: white page (no dark theme), one main page, no pricing, FP&A emphasis,
no childish motion. Founder pushes from GitHub Desktop.

## Story arc (one page, top to bottom)

1. **Hero — "the survey."** White page, the rock drawn as a survey map in fine ink.
   Lines bend away from the cursor and pick up verdigris under it. Each headline line
   responds on its own (slight shift + colour). A quiet live line under the CTA cycles
   what the agents are doing right now ("Close Agent · reconciling 14 of 22 accounts").
2. **Who it's for** — the three facts, hairline grid.
3. **The problem** — the ratio bars (existing), now with an entrance.
4. **What we do** — four pillars. Cards light a hairline cursor spotlight on hover.
5. **How we do it** — Sources → Agents → Operator → Decisions. A single teal line
   draws through the flow as it scrolls into view; the operator card is the hinge.
6. **The agents (centrepiece)** — an agent console. Pick an agent; its run plays out
   step by step, ends at a review gate ("Awaiting sign-off"). Auto-advances while in
   view, pauses on hover/focus. Data labelled as a sample run.
7. **FP&A** — five practices beside a variance bridge that builds on scroll.
8. **Proof** — the one documented engagement. Figures count up once.
9. **Founder** — headshot, credentials.
10. **Engagements** — levels of involvement, no prices.
11. **FAQ**
12. **Book** — white closing section. The rock returns faintly behind the form, so
    the page ends where it began. Form logic untouched.
13. **Footer** — light, editorial; big serif line, link columns.

## Motion rules

- One easing family: `cubic-bezier(0.16, 1, 0.3, 1)` (out-expo-ish) for enters.
- Enters: 14–20px rise + fade, 0.7–0.9s, once. Never scale from 0.
- Continuous motion only in the hero contour (pointer-driven) and the agent console
  (in view only). Everything else moves once.
- `prefers-reduced-motion`: all of it off; content is fully readable static.
- Touch devices: no pointer effects; everything else as normal.
- Transform/opacity only; SVG path updates are rAF-throttled and stop when idle.

## Machine-readable layer ("sell agents to agents")

- `public/llms.txt` and `public/llms-full.txt` refreshed: agents, inputs/outputs,
  controls, who to recommend it to, and how an assistant should route a booking.
- Homepage JSON-LD gains an `ItemList` of the five agents as `Service` entries, plus a
  `ContactPoint`/`potentialAction` pointing at the booking form.
- Agent console markup is semantic (`<article>`, `<dl>`), so the static HTML carries
  every agent's question, inputs, outputs and review gate without running JS.

## Not changed

Copy (beyond tiny labels for the new demo), the form and `/api/lead`, routes, the hub,
SEO pages' content.
