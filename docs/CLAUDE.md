# Satyan — Project Context

This file is read by Claude Code at the start of every session in this repo. Repo is public — nothing here needs to be hidden or obscured, including the parts that describe deliberately hidden things.

## What This Is

Satyan.one is intended to become a permanent, freely-accessible home for humanity's Wisdom Literature — Vedic scripture, Bible, Torah, and others — alongside original interactive tools for engaging with it. Free and open to anyone.

The umbrella name for the whole body of work (site, writing, philosophy) is **Satyanism**.

Public framing for the underlying philosophy, when it needs a name in docs or copy, is **"radical individual human sovereignty."** This is a documentation-level framing, not a softening of the content. The personal writings that live under this (Satyanism / Way of the Snakebone) are intentionally cutting and adversarial to conventional interpretation, and stay that way.

No public launch or announcement is planned until several Blocks (see below) are live and a clear visitor flow has emerged. Right now this is a private build.

## Design Philosophy — read before building anything

The central theme of the entire site is **mirrors and subtle perception** — different minds see different things in the same image. This should inform layout, color, and interaction decisions, not just copy.

Layering is deliberate and pervasive: an accessible outer layer (tools, wisdom literature, open destinations) is what most visitors see and use, no friction required. A deeper layer (Satyanism / "the Spine") sits underneath — never forced on anyone, always reachable by the curious, never watered down once reached.

Concrete examples of the theme in practice:

- **Directionality (Reading Room).** Not literal per-line alternating direction (that's a separate, standalone future idea — see "boustrophedon generator" under the Play Block). Instead, different text fields face different *fixed* directions from each other. Hebrew's transliteration and Greek's source text plus its English translation all use the identical mechanism: raw, unmodified text inside a `unicode-bidi: bidi-override` container set to RTL — no manual character reversal anywhere. This means all three read backwards to an unprimed LTR reader, deliberately: Hebrew's transliteration mirrors Hebrew's own native right-to-left flow, and Greek's reversal (both source and its English translation) signals that the interpretation itself is being presented as backwards — meant to provoke a "what's going on?" reaction before a reader has a name for it. (Earlier version manually reversed Hebrew's transliteration *and* wrapped it in the RTL container — the two operations cancelled out, rendering ordinary LTR text. Fixed by removing the redundant reversal.)
  - UX rule: reversed presentation is the **default** on first encounter, not opt-in. Once a visitor changes it, the Save File remembers that choice locally rather than re-prompting every session.
  - Leave the "why" unexplained in the UI by default — discoverable only if a visitor goes looking.
- **Homepage gradient.** Radial gradient, red (`#7b0000`) → black → violet (`#5f00ff`), center to edge. Red and violet are the two *ends* of the visible spectrum — not naturally adjacent. The gradient closes them into a loop through black/void, echoing how a "color wheel" is a perceptual construction rather than a property of light itself.
- **Reading Room tablet.** Scripture now renders as a single carved stone stele (arched silhouette, warm sandstone tones) holding all three text registers stacked with incised dividers, against a near-black void. Curvature implied entirely through lighting, not 3D transforms. The tablet has a blue-white halo that *doubles as its shadow* — there is no conventional drop shadow anywhere; don't reintroduce one without checking first, since the "floating" read is load-bearing. Slow vertical drift (~9s cycle), no pulsing (pulsing against near-black void is more distracting to peripheral vision than positional drift). Conceptual frame, in dDd's words: *warm earth material under light that isn't from Earth* — tied to Moses receiving the tablets, and to the same object-vs-field contrast logic as the homepage circle.
- **13-fold Navigation Circle.** The ring is built around 13 divisions (390°, not a closed 360° — confirmed intentional; 13 equal divisions is the load-bearing fact, not the sum), mirroring a 13-constellation astrology ring that includes Ophiuchus — part of a recurring "snake" motif across the project. The ring splits into two directional hemispheres: **Reading Room anchors the rightward 7** (accessible, "outer" destinations), **Time anchors the leftward 6** (occult/"inner" destinations). Full Block-by-Block breakdown lives in `ROADMAP.md`, not duplicated here.

When building new pages or components, look for a way to encode the theme structurally, not just describe it in copy.

## Visual Language

- **Typography:** currently Georgia / Times New Roman serif — **not yet a deliberate choice**, just what's in place. Don't treat current typography as meaningful when redesigning.
- **Circle motif:** primary content lives inside a circular boundary with soft inset/outset glow, reading as a *threshold* rather than a container. Gives off an unintended-but-liked impression of a 3D/planetary surface; the red glow specifically reads as reminiscent of HAL-9000. Neither was designed on purpose — both emerged from playing with color and shape — worth preserving rather than accidentally designing away.
- **Cross-Block reuse principle:** interaction *mechanics* (not visuals) are being deliberately reused across Blocks rather than rebuilt each time — e.g. a tabbed calculator pattern (input → transform → result-with-breakdown) shared between the Language and Alphanumerics Blocks, and the Nav Circle's SVG arc/toggle logic being a candidate for reuse in the Symbol and Time Blocks. Each Block's *skin* stays bespoke; the underlying mechanism doesn't have to be reinvented per Block. Worth a deliberate decision each time a mechanic recurs: shared primitive, or does this Block's interaction model deserve to be part of what makes it distinct too.

## Editorial Method for Written Content (Satyanism / Way of the Snakebone)

- Writing works in layers: an idea is presented, opens a question, and that question gets addressed a few paragraphs or pages later. The writing tries to stay a few steps ahead of where a reader's mind will naturally jump — sometimes on target, sometimes not, and that's expected.
- Before anything goes live, content should be pressure-tested the way a hostile "Rebuttals" reader would approach it — specifically checking for places where the writing implies more textual/linguistic support than actually exists. A recurring failure mode: blurring "I found a real distinction in the source text" into "the source text agrees with my conclusion." The two are different claims.
- AI research assistance (Copilot has been the primary drafting/brainstorming tool) tends toward sycophancy — confidently affirming and building on ideas rather than stress-testing them. Treat AI-assisted research and drafting as a first pass requiring deliberate adversarial review, not a finished citation.
- **Weighting Copilot brainstorm sessions specifically:** complexity doesn't survive across conversations; simplicity does. Elaborate, multi-layered technical specs proposed in a brainstorm session are unlikely to be built as described — treat them as a "vibe check" on direction, not a spec. Simple, concretely-stated decisions are much more likely to actually ship. When reviewing a pasted Copilot session, weight accordingly.

## Current State

- Live at satyan.one, not yet publicly announced.
- Homepage: `index.html` now includes the built, integrated 13-division Nav Circle (390-unit custom angular system, single conversion to real degrees at the SVG render boundary), split into `nav-circle.css` / `nav-circle.js`. Click-toggle and cap-alignment bugs from an earlier pass are fixed. Inactive destination slots render visible-but-inactive (dashes) — this is decided, not open.
- Reading Room prototype: directionality bugs fixed (see above), Chapter/Verse selector is now fully data-driven, non-functional "Presentation Language" selector removed, tablet visual redesign built. **Still running on placeholder/sample scripture data**, not yet linked to/from the Homepage nav, and still needs visitor-facing toggles for Source/Transliteration/Translation visibility and directionality control.
- Two-Agent Pipeline restructured: **D-Collector is retired** — scripted direct download from verified corpora replaced LLM-recall entirely (see Known Issues below). J-Inspector's scope narrowed to genuine cross-source comparison, not yet rebuilt to that scope.
- File/folder architecture (splitting the current monolithic `index.html` into separate HTML/CSS/JS/JSON per Block) is being authored directly by dDd as its own reference doc — Copilot-brainstormed in spirit only, not literally. Not duplicated here; check that doc for the actual structure.

## Stack Preferences

Vanilla HTML/CSS/JS + JSON for data. No framework, no build step, unless a specific feature genuinely requires one. Holds for most of the roadmap — the AI Companion is the most likely long-horizon thing to eventually force a real backend.

## Known Issues — Reading Room

- Needs real scripture data wired in (currently sample/placeholder only) — see Translation Sourcing below for what's actually in hand.
- Needs visitor-facing toggles for which registers (Source/Transliteration/Translation) are shown, and for directionality.
- Needs linking to and from the Homepage Nav Circle (currently standalone).

## Known Issues — Two-Agent Pipeline / Sourcing

- **D-Collector retired entirely**, not patched. Manual/scripted direct download from primary sources (Sefaria, GitHub-hosted public-domain texts) is fast, free of hallucination risk by construction, and trivially small in storage terms — there's no "acquisition" problem left for an agent to solve, just fetch-and-normalize.
- **J-Inspector redefined, not yet rebuilt.** New scope: given a locally-acquired text and an independently-sourced second copy of the *same edition*, identify and categorize real differences — distinguishing actual transcription/encoding errors from known versification differences and from genuine manuscript-tradition variation. Not simply internal-consistency-checking against the model's own judgment (the old flaw).
- **Versification alignment risk:** JPS 1917 follows Jewish/Hebrew chapter-verse conventions; KJV and BBE follow Christian conventions — these occasionally diverge (Deuteronomy 12:32/13:1 is one documented example). Since verse position in the sourced JSON is purely positional, don't assume any two translations line up verse-for-verse by default. Mitigation: store a verse-count-per-chapter field alongside each translation, and only let the site's translation-swapper offer translations that agree on that count for a given book.
- **Transliteration is a deterministic-script problem, not an LLM problem** — both Hebrew and Greek transliteration follow fixed, rule-based academic schemes, plannable as a program. Consistent with retiring D-Collector's LLM dependency; don't reach for an LLM here either.
- Rest of the Tanakh (Nevi'im, Ketuvim) not yet sourced — mechanical repetition of the Torah-sourcing process, no new decisions needed.

## Translation Sourcing

**In hand, public domain, ready to integrate:**
- Hebrew Torah with Nikkud (Sefaria, via tanach.us)
- JPS 1917 Torah (Sefaria, via Open Siddur Project)
- KJV, 1769 standard text, full Bible (scrollmapper/bible_databases)

**Decided, not fully sourced:**
- Bible in Basic English (BBE) as the second English translation (furthest-from-literal public-domain option; NIV/NLT/Message/Living Bible all ruled out as copyrighted) — the specific repo compilation (`thiagobodruk/bible`) is CC BY-NC; confirm this fits before committing, since a non-commercial license needs checking against the donation-model site.
- Greek New Testament — undecided between KJTR (Center for New Testament Restoration; TR reconstructed to match 1769 KJV specifically, CC-licensed, encoding not yet inspected) and bible-hub's Greek NT (confirmed genuine Unicode, base text public domain, parsing/tagging layer's license needs a closer look).

**General caution, beyond the Bible/Torah set:** a text being ancient doesn't make *the specific English translation you find* public domain. This applies broadly to the wider Wisdom Literature list (Popol Vuh, Poetic Edda, Gilgamesh, Corpus Hermeticum, etc.) — most of these have both a genuinely PD translation (usually 19th/early-20th century) and a much more commonly-cited modern one that's still under copyright. Verify edition-by-edition before hosting anything beyond scripture, same discipline already applied to KJV vs. NIV.

## Watcher / Save File / Progression System

- **Save File:** local, visitor-owned persistent state — not account-based. Holds directional/display preferences (e.g. the Reading Room direction toggle) and Watcher progression flags. Accessed via a deliberately non-obvious gesture (currently: double-click-and-drag a box on the homepage), which reveals a combined Save File + Password input interface.
- **Watcher:** a simple list of progression flags (true/false) — not an intelligence, just conditional checks. Determines which of the 13 Blocks are presented as available. First concrete rule: **Reading-Room-visited → unlocks the next new Block.** If Reading Room hasn't been visited, entering a valid password unlocks the same thing, skipping the visit requirement. Passwords must be known in advance (discoverable only by digging into the public repo or from outside knowledge — not surfaced through normal browsing).
- **Nothing is genuinely hidden.** This is a fully static site with a public repo — the raw JSON/HTML for any Block is one click away in source regardless of Watcher state. Locking only ever operates at the presentation layer (what the Nav Circle *offers*), never as real access control. This is an accepted, deliberate tradeoff, not an oversight — a visitor who bypasses the ritual by reading source code is doing exactly the kind of curious digging the site rewards.
- Some content is additionally tucked into HTML comments / hidden elements, partly aimed at AI assistants reading the raw page on a visitor's behalf. Note: this only works against tools that see raw HTML — some AI web-fetch tools pre-process pages into extracted/rendered text first and would never see a comment at all. Not every AI asked to "check out the site" will see the same layer.

## Funding & AI Companion

- **Primary funding plan is donation-only**, with a transparent public ledger and a possible monthly visitor poll on fund allocation. No legitimate site functionality is ever paywalled.
- **The AI Companion's "data harvesting" consent flow is explicitly satirical, not a real revenue strategy** — an over-the-top, deliberately unpersuasive, blunt (no legalese) triple-confirmation opt-in, rendered in a deliberately sterile, soulless visual style that contrasts hard with the rest of the site. Value exchanged for opting in is intentionally minimal — most real functionality (save files, copy-paste prompt chains for a visitor's own preferred AI model, full source for tools like a future sigil/gematria builder) is already free and never gated behind this.
- An investor-funded, data-broker version of the Companion was discussed and explicitly set aside.
- The Companion also appears as one of the 13 Blocks (inner/leftward set) — currently the least fleshed-out of the 13, deliberately deprioritized rather than designed prematurely.

## Deployment & Hosting Notes

- **Cloudflare Pages, by default, deploys the production branch straight to the live custom domain on every push** — there is no separate manual "deploy" step unless automatic production deployments have been explicitly turned off in Settings → Builds → Branch control. Confirm actual project configuration before assuming "push ≠ live."
- Non-production branches get isolated preview deployments on `pages.dev` subdomains that never touch the live site.
- Free-plan Cloudflare Pages caps at 20,000 files per deployment (paid plans up to 100,000) and 25 MiB per individual file. Given how small pure scripture text actually is, **file count is the more realistic constraint than total size** — batch multiple chapters/verses into fewer, larger JSON files (e.g. one per book, or one per book+translation) rather than one file per verse.
- GitHub repo size is a non-issue at this project's scale (text-only content lands in the tens of MB, well under GitHub's soft guidance thresholds).

## Open Questions

- Which Block gets built next after the Reading Room refactor — Number or Symbol. Both have real shape; genuinely undecided.
- Whether nav-slot caps get a subtle color/visual differentiation between the outer-7 and inner-6 hemispheres (raised as an idea, not yet built).
