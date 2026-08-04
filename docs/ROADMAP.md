# Satyan — Roadmap

High-level and expected to evolve. See `CLAUDE.md` for design philosophy, visual language, and editorial method that should inform all of this.

## Now / Immediate To-Dos

The Homepage Nav Circle is built. The Reading Room's directionality mechanics and visual redesign are built. What's left before Reading Room is real:

1. **Settle the Greek NT source** — KJTR vs. bible-hub's Greek NT — needs an actual look at file structure/encoding before committing. See `CLAUDE.md` Translation Sourcing.
2. **Reading Room refactor:** wire in real data (Torah + JPS 1917 + KJV 1769 + BBE are in hand), add visitor-facing Source/Transliteration/Translation toggles and directionality control, link back and forth with the Homepage.
3. **Extend Hebrew + JPS 1917 sourcing** from Torah to the rest of the Tanakh (Nevi'im, Ketuvim) — mechanical repeat of the same process, no new decisions needed.
4. **Rebuild J-Inspector** to its narrowed scope: real comparison against an independently-sourced second copy of the same edition, not internal-consistency-checking. `d.py`/D-Collector is retired, not part of this anymore.
5. **Progression System v1:** wire the Watcher's first rule — Reading-Room-visited (or a valid password) unlocks the next new Block. See `CLAUDE.md` Watcher / Save File section.
6. **Pick the next Block to build:** Number or Symbol. Genuinely open — see below for what each already has going for it.

No public launch or announcement until several Blocks are live and a clear visitor flow has emerged.

## The 13 Blocks

The Nav Circle splits into two directional hemispheres. **Reading Room anchors the rightward 7** (accessible/outer); **Time anchors the leftward 6** (occult/inner). This replaces earlier placeholder names ("Interface for Language Games," "Symbolic Cognition Activities," etc.) — those were always working placeholders, not committed names.

**Rightward — the 7 Outer Blocks:**

1. **Reading Room** — Wisdom Literature. The anchor; first encounter; simplest, most universal entry point.
2. **Language** — human writing/speech systems as a whole: scripts, alphabets, logograms, phonetics, "what is a word/letter/sound." Houses shared tools like the notation-value calculator (see below).
3. **Number** — human systems for counting and quantifying reality: base systems, dot-based geometry pairing, Reduction (digital-root-based numerology — a real, named Hebrew gematria convention, *mispar katan*, not an invented one).
4. **Geometry** — the shape counterpart to Number; dot-based, relationship-first, intuitive rather than equation-first.
5. **Sound** — the raw phenomenon (vibration, tone, resonance). Deliberately kept minimal in scope, by design — the broadest domain of the 13 and the one meant to be touched least.
6. **Speech** — distinct from Sound: the *biological* mechanism of producing meaningful sound. Phonation types, clicks/whistles/hums, sonograms, digital cymatics, anatomy diagrams. Niche, semi-occult in feel, but belongs in the outer 7 (educational, not destabilizing).
7. **Symbol** — sigils, glyphs, seals, the Lemegeton with construction logic explained, a sigil builder defaulting to Celestial Time. Most fully-formed unbuilt Block as of this writing — a real candidate for "what's next."

**Leftward — the 6 Inner Blocks:**

1. **Time** — celestial/solar/lunar/sidereal time, unequal-hour day, Nav Circle orientation tied to the visitor's real sky. **Low-priority long-horizon idea** — the 13-sign mapping requires real astronomical boundary-definition work with no existing standard to lean on, but it's a minor gimmick most visitors would never notice either way. Not worth much build time relative to everything else.
2. **Satyanism** — the philosophical core (formerly "Way of the Snakebone"): cosmology, sovereignty doctrine, adversarial commentary, metaphysical essays.
3. **Praxis** — altered-consciousness practice. High-stakes, build with care.
4. **Alphanumerics** — gematria, isopsephy, reduction systems, cross-system mappings (a planned Gematria value dictionary with shape associations, in the spirit of Bill Heidrick's long-standing Hebrew Gematria Database).
5. **Play** — the interactive/game layer. Houses the boustrophedon generator (input text, output the same text rearranged — this is where literal alternating-direction text lives, distinct from the Reading Room's fixed-direction fields) and other standalone learning environments not distinct enough to warrant their own Block.
6. **Companion** — currently the least-defined of the 13. Deliberately deprioritized rather than designed prematurely; see `CLAUDE.md` Funding & AI Companion.

**Folded or dropped, for continuity's sake:**
- *Directionality* → folded into Play (the boustrophedon generator is the whole of it; didn't need its own Block).
- *Rebuttals* → folded into Reading Room, attached to Commentary (source text one side, commentary/forum-thread the other, expandable).
- *Symbolic Cognition Activities* → retired as a placeholder name. Realized as a recurring **pattern** (standalone interactive learning tools) that shows up inside multiple Blocks rather than being one destination itself — the notation-value calculator (English/Hebrew/Runic tabs, shared across Language and Alphanumerics) is the first concrete example.
- *Color & Perception*, *Translation Governance* → dropped as dedicated visitor-facing Blocks. Color/perception theming is sitewide, not a destination; translation governance lives in `CLAUDE.md`'s pipeline documentation, not the Nav Circle.

## Long-Horizon / Not Currently in Scope

- **AI Companion** — reversed interaction model (Companion leads), donation-adjacent satirical funding exhibit. Full framing in `CLAUDE.md`. Most likely candidate to eventually require a real backend.
- **Open/"Living" Translation** — visitor-suggestion-driven modernization of archaic vocabulary. Vocabulary-modernization must stay strictly separate from any theological/cosmological reframing, and needs a verified-base-text-plus-review governance model (structurally similar to the Two-Agent Pipeline) before it's trustworthy. Full reasoning in `CLAUDE.md`.
- **Celestial Time / 13-sign Nav Circle orientation** — see Time Block above. Someday idea, not a near-term spec.

## Stack Notes

HTML/CSS/JS/JSON, no framework, no build step — expected to hold for most of the roadmap above. File/folder architecture (splitting the current monolith into per-Block files) is being authored separately by dDd — check that doc, not duplicated here.
