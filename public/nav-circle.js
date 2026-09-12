(function () {

  // ---- Canonical angular model (custom unit system) ----
  // A full turn is 390 units, split into 13 equal divisions of 30 units each.
  // All layout math below reasons in this system. The one exception is
  // unitsToRealDegrees(), the single conversion point where the custom
  // convention meets actual screen geometry (SVG still needs real angles
  // to draw anything — the unit convention is a naming choice, not a
  // different geometry).
  const TOTAL_UNITS = 390;
  const DIVISIONS = 13;
  const UNITS_PER_DIVISION = TOTAL_UNITS / DIVISIONS; // 30, exactly

  function unitsToRealDegrees(units) {
    return units * (360 / TOTAL_UNITS); // 360/390 = 12/13
  }

  // 13 destination slots. Only one is live this release (Reading Room).
  // Remaining 12 are placeholders — dashes for now, symbols later.
  const destinations = [
    { name: "Reading", active: true, href: "Reading_Room.html" },
    { name: "—", active: false },
    { name: "—", active: false },
    { name: "—", active: false },
    { name: "—", active: false },
    { name: "—", active: false },
    { name: "—", active: false },
    { name: "Tarot", active: true, href: "tarot.html" },
    { name: "—", active: false },
    { name: "—", active: false },
    { name: "—", active: false },
    { name: "—", active: false },
    { name: "Tree", active: true, href: "tree.html" },
  ];

  const CX = 200, CY = 200;
  // Radius = half the viewBox, i.e. the exact edge of .circle (since the
  // <svg> shares the same box as .circle via .stage). Cap centerline sits
  // ON the border, so caps straddle it — half in, half out.
  const RADIUS = 200;
  const STROKE_WIDTH = 40;
  const GAP_UNITS = 3; // gap between caps, in the same custom unit system

  function polarToCartesian(cx, cy, r, realDegrees) {
    // -90 offset so unit 0 sits at the top (12 o'clock), sweeping clockwise
    const rad = (realDegrees - 90) * (Math.PI / 180);
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  function describeArc(cx, cy, r, startUnits, endUnits) {
    const startDeg = unitsToRealDegrees(startUnits);
    const endDeg = unitsToRealDegrees(endUnits);
    const start = polarToCartesian(cx, cy, r, endDeg);
    const end = polarToCartesian(cx, cy, r, startDeg);
    const sweep = endDeg - startDeg;
    const largeArcFlag = sweep > 180 ? "1" : "0";
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
  }

  const svg = document.getElementById("navRing");
  const ns = "http://www.w3.org/2000/svg";

  destinations.forEach((dest, i) => {
    const startUnits = i * UNITS_PER_DIVISION + GAP_UNITS / 2;
    const endUnits = (i + 1) * UNITS_PER_DIVISION - GAP_UNITS / 2;
    const midUnits = i * UNITS_PER_DIVISION + UNITS_PER_DIVISION / 2;
    const midDeg = unitsToRealDegrees(midUnits);

    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", describeArc(CX, CY, RADIUS, startUnits, endUnits));
    path.setAttribute("stroke-width", STROKE_WIDTH);
    path.classList.add("division-cap", dest.active ? "active" : "inactive");

    if (dest.active) {
      path.setAttribute("tabindex", "0");
      path.setAttribute("role", "button");
      path.setAttribute("aria-label", dest.name);
      path.addEventListener("click", () => {
        if (dest.href) {
          window.location.href = dest.href;
        } else {
          // placeholder navigation — wire to the real route later
          alert("Navigate → " + dest.name);
        }
      });
      path.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          path.dispatchEvent(new Event("click"));
        }
      });
    }
    svg.appendChild(path);

    // label, upright, positioned at the cap's midpoint radius
    const labelPos = polarToCartesian(CX, CY, RADIUS, midDeg);
    const text = document.createElementNS(ns, "text");
    text.setAttribute("x", labelPos.x);
    text.setAttribute("y", labelPos.y);
    text.classList.add("division-label");
    if (!dest.active) text.classList.add("inactive");
    text.textContent = dest.name;
    svg.appendChild(text);
  });

  // ---- wordmark <-> nav ring toggle ----
  const stage = document.getElementById("stage");
  const wordmarkLayer = document.getElementById("wordmarkLayer");
  const navRing = document.getElementById("navRing");
  let open = false;

  function setOpen(next) {
    open = next;
    wordmarkLayer.classList.toggle("hidden", open);
    navRing.classList.toggle("visible", open);
  }

  // Listens on the stage rather than #circle alone — keeps the whole box
  // (circle or ring, whichever is currently showing) responsive to a click
  // without depending on which layer happens to be painted on top.
  stage.addEventListener("click", (e) => {
    if (e.target.classList.contains("division-cap")) return;
    setOpen(!open);
  });

  document.addEventListener("click", (e) => {
    if (open && !e.target.closest(".stage")) setOpen(false);
  });

})();
