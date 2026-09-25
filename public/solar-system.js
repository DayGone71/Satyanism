(function () {

  // ---- Time ----
  // Internally everything runs on Julian Day (a continuous count of days,
  // fractional part = time of day). The calendar is display only, so leap
  // years etc. never touch the math. UT vs TT (~70s) is ignored — far below
  // what this scale can show.
  const J2000 = 2451545.0;
  const UNIX_EPOCH_JD = 2440587.5;
  const DEG = Math.PI / 180;

  function jdFromDate(date) { return date.getTime() / 86400000 + UNIX_EPOCH_JD; }
  function dateFromJd(jd) { return new Date((jd - UNIX_EPOCH_JD) * 86400000); }
  function centuriesSinceJ2000(jd) { return (jd - J2000) / 36525; }

  // ---- Orbital elements ----
  // JPL / E.M. Standish, "Keplerian Elements for Approximate Positions of the
  // Major Planets", Table 1 (valid 1800–2050 AD). Each pair is
  // [value at J2000, rate per Julian century].
  //   a     semi-major axis (AU)
  //   e     eccentricity
  //   I     inclination to the ecliptic (deg)
  //   L     mean longitude (deg)
  //   varpi longitude of perihelion (deg)
  //   node  longitude of the ascending node (deg)
  // "Earth" is strictly the Earth–Moon barycenter; the difference is
  // invisible at this scale.
  const VALID_FROM_YEAR = 1800;
  const VALID_TO_YEAR = 2050;

  const PLANETS = {
    Mercury: { a: [0.38709927, 0.00000037], e: [0.20563593, 0.00001906], I: [7.00497902, -0.00594749],
               L: [252.25032350, 149472.67411175], varpi: [77.45779628, 0.16047689], node: [48.33076593, -0.12534081] },
    Venus:   { a: [0.72333566, 0.00000390], e: [0.00677672, -0.00004107], I: [3.39467605, -0.00078890],
               L: [181.97909950, 58517.81538729], varpi: [131.60246718, 0.00268329], node: [76.67984255, -0.27769418] },
    Earth:   { a: [1.00000261, 0.00000562], e: [0.01671123, -0.00004392], I: [-0.00001531, -0.01294668],
               L: [100.46457166, 35999.37244981], varpi: [102.93768193, 0.32327364], node: [0.0, 0.0] },
    Mars:    { a: [1.52371034, 0.00001847], e: [0.09339410, 0.00007882], I: [1.84969142, -0.00813131],
               L: [-4.55343205, 19140.30268499], varpi: [-23.94362959, 0.44441088], node: [49.55953891, -0.29257343] },
    Jupiter: { a: [5.20288700, -0.00011607], e: [0.04838624, -0.00013253], I: [1.30439695, -0.00183714],
               L: [34.39644051, 3034.74612775], varpi: [14.72847983, 0.21252668], node: [100.47390909, 0.20469106] },
    Saturn:  { a: [9.53667594, -0.00125060], e: [0.05386179, -0.00050991], I: [2.48599187, 0.00193609],
               L: [49.95424423, 1222.49362201], varpi: [92.59887831, -0.41897216], node: [113.66242448, -0.28867794] },
  };

  const BODIES = {
    Sun:     { color: "#f5d76e", size: 12 },
    Moon:    { color: "#dcdde8", size: 3.5 },
    Mercury: { color: "#a9a9a9", size: 4 },
    Venus:   { color: "#e8d3a0", size: 6 },
    Earth:   { color: "#5b9bd5", size: 6 },
    Mars:    { color: "#d0582a", size: 5 },
    Jupiter: { color: "#d8a570", size: 10 },
    Saturn:  { color: "#e3c77b", size: 9 },
  };

  const TABLE_ORDER = ["Sun", "Moon", "Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn"];
  const HELIO_RINGS = ["Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn"];
  // Classical (Chaldean) order outward from Earth.
  const GEO_RINGS = ["Moon", "Mercury", "Venus", "Sun", "Mars", "Jupiter", "Saturn"];

  // Earth-centered trails span one synodic period per body — exactly one
  // full retrograde cycle (a year for the Sun, a sidereal month for the Moon).
  const TRAIL_DAYS = {
    Sun: 365.25, Moon: 27.32, Mercury: 115.88, Venus: 583.92,
    Mars: 779.94, Jupiter: 398.88, Saturn: 378.09,
  };

  function elementsAt(p, T) {
    const at = (pair) => pair[0] + pair[1] * T;
    return { a: at(p.a), e: at(p.e), I: at(p.I), L: at(p.L), varpi: at(p.varpi), node: at(p.node) };
  }

  function normalizeRadians(x) {
    x = x % (2 * Math.PI);
    if (x > Math.PI) x -= 2 * Math.PI;
    if (x < -Math.PI) x += 2 * Math.PI;
    return x;
  }

  function normalizeDegrees(x) { return ((x % 360) + 360) % 360; }

  // Kepler's equation M = E - e·sin(E), solved for E by Newton iteration.
  function solveKepler(M, e) {
    let E = M + e * Math.sin(M);
    for (let i = 0; i < 12; i++) {
      const dE = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
      E -= dE;
      if (Math.abs(dE) < 1e-12) break;
    }
    return E;
  }

  // Position in the orbit's own plane (perihelion along +x), rotated into
  // heliocentric ecliptic coordinates. z (distance above/below the ecliptic)
  // is computed but dropped by the 2D view — only x/y are drawn.
  function eclipticFromAnomaly(el, E) {
    const xOrb = el.a * (Math.cos(E) - el.e);
    const yOrb = el.a * Math.sqrt(1 - el.e * el.e) * Math.sin(E);

    const w = (el.varpi - el.node) * DEG; // argument of perihelion
    const O = el.node * DEG;
    const I = el.I * DEG;
    const cw = Math.cos(w), sw = Math.sin(w);
    const cO = Math.cos(O), sO = Math.sin(O);
    const cI = Math.cos(I), sI = Math.sin(I);

    return {
      x: (cw * cO - sw * sO * cI) * xOrb + (-sw * cO - cw * sO * cI) * yOrb,
      y: (cw * sO + sw * cO * cI) * xOrb + (-sw * sO + cw * cO * cI) * yOrb,
      z: (sw * sI) * xOrb + (cw * sI) * yOrb,
    };
  }

  function planetHelio(name, jd) {
    const el = elementsAt(PLANETS[name], centuriesSinceJ2000(jd));
    const M = normalizeRadians((el.L - el.varpi) * DEG);
    return eclipticFromAnomaly(el, solveKepler(M, el.e));
  }

  // ---- Moon ----
  // Paul Schlyter, "How to compute planetary positions": mean lunar orbit
  // plus the twelve largest longitude terms (evection, variation, ...),
  // five latitude terms and two distance terms. Good to a few arcminutes.
  // Its output is referred to the equinox of date; the planets above are in
  // the fixed J2000 frame, so general precession is subtracted to match.
  const EARTH_RADIUS_AU = 6378.14 / 149597870.7;
  const PRECESSION_DEG_PER_CENTURY = 1.39697;

  function moonGeo(jd) {
    const d = jd - 2451543.5; // Schlyter's day 0 = 1999 Dec 31, 0h
    const N = normalizeDegrees(125.1228 - 0.0529538083 * d);
    const i = 5.1454;
    const w = normalizeDegrees(318.0634 + 0.1643573223 * d);
    const a = 60.2666; // Earth radii
    const e = 0.054900;
    const M = normalizeDegrees(115.3654 + 13.0649929509 * d);

    const E = solveKepler(normalizeRadians(M * DEG), e);
    const xv = a * (Math.cos(E) - e);
    const yv = a * Math.sqrt(1 - e * e) * Math.sin(E);
    const v = Math.atan2(yv, xv);
    let r = Math.hypot(xv, yv);

    const Nr = N * DEG, ir = i * DEG, u = v + w * DEG;
    const xh = r * (Math.cos(Nr) * Math.cos(u) - Math.sin(Nr) * Math.sin(u) * Math.cos(ir));
    const yh = r * (Math.sin(Nr) * Math.cos(u) + Math.cos(Nr) * Math.sin(u) * Math.cos(ir));
    const zh = r * Math.sin(u) * Math.sin(ir);
    let lon = Math.atan2(yh, xh) / DEG;
    let lat = Math.atan2(zh, Math.hypot(xh, yh)) / DEG;

    const Ms = normalizeDegrees(356.0470 + 0.9856002585 * d); // Sun's mean anomaly
    const Ls = Ms + 282.9404 + 4.70935e-5 * d;                 // Sun's mean longitude
    const Lm = N + w + M;                                       // Moon's mean longitude
    const Mm = M;
    const D = Lm - Ls;                                          // mean elongation
    const F = Lm - N;                                           // argument of latitude
    const s = (x) => Math.sin(x * DEG);
    const c = (x) => Math.cos(x * DEG);

    lon += -1.274 * s(Mm - 2 * D) + 0.658 * s(2 * D) - 0.186 * s(Ms)
         - 0.059 * s(2 * Mm - 2 * D) - 0.057 * s(Mm - 2 * D + Ms) + 0.053 * s(Mm + 2 * D)
         + 0.046 * s(2 * D - Ms) + 0.041 * s(Mm - Ms) - 0.035 * s(D)
         - 0.032 * s(Mm + Ms) - 0.015 * s(2 * F - 2 * D) + 0.011 * s(Mm - 4 * D);
    lat += -0.173 * s(F - 2 * D) - 0.055 * s(Mm - F - 2 * D) - 0.046 * s(Mm + F - 2 * D)
         + 0.033 * s(F + 2 * D) + 0.017 * s(2 * Mm + F);
    r += -0.58 * c(Mm - 2 * D) - 0.46 * c(2 * D);

    lon -= PRECESSION_DEG_PER_CENTURY * centuriesSinceJ2000(jd);

    const dist = r * EARTH_RADIUS_AU;
    return {
      x: dist * Math.cos(lat * DEG) * Math.cos(lon * DEG),
      y: dist * Math.cos(lat * DEG) * Math.sin(lon * DEG),
      z: dist * Math.sin(lat * DEG),
    };
  }

  // Earth-centered position of any body. Changing reference is a subtraction:
  // the Sun seen from Earth is simply Earth's heliocentric vector reversed.
  function geoPosition(name, jd, earth) {
    earth = earth || planetHelio("Earth", jd);
    if (name === "Moon") return moonGeo(jd);
    if (name === "Sun") return { x: -earth.x, y: -earth.y, z: -earth.z };
    const p = planetHelio(name, jd);
    return { x: p.x - earth.x, y: p.y - earth.y, z: p.z - earth.z };
  }

  function longitudeOf(pos) { return normalizeDegrees(Math.atan2(pos.y, pos.x) / DEG); }

  // ---- Scale ----
  // Angles are always exact; only radial distance is remapped.
  const CX = 500, CY = 500;
  const R_MIN = 50, R_MAX = 470;
  const LOG_RANGE = {
    helio: [0.28, 10.2],   // just inside Mercury's perihelion / outside Saturn's aphelion
    geo:   [0.0022, 11.2], // just inside the Moon's perigee / outside Saturn's farthest from Earth
  };
  const TRUE_OUTER_AU = { helio: 10.2, geo: 11.2 };

  // The Moon's real orbit is ~0.0026 AU — invisible at any planetary scale —
  // so wherever true distance would bury it, it rides a schematic ring.
  function moonSchematicRadius(mode) { return mode === "true" ? 9 : 22; }

  function ringRadius(index, count) {
    return R_MIN + index * (R_MAX - R_MIN) / (count - 1);
  }

  function mapRadius(frame, mode, rAU) {
    if (mode === "log") {
      const [inner, outer] = LOG_RANGE[frame];
      return R_MIN + (R_MAX - R_MIN) * Math.log(rAU / inner) / Math.log(outer / inner);
    }
    return R_MAX * rAU / TRUE_OUTER_AU[frame];
  }

  // Ecliptic longitude 0° (vernal equinox direction) points right; viewed
  // from ecliptic north, so motion is counter-clockwise. SVG y runs down,
  // hence the flip.
  function polar(cx, cy, R, lonDeg) {
    return { x: cx + R * Math.cos(lonDeg * DEG), y: cy - R * Math.sin(lonDeg * DEG) };
  }

  function helioScreen(name, pos, jd, mode) {
    const lon = longitudeOf(pos);
    if (mode === "even") {
      // Each planet gets its own equally spaced ring; eccentricity is kept
      // as a proportional wobble around that ring.
      const a = elementsAt(PLANETS[name], centuriesSinceJ2000(jd)).a;
      return polar(CX, CY, ringRadius(HELIO_RINGS.indexOf(name), HELIO_RINGS.length) * Math.hypot(pos.x, pos.y) / a, lon);
    }
    return polar(CX, CY, mapRadius("helio", mode, Math.hypot(pos.x, pos.y)), lon);
  }

  function geoScreen(name, pos, mode) {
    const lon = longitudeOf(pos);
    if (mode === "even") {
      // Pure wheel: every body on a fixed ring, only direction matters —
      // which is all an Earth observer's sky directly gives.
      return polar(CX, CY, ringRadius(GEO_RINGS.indexOf(name), GEO_RINGS.length), lon);
    }
    if (name === "Moon" && mode === "true") return polar(CX, CY, moonSchematicRadius(mode), lon);
    return polar(CX, CY, mapRadius("geo", mode, Math.hypot(pos.x, pos.y)), lon);
  }

  // ---- SVG setup ----
  const SVG_NS = "http://www.w3.org/2000/svg";
  const svg = document.getElementById("orrery");

  function el(tag, attrs, parent) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    (parent || svg).appendChild(node);
    return node;
  }

  function circlePath(cx, cy, r) {
    return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  }

  const referenceLayer = el("g", { class: "reference" });
  el("line", { x1: CX, y1: CY, x2: CX + R_MAX + 20, y2: CY }, referenceLayer);
  el("text", { x: CX + R_MAX + 24, y: CY - 6, class: "reference-label" }, referenceLayer).textContent = "0°";

  const orbitLayer = el("g", { class: "orbits" });
  const bodyLayer = el("g", { class: "bodies" });

  const nodes = {};
  TABLE_ORDER.forEach((name) => {
    const b = BODIES[name];
    const orbit = el("path", { class: "orbit" }, orbitLayer);
    const g = el("g", { class: "body" }, bodyLayer);
    const dot = el("circle", { r: b.size, fill: b.color, class: name === "Sun" ? "sun" : "" }, g);
    const label = el("text", { class: "body-label" }, g);
    label.textContent = name;
    nodes[name] = { orbit, g, dot, label };
  });

  function placeBody(name, pt, size) {
    const n = nodes[name];
    const r = size || BODIES[name].size;
    n.dot.setAttribute("cx", pt.x);
    n.dot.setAttribute("cy", pt.y);
    n.dot.setAttribute("r", r);
    n.label.setAttribute("x", pt.x + r + 4);
    n.label.setAttribute("y", pt.y - r - 2);
  }

  function setOrbit(name, d, kind) {
    const orbit = nodes[name].orbit;
    orbit.setAttribute("d", d);
    orbit.setAttribute("class", "orbit " + kind);
    orbit.style.stroke = kind === "trail" ? BODIES[name].color : "";
  }

  function helioOrbitPath(name, jd, mode) {
    const SAMPLES = 180;
    const elm = elementsAt(PLANETS[name], centuriesSinceJ2000(jd));
    let d = "";
    for (let s = 0; s <= SAMPLES; s++) {
      const pos = eclipticFromAnomaly(elm, (s / SAMPLES) * 2 * Math.PI);
      const pt = mode === "even"
        ? polar(CX, CY, ringRadius(HELIO_RINGS.indexOf(name), HELIO_RINGS.length) * Math.hypot(pos.x, pos.y) / elm.a, longitudeOf(pos))
        : polar(CX, CY, mapRadius("helio", mode, Math.hypot(pos.x, pos.y)), longitudeOf(pos));
      d += (s === 0 ? "M" : "L") + pt.x.toFixed(2) + " " + pt.y.toFixed(2);
    }
    return d + "Z";
  }

  function geoTrailPath(name, jd, mode) {
    const SAMPLES = 220;
    const span = TRAIL_DAYS[name];
    let d = "";
    for (let s = 0; s <= SAMPLES; s++) {
      const t = jd - span + (s / SAMPLES) * span;
      const pt = geoScreen(name, geoPosition(name, t), mode);
      d += (s === 0 ? "M" : "L") + pt.x.toFixed(2) + " " + pt.y.toFixed(2);
    }
    return d;
  }

  // ---- Readouts ----
  const dateReadout = document.getElementById("dateReadout");
  const validityNote = document.getElementById("validityNote");
  const moonPhase = document.getElementById("moonPhase");
  const table = document.getElementById("positions");
  const tableNote = document.getElementById("tableNote");

  const rows = {};
  TABLE_ORDER.forEach((name) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<th scope="row"><span class="swatch" style="background:${BODIES[name].color}"></span>${name}</th><td></td><td></td><td class="retro"></td>`;
    table.appendChild(tr);
    rows[name] = { tr, lon: tr.children[1], r: tr.children[2], retro: tr.children[3] };
  });

  function pad(n) { return String(n).padStart(2, "0"); }

  function formatLocal(date) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  function describePhase(moonLon, sunLon) {
    const age = normalizeDegrees(moonLon - sunLon); // 0 new, 180 full
    const lit = (1 - Math.cos(age * DEG)) / 2;
    // Principal phases are named only within ~1 day (±12°) of the exact
    // moment; everything between is crescent or gibbous.
    const principal = ["New", "First quarter", "Full", "Last quarter"];
    const between = ["Waxing crescent", "Waxing gibbous", "Waning gibbous", "Waning crescent"];
    const nearest = Math.round(age / 90) % 4;
    const offBy = Math.abs(normalizeDegrees(age - nearest * 90 + 180) - 180);
    const name = offBy <= 12 ? principal[nearest] : between[Math.floor(age / 90)];
    return `Moon: ${name} · ${Math.round(lit * 100)}% lit`;
  }

  // ---- State ----
  let jd = jdFromDate(new Date());
  let frame = "helio";
  let mode = "even";
  let playing = false;
  let direction = 1;
  let daysPerSecond = 1;
  let helioOrbitsDrawn = null; // { key, T } the heliocentric paths were last computed for

  const dateInput = document.getElementById("dateInput");

  function render() {
    const T = centuriesSinceJ2000(jd);
    const earth = planetHelio("Earth", jd);
    const geo = {};
    TABLE_ORDER.forEach((name) => { if (name !== "Earth") geo[name] = geoPosition(name, jd, earth); });

    svg.dataset.frame = frame;

    if (frame === "helio") {
      // Elements drift per century; redraw paths roughly once a simulated year.
      const key = "helio|" + mode;
      if (!helioOrbitsDrawn || helioOrbitsDrawn.key !== key || Math.abs(T - helioOrbitsDrawn.T) > 0.01) {
        HELIO_RINGS.forEach((name) => setOrbit(name, helioOrbitPath(name, jd, mode), "path"));
        setOrbit("Sun", "", "path");
        helioOrbitsDrawn = { key, T };
      }

      placeBody("Sun", { x: CX, y: CY });
      HELIO_RINGS.forEach((name) => {
        const pos = name === "Earth" ? earth : planetHelio(name, jd);
        placeBody(name, helioScreen(name, pos, jd, mode));
      });

      const earthPt = helioScreen("Earth", earth, jd, mode);
      const mr = moonSchematicRadius(mode);
      setOrbit("Moon", circlePath(earthPt.x, earthPt.y, mr), "schematic");
      placeBody("Moon", polar(earthPt.x, earthPt.y, mr, longitudeOf(geo.Moon)));
    } else {
      helioOrbitsDrawn = null;
      placeBody("Earth", { x: CX, y: CY }, 8);
      setOrbit("Earth", "", "path");

      GEO_RINGS.forEach((name) => {
        if (mode === "even") {
          setOrbit(name, circlePath(CX, CY, ringRadius(GEO_RINGS.indexOf(name), GEO_RINGS.length)), "path");
        } else if (name === "Moon" && mode === "true") {
          setOrbit(name, circlePath(CX, CY, moonSchematicRadius(mode)), "schematic");
        } else {
          setOrbit(name, geoTrailPath(name, jd, mode), "trail");
        }
        placeBody(name, geoScreen(name, geo[name], mode), name === "Sun" ? 9 : null);
      });
    }

    // Table: longitude and distance in the current frame. The Moon is always
    // given Earth-centered — its heliocentric longitude is just Earth's.
    TABLE_ORDER.forEach((name) => {
      const row = rows[name];
      const center = frame === "helio" ? "Sun" : "Earth";
      row.tr.hidden = name === center;
      if (row.tr.hidden) return;

      let pos;
      if (frame === "geo" || name === "Moon") pos = geo[name];
      else pos = name === "Earth" ? earth : planetHelio(name, jd);

      row.lon.textContent = longitudeOf(pos).toFixed(2) + "°";
      row.r.textContent = name === "Moon"
        ? Math.round(Math.hypot(pos.x, pos.y, pos.z) / EARTH_RADIUS_AU * 6378.14).toLocaleString() + " km"
        : Math.hypot(pos.x, pos.y, pos.z).toFixed(3) + " AU";

      // Retrograde: apparent longitude moving backward, as seen from Earth.
      let retro = false;
      if (frame === "geo" && name !== "Sun" && name !== "Moon") {
        const before = longitudeOf(geoPosition(name, jd - 0.25));
        retro = normalizeDegrees(longitudeOf(pos) - before + 180) - 180 < 0;
      }
      row.retro.textContent = retro ? "℞" : "";
      row.retro.title = retro ? "Retrograde" : "";
    });

    tableNote.textContent = frame === "helio"
      ? "Sun-centered ecliptic longitude; Moon given Earth-centered. 0° is the vernal-equinox direction."
      : "Earth-centered ecliptic longitude. ℞ = retrograde. 0° is the vernal-equinox direction.";

    moonPhase.textContent = describePhase(longitudeOf(geo.Moon), longitudeOf(geo.Sun));

    const date = dateFromJd(jd);
    dateReadout.textContent = date.toLocaleString(undefined, {
      year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
    });
    if (document.activeElement !== dateInput) dateInput.value = formatLocal(date);

    const year = date.getUTCFullYear();
    validityNote.hidden = year >= VALID_FROM_YEAR && year <= VALID_TO_YEAR;
  }

  // ---- Animation ----
  let lastFrame = null;

  function tick(now) {
    if (!playing) { lastFrame = null; return; }
    if (lastFrame !== null) jd += direction * daysPerSecond * (now - lastFrame) / 1000;
    lastFrame = now;
    render();
    requestAnimationFrame(tick);
  }

  // ---- Controls ----
  const playButton = document.getElementById("play");
  const directionButton = document.getElementById("direction");

  function setPlaying(next) {
    playing = next;
    playButton.textContent = playing ? "Pause" : "Play";
    playButton.setAttribute("aria-pressed", String(playing));
    if (playing) requestAnimationFrame(tick);
  }

  function step(days) {
    jd += days;
    render();
  }

  playButton.addEventListener("click", () => setPlaying(!playing));
  document.getElementById("backDay").addEventListener("click", () => step(-1));
  document.getElementById("backHour").addEventListener("click", () => step(-1 / 24));
  document.getElementById("fwdHour").addEventListener("click", () => step(1 / 24));
  document.getElementById("fwdDay").addEventListener("click", () => step(1));
  document.getElementById("now").addEventListener("click", () => { jd = jdFromDate(new Date()); render(); });

  directionButton.addEventListener("click", () => {
    direction = -direction;
    directionButton.textContent = direction > 0 ? "Forward" : "Reverse";
  });

  document.getElementById("speed").addEventListener("change", (e) => {
    daysPerSecond = Number(e.target.value);
  });

  document.getElementById("scale").addEventListener("change", (e) => {
    mode = e.target.value;
    render();
  });

  document.getElementById("frame").addEventListener("change", (e) => {
    frame = e.target.value;
    render();
  });

  dateInput.addEventListener("change", () => {
    const parsed = new Date(dateInput.value); // datetime-local parses as local time
    if (!isNaN(parsed)) { jd = jdFromDate(parsed); render(); }
  });

  render();

})();
