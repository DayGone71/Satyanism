(function () {

  // A sparse scattering of nebulae drifting behind the page like clouds.
  // Each nebula is a cluster of soft, irregular color lobes; the cluster
  // drifts as a whole while its lobes shift slightly against each other, so
  // the shape itself slowly changes. Regenerated on every visit — no two
  // visitors (or visits) see the same sky.

  const PALETTES = [
    ["#3fd0c9", "#2a6fdb", "#9be7ff"], // teal into deep blue
    ["#c04bd8", "#ff6fae", "#6a3cff"], // orchid, rose, violet
    ["#ff9b54", "#ff5e7e", "#ffd27a"], // ember and gold
    ["#48e5a3", "#1ba3a8", "#b6ff9e"], // aurora green
    ["#7b6cff", "#3cc4ff", "#e08cff"], // periwinkle and electric blue
    ["#ff4f6d", "#8f3cff", "#ffb3c7"], // crimson to violet — the homepage's two spectrum ends
  ];

  const NEBULA_COUNT = 6;

  const sky = document.createElement("div");
  sky.className = "sky";
  sky.setAttribute("aria-hidden", "true");
  document.body.prepend(sky);

  const rand = (min, max) => min + Math.random() * (max - min);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  function blobRadius() {
    const p = () => Math.round(rand(30, 70)) + "%";
    return `${p()} ${p()} ${p()} ${p()} / ${p()} ${p()} ${p()} ${p()}`;
  }

  const palettes = PALETTES.slice().sort(() => Math.random() - 0.5);

  for (let n = 0; n < NEBULA_COUNT; n++) {
    const palette = palettes[n % palettes.length];
    const nebula = document.createElement("div");
    nebula.className = "nebula";

    const size = rand(28, 55); // vmax
    const duration = rand(90, 200);
    nebula.style.cssText = [
      `left:${rand(-15, 95)}%`,
      `top:${rand(-15, 95)}%`,
      `width:${size}vmax`,
      `height:${size * rand(0.5, 0.9)}vmax`,
      `opacity:${rand(0.22, 0.4).toFixed(2)}`,
      `--dx:${rand(-14, 14).toFixed(1)}vmax`,
      `--dy:${rand(-10, 10).toFixed(1)}vmax`,
      `--rot:${rand(-25, 25).toFixed(1)}deg`,
      `animation-duration:${duration.toFixed(0)}s`,
      `animation-delay:${(-rand(0, duration)).toFixed(0)}s`,
    ].join(";");

    const lobes = Math.floor(rand(3, 6));
    for (let i = 0; i < lobes; i++) {
      const lobe = document.createElement("div");
      lobe.className = "lobe";
      const w = rand(35, 75), h = rand(30, 70);
      const lobeDuration = rand(40, 110);
      lobe.style.cssText = [
        `left:${rand(0, 100 - w)}%`,
        `top:${rand(0, 100 - h)}%`,
        `width:${w}%`,
        `height:${h}%`,
        `border-radius:${blobRadius()}`,
        // closest-side: the gradient reaches transparent before the lobe's
        // edge, so the irregular border-radius never shows as a hard line.
        `background:radial-gradient(closest-side at ${rand(40, 60)}% ${rand(40, 60)}%, ${pick(palette)} 0%, transparent 100%)`,
        `--bx:${rand(-12, 12).toFixed(1)}%`,
        `--by:${rand(-12, 12).toFixed(1)}%`,
        `--bs:${rand(0.8, 1.25).toFixed(2)}`,
        `animation-duration:${lobeDuration.toFixed(0)}s`,
        `animation-delay:${(-rand(0, lobeDuration)).toFixed(0)}s`,
      ].join(";");
      nebula.appendChild(lobe);
    }

    sky.appendChild(nebula);
  }

})();
