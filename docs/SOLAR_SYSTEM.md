# Solar System Model — Notes

Working notes for the Solar System model (likely home: Time Block, with pattern-side material possibly in Geometry). Captures decisions from the design discussion so they don't have to be re-derived.

## Current prototype (`public/solar-system.*`)

- **Top-down 2D, with a Center toggle (Sun / Earth).** Sun-centered is the default in development. Bodies: Sun, Moon, Mercury, Venus, Earth, Mars, Jupiter, Saturn. No constellations.
- **Engine:** JPL/Standish Keplerian elements (Table 1, valid 1800–2050) → Kepler's equation → heliocentric ecliptic x/y. Out-of-plane z is computed but not drawn.
- **Earth-centered = subtraction:** each planet's vector minus Earth's; the Sun is Earth's vector reversed. Even rings use the classical (Chaldean) order outward from Earth: Moon, Mercury, Venus, Sun, Mars, Jupiter, Saturn. In log/true scale, each body draws a trail covering one synodic period, which shows exactly one full retrograde loop. The table marks retrograde motion with ℞.
- **Moon:** Paul Schlyter's method (mean orbit plus the largest perturbation terms), shifted from equinox-of-date to J2000 so it shares the planets' frame. Sun-centered, it rides a schematic dashed ring around Earth. The panel shows its phase and % lit. Checked against the eclipses of 2024-04-08, 2026-03-03 and 2026-08-12: the Sun–Moon separation lands within 0.1° of exact.
- **Background:** dark blue near-black, with a scattering of drifting nebulae (`nebulae.js`). They're randomly generated on every visit and hold still under reduced-motion settings.
- **Time:** Julian Day internally; Gregorian calendar is display only. Controls step by hour/day, play at 1 hour/s up to 1 year/s, forward or reverse.
- **Scale:** angles are always exact; only radial distance is remapped — even rings (default), logarithmic, or true distance.
- **Orientation:** 0° ecliptic longitude (vernal-equinox direction) points right; counter-clockwise motion (viewed from ecliptic north).
- Sanity check: at the 2026-03-20 14:46 UTC equinox, Earth computes to 179.64° (expected ≈180° minus ~0.36° precession, since elements are in the J2000 frame).

## Decisions so far

- **Earth-centered is the intended default visitor experience.** Heliocentric is built first because it's the engine; geocentric is a change of reference (subtract Earth's position) on top of it.
- **2D, top-down.** The plane is the ecliptic. Flattening drops ecliptic latitude (planets sit a few degrees off-plane), which is what astrology's longitude-only wheel does anyway.
- **Sidereal, not tropical, is the model of interest.** Tropical (equinox-anchored, ~24° offset from the stars today) should still be rendered, but as the secondary overlay. IAU constellation boundaries give a star-fixed anchor independent of any tradition's ayanamsa.

## Ideas parked for later passes

- **Observer "face":** Earth disk at center, rotating daily; each body draws a line to its sub-point (where it's directly overhead). Sub-point latitude = the body's declination. Shows which part of Earth faces which body — not a first-person sky view.
- **Moon-width time unit:** define 1 u = 1/720 of the circle (30′, a nominal Moon-width). The Moon covers ~1 u per hour, 720 u per sidereal lap. Real Moon width (29.3′–34.1′) can be shown swelling/shrinking against the nominal unit.
  - Per Moon lap: Sun +53.9 u; nodes (Rahu/Ketu) −2.89 u; perigee +6.1 u.
  - Node cycle = 248.8 sidereal laps = 249.8 node-to-node passes (differ by exactly one).
  - Eclipse seasons every 6.34 laps; eclipse year 12.69 laps; Saros 241.03 laps. None close to whole numbers — the system nearly closes but never does.
- **Moon's plane as reference:** 5.1° off the ecliptic; nodes regress over 18.6 years; lunar standstills (Moon's declination range swings 18.3°–28.6°). Rahu/Ketu as the serpent's head/tail, consistent with the snake motif.
- **Nakshatras:** 27 equal sidereal divisions of 13°20′ — an existing tradition measuring the sky in Moon-movement. The "13" in 13°20′ is arithmetic (360/27), not a link to the 13-fold ring; don't present it as one.
- **Moon-fixed frame (deeper layer):** hold the Moon still; the Sun circles backward once per synodic month.
- **Geocentric patterns:** Venus's 8-year five-petal rose (8:13 Earth:Venus ratio); retrograde loops of Mars and the outer planets.

## Visual treatment to apply later (glow ideas, for easy reference)

The prototype is deliberately plain. When it gets its skin, these are the site's existing glow/light conventions from `CLAUDE.md`:

- **Circle as threshold, not container:** soft inset/outset glow on the circular boundary, which reads as a 3D/planetary surface. The orrery's outer ring is a natural place for this.
- **Red glow (HAL-9000):** the red `#b33a3a` / `rgba(179,20,20,…)` drop-shadow glow used on active Nav Circle caps. It brightens on hover (6px → 14px blur).
- **Homepage gradient:** radial red `#7b0000` → black → violet `#5f00ff`, the two ends of the spectrum closed into a loop through the void. A candidate backdrop, or a ring treatment around the ecliptic circle.
- **Halo that doubles as shadow (Reading Room tablet):** a blue-white halo with *no* conventional drop shadow anywhere, giving a "floating" read. Don't reintroduce drop shadows without checking first.
- **Light that isn't from Earth:** warm material under cold, alien light. Could apply to how the Sun lights the planets, e.g. lit-side crescents in the geocentric view.
- **Motion:** slow positional drift is preferred over pulsing. Pulsing against a near-black void distracts peripheral vision.
