# Design skills for Claude — Vantage Rock and Moonbag sites

**For:** Claude Code, when building or reviewing UI on vantagerockfinancial.com and moonbag.ai.
**From:** Founder Stavros, 28 Nov 2026 (America/Phoenix), via RockBot. Source post: [Nero, “skills that kill AI slop”](https://x.com/neropursue/status/2126274634349703174) (27 Nov 2026).
**This file:** install pointers and distilled rules only. Do **not** vendor third-party skill code into this repo, even when the license is permissive. Link and install from the upstream source.

There is no root `CLAUDE.md` or `AGENTS.md` in `sagesummitcapital/vantage-rock` as of this write-up. Keep this file as the pointer: `docs/design/DESIGN-SKILLS.md`.

## How Claude should use these

Do not load all six at once. They disagree (palette systems, motion rules, “keep the existing brand” vs “deal a new one”). Pick a primary and a reviewer.

**For these two sites, which already have a brand and a stack:**

1. **Primary polish / steer:** Impeccable (`/impeccable init` once, then `audit`, `critique`, `polish`). Keep the existing visual system.
2. **Review pass:** Vercel `web-design-guidelines` (accessibility, forms, focus, typography, reduced motion).
3. **Finish gate:** ThinkUI `thinkui-anti-slop` (works with no paid key).
4. **Motion (optional, when touching animation):** Emil `emil-design-eng` and the narrower animation skills. This site already uses Framer Motion; do not add motion for its own sake.
5. **Taste Skill:** use only for a *new* marketing page, or on an existing page after its own audit-first path, and only if the Founder has approved a visual redesign. Do not let it deal a new palette or font pair over VRF’s Fraunces + Geist + teal tokens, or over Moonbag’s existing system.
6. **Paid MCPs (ThinkUI server, Uizze reference library):** optional. They need an account key. Never paste keys into chat, this file, the hub journal, or the Moonbag journal. Ask the owner to add a key through a secret request. The free skills still work without them; say the evidence step was skipped rather than inventing a reference.

Existing brand outranks every skill. User request and project constraints outrank the skills. Do not publish, deploy, add paid dependencies, or change accounts on the back of a skill.

### Vantage Rock Financial (this repo)

- Site: [vantagerockfinancial.com](https://www.vantagerockfinancial.com) · repo `sagesummitcapital/vantage-rock`.
- Stack (from the README): Next.js 14 App Router, TypeScript, Tailwind with brand tokens, Framer Motion, Fraunces (display) + Geist Sans/Mono, Vercel.
- Claude already ships site work here. The private hub journal and Agent API are documented in [`docs/AGENT_API.md`](../AGENT_API.md). Owner approval is required before changes go live. This brief is documentation only; it is not approval to redesign or deploy.

### Moonbag

- Site: [moonbag.ai](https://www.moonbag.ai). Public repo under the same GitHub account: `sagesummitcapital/moonbagai2` (Next.js 14, Tailwind, Clerk, Supabase).
- This brief is also saved at `/workspace/drafts/moonbag/DESIGN-SKILLS.md` for RockBot to relay. Do not treat a Grok journal post as an install. Preferred paths: the user-Claude connector, or a Moonbag desk-journal entry the owner or RockBot places. Do not post this to the Moonbag Agent API from a helper that is not supposed to write there.

---

## 1. ThinkUI

**What it is:** An MCP reference library of real product screens, flows, components and fonts, plus two small habits: ask the corpus one design decision at a time, then pass a finish gate before calling UI done.

**Resolved source:** [https://t.co/QWcTupu0P7](https://t.co/QWcTupu0P7) → [https://thinkui.xyz/](https://thinkui.xyz/) (live). Skills: [https://thinkui.xyz/skills](https://thinkui.xyz/skills). Repos: [Dionisselami/thinkui](https://github.com/Dionisselami/thinkui) (evidence habit; no LICENSE file found) and [Dionisselami/thinkui-anti-slop](https://github.com/Dionisselami/thinkui-anti-slop) (**MIT**).

**Install (Claude Code):**

```bash
npx skills add https://thinkui.xyz --skill thinkui -y
npx skills add https://thinkui.xyz --skill thinkui-anti-slop -y
# or:
npx skills add Dionisselami/thinkui --skill thinkui -y
npx skills add Dionisselami/thinkui-anti-slop -y
```

The gate is a single `SKILL.md` (no scripts). The evidence step needs the hosted MCP:

```json
{
  "mcpServers": {
    "thinkui": {
      "url": "https://thinkui.xyz/mcp",
      "headers": { "Authorization": "Bearer <YOUR_KEY>" }
    }
  }
}
```

Do not put a real key in the repo. Paid plans start around $7.99/month; a short no-card trial exists. Screenshots in the corpus are mixed-license (some study-only). Components/icons they mark MIT may be shipped; anything marked do-not-ship is reference only.

**Key rules:**

- Settle one decision per evidence call, in the product’s own words, not “modern UI.”
- Design empty, loading, error, and overflow states before the happy path; check a narrow viewport with real content.
- No placeholder names or fake round numbers. Use real (or realistically shaped) copy.
- One element wins. Recede the rest with size, weight, or space — not more color.
- Tokens before raw values. Extend the project’s scale; do not invent `margin: 13px`.
- Render and look at phone and desktop. If you cannot render, say so.
- Finish gate (a “no” is remaining work): Specific, Evidence, States, Content, Hierarchy, Honest limits.
- Report in three lines: Decision / Changed / Unverified. Do not copy another product’s layout.

---

## 2. Anti UI Slop (Uizze)

**What it is:** A free agent skill that stops generic UI by starting from the product’s own brief, components and tokens, then running a hard finish gate. Optional paid MCP for real-app references.

**Resolved source:** [https://t.co/xMH3eDnkcq](https://t.co/xMH3eDnkcq) → [https://uizze.com/](https://uizze.com/) (live). Canonical repo: [uizze/uizze](https://github.com/uizze/uizze), skill `anti-ui-slop`. **Apache-2.0** (see LICENSE and NOTICE).

**Install (Claude Code):**

```bash
npx skills@latest add uizze/uizze --skill anti-ui-slop -a claude-code -y
# also served from the site:
npx skills@latest add https://uizze.com --skill anti-ui-slop -y
```

The skill is free and works with no account. The optional MCP is `https://uizze.com/mcp` and is paid. The repo also has `uizze-ui`, `ui-design`, `image-to-ui`, and `ui-radar`; install only what you will use.

**Key rules:**

- Read the brief, existing UI, tokens, and any `PRODUCT.md` / `DESIGN.md` first. Preserve an established visual system unless the Founder approved a redesign.
- The user’s request outranks this skill. Do not turn a small fix into a discovery workshop.
- Pick a playbook: new-work, operate, polish, distill, or audit (read-only unless fixes were asked). Overdrive is opt-in only.
- Cover important states; render at representative desktop and mobile sizes, including any size the user said failed.
- Disclose when a reference was not actually inspected. Never invent MCP results.
- A skill does not authorize publishing, purchases, new dependencies, or destructive actions.

---

## 3. Taste Skill

**What it is:** A large skill (`design-taste-frontend`, v2.5.1) that builds a professional company site from a dealt system: trade palette, font pair, hero layout, one section per screen, real photos, then a headless-Chrome check at four widths and a finish gate.

**Resolved source:** [https://t.co/VrTXi6W1wF](https://t.co/VrTXi6W1wF) → [https://github.com/Leonxlnx/](https://github.com/Leonxlnx/) (user profile only — not the skill). Real repo: [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) · [tasteskill.dev](https://tasteskill.dev). **MIT**.

**Install (Claude Code):**

```bash
npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"
```

Plugin path (namespaced under `taste-skill:`):

```
/plugin marketplace add Leonxlnx/taste-skill
/plugin install taste-skill@taste-skill
```

Needs Node 22+ and Chrome, Edge, or Chromium (`CHROME_PATH` if needed). No API key. ffmpeg is optional.

**Key rules:**

- One design system, one section per screen at 1440×900, equal left and right edges, fixed nav, single-screen closing footer.
- Plain copy; real photographs (credited; never passed off as the client’s own); real product UI fragments where they belong.
- Hero entrance plus one or two deliberate moments per page; quiet micro-interactions. Shaders and 3D only on software / tech / gaming pages, with static fallbacks.
- Browser-check at 1440, 1024, 768, and 390. The gate holds until fixable FAILs are gone (three rounds max).
- **On these sites:** the skill will try to deal its own palette and Google Fonts pair. Do not apply a dealt theme over VRF or Moonbag brand tokens without an explicit Founder redesign. If used on an existing page, use the skill’s audit-existing path first and keep the current type and color system.

---

## 4. Emil Design Engineering

**What it is:** Emil Kowalski’s (Sonner, Vaul; ex-Vercel and Linear) design-engineering skills, mostly motion and the small interaction details agents get wrong. Main skill: `emil-design-eng`. Others cover build, review, choreography, performance, gestures, and when *not* to animate.

**Resolved source:** [https://t.co/XQLZoCYt95](https://t.co/XQLZoCYt95) → [https://github.com/emilkowalski](https://github.com/emilkowalski) (user profile only). Real repo: [emilkowalski/skills](https://github.com/emilkowalski/skills) · [aiforui.dev/skills](https://aiforui.dev/skills). **MIT**.

**Install (Claude Code):**

```bash
npx skills@latest add emilkowalski/skills
```

To install only the main skill, add `--skill emil-design-eng` if the CLI offers it. Docs for each skill: [aiforui.dev/skills](https://aiforui.dev/skills).

**Key rules:**

- Taste is trained. Unseen details compound. Do not only “make it work.”
- Before animating, ask how often the user will see it: 100+ times/day (keyboard shortcuts, palettes) — never animate; tens of times/day — remove or cut way down; occasional (modals, toasts) — standard motion; rare/first-time — delight is allowed.
- Never animate keyboard-initiated actions.
- Use `ease-out` for enters (instant feedback). Do not use `ease-in` on open. Transition specific properties, not `transition: all`.
- Nothing appears from nothing: prefer `scale(0.95)` + opacity over `scale(0)`.
- Buttons need a press state (e.g. `scale(0.97)` on `:active`). Popovers scale from their trigger; modals stay centered.
- Respect `prefers-reduced-motion`. Fix dropped frames (compositor-friendly transforms; keep work off the JS thread where relevant).
- Reviews use a Before / After / Why table, not a loose list.

---

## 5. Vercel Web Design Guidelines

**What it is:** A review skill that checks UI code against Vercel’s Web Interface Guidelines (100+ rules: accessibility, focus, forms, animation, typography, images, performance, navigation, theming, touch, i18n) and reports `file:line` findings. It is a reviewer, not a visual redesign tool.

**Resolved source:** [https://t.co/fiIPhYHnSG](https://t.co/fiIPhYHnSG) → [https://github.com/vercel-labs2](https://github.com/vercel-labs2) (**404 — dead / typo**). Real repo: [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills), skill `web-design-guidelines`. Upstream rules: [vercel-labs/web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines) (**MIT**). The skills collection README also says MIT, but that repo had no LICENSE file at the time of this write-up — link only, do not copy the skill tree into this repo.

**Install (Claude Code):**

```bash
npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines
# or the whole collection:
npx skills add vercel-labs/agent-skills
```

The collection also includes `react-best-practices` and `vercel-optimize`, which are useful on these Next.js / Vercel sites but were not in the Nero list.

**Key rules (distilled from the public guidelines):**

- Keyboard works everywhere. Visible, unobscured `:focus-visible`. Hit targets at least 24px (44px on mobile).
- Never disable zoom or paste. Mobile input font size ≥ 16px (or prevent iOS auto-zoom another way).
- Loading buttons keep the original label and show a spinner; avoid flicker with a short delay and minimum visible time.
- Persist useful state in the URL. Confirm destructive actions or offer Undo.
- `prefers-reduced-motion`. Animate compositor-friendly transforms, not layout-thrashing properties.
- Images have dimensions, lazy-loading where appropriate, and real alt text.
- Forms: autocomplete, validation next to the field, errors that say how to fix it.
- Typography: curly quotes, ellipsis for in-progress / follow-up actions, `tabular-nums` for data, consistent currency decimals, space between numbers and units.
- Deep-link tabs, filters, and pagination. No dead zones on controls that look interactive.

---

## 6. Impeccable

**What it is:** A design vocabulary for coding agents: named commands (`polish`, `bolder`, `critique`, `audit`, …), an optional slop detector (deterministic rules, no API key), and `/impeccable init`, which writes a `PRODUCT.md` the later commands read.

**Resolved source:** [https://t.co/XuuECYz6e8](https://t.co/XuuECYz6e8) redirected to the Nero tweet’s video URL, not a skill page (**dead as a skill link**). Real site: [https://impeccable.style](https://impeccable.style). Repo: [pbakaus/impeccable](https://github.com/pbakaus/impeccable). **Apache-2.0**.

**Install (Claude Code):**

```bash
# from the project root; choose Claude Code and project scope
npx impeccable install
# or:
npx skills add pbakaus/impeccable
```

Plugin path:

```
/plugin marketplace add pbakaus/impeccable
```

then `/plugin` → Discover → install Impeccable. After install, reload Claude Code and run `/impeccable init`.

The installer may offer a design hook that runs on every UI edit. Review hooks before leaving them on for unattended runs (hooks can run even when a model command is denied). Prefer `npx impeccable install` or the plugin over copying skill folders into this repo. If a pin is needed later, use their documented git-submodule flow — do not vendor a snapshot in this commit.

**Key rules:**

- Run `init` once so later commands know who the product is for and what must be preserved (VRF / Moonbag brand, accessibility).
- Steer with named moves aimed at one target (`bolder the pricing cards`), not “make it pop.”
- Review with `critique` and `audit` (P0–P3). Finish with `polish` / `harden` / `clarify` for edge cases, copy, and screen sizes.
- The detector flags generic AI-UI tells (Inter-on-everything, purple gradients, nested cards, grey text on color, cramped padding, skipped headings, low contrast, tiny type). Fix those without throwing away the brand.
- Do not let `init` or a generate step invent a second design system beside the one already in `app/globals.css` and the Tailwind brand tokens.

---

## Link resolution (Nero post, 27 Nov 2026)

| # | Name in the post | t.co | Resolves to | Status |
|---|------------------|------|-------------|--------|
| 1 | ThinkUI | https://t.co/QWcTupu0P7 | https://thinkui.xyz/ | Live |
| 2 | Anti UI Slop | https://t.co/xMH3eDnkcq | https://uizze.com/ | Live |
| 3 | Taste Skill | https://t.co/VrTXi6W1wF | https://github.com/Leonxlnx/ (profile) | Live, but not the repo. Use https://github.com/Leonxlnx/taste-skill |
| 4 | Emil Design Engineering | https://t.co/XQLZoCYt95 | https://github.com/emilkowalski (profile) | Live, but not the repo. Use https://github.com/emilkowalski/skills |
| 5 | Vercel Web Design Guidelines | https://t.co/fiIPhYHnSG | https://github.com/vercel-labs2 | **Dead (404).** Use https://github.com/vercel-labs/agent-skills |
| 6 | Impeccable | https://t.co/XuuECYz6e8 | the source tweet / video | **Dead as a skill link.** Use https://impeccable.style and https://github.com/pbakaus/impeccable |

The same Nero post also lists a seventh skill, [Make Interfaces Feel Better](https://github.com/jakubkrehel/make-interfaces-feel-better) (`jakubkrehel`). It was not in the Founder’s ask, so it is not installed or documented as required here.

---

## What this file does not do

- It does not install the skills on any machine.
- It does not change site components, tokens, or copy.
- It does not deploy anything.
- It does not add a paid MCP or store a key.
- Installing on Claude’s machine, and any visual redesign, still needs the owner’s go before work ships.
