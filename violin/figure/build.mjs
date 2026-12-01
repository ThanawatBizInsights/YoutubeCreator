// Builds the violin figure once, then writes:
//   violin.html             the Anatomy card (standalone page, light theme, calm idle tour of the parts)
//   violin-layers.json      the same SVG layers, highlight paths, anchors and model for the Remotion video
// Usage: node build.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "./kit/iso-kit.mjs";
import { buildViolin, VIOLIN_CSS, W, H } from "./geometry.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const v = buildViolin();

const PARTS = [
  { id: "pegs", label: "Tuning pegs" },
  { id: "fingerboard", label: "Fingerboard" },
  { id: "strings", label: "Four strings" },
  { id: "bridge", label: "Bridge" },
  { id: "fholes", label: "f-holes" },
];

const glow = (id) => {
  const paths = id === "strings" ? Object.values(v.hl.strings).map((d) => `<path class="v-hl-line" d="${d}"/>`) : v.hl[id].map((d) => `<path d="${d}"/>`);
  return `<g class="v-hl" data-hl="${id}" filter="url(#v-ring)">${paths.join("")}</g>`;
};
const defs = `<defs><filter id="v-ring" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="3" result="d"/><feComposite in="d" in2="SourceAlpha" operator="out" result="ring"/><feFlood flood-color="#ffb21a"/><feComposite in2="ring" operator="in"/></filter></defs>`;

const svg = k.figureSvg({
  width: W,
  height: H,
  label: "A full-size violin lying on a display stand, drawn in isometric view: scroll and pegbox with four tuning pegs, neck and black fingerboard with four green finger tapes, four strings over a maple bridge standing on the f-hole notches, two f-holes, tailpiece with fine tuners, and a chinrest. The parts are highlighted one at a time.",
  body: [defs, ...v.layers.map((l) => l.svg), ...PARTS.map((p) => glow(p.id))],
});

const page = k.pageHtml({
  title: "Meet Your Violin",
  theme: "light",
  width: 980,
  body: k.plateHtml({
    fig: "Fig 1",
    title: "Meet Your Violin",
    hint: "hover to pause the tour",
    readout: PARTS[0].label,
    keys: [
      { mark: "raised", label: "violin, 4/4 proportions" },
      { mark: "flat", label: "display stand" },
      { mark: "lit", label: "part being shown" },
    ],
    caption: "The pegs tune the four strings (G, D, A, E). The bridge stands on the f-hole notches and passes the strings' vibration into the top plate; the sound post under its E-side foot carries it to the back.",
    body: `<div class="iso-stage" tabindex="0" role="img" aria-label="Violin parts tour">${svg}</div>`,
  }),
  script: `
const parts = ${JSON.stringify(PARTS)};
const stage = document.querySelector(".iso-stage");
const readout = document.querySelector("[data-readout]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
let i = 0, paused = false;
const show = (n) => { document.querySelectorAll(".v-hl").forEach((g) => g.toggleAttribute("data-on", g.dataset.hl === parts[n].id)); readout.textContent = parts[n].label; };
show(0);
if (!still.matches) setInterval(() => { if (!paused) { i = (i + 1) % parts.length; show(i); } }, 2600);
stage.addEventListener("pointerenter", () => (paused = true));
stage.addEventListener("pointerleave", () => (paused = false));
`,
}).replace("</style>", `${VIOLIN_CSS}
.v-hl{opacity:0;transition:opacity .6s var(--anatomy-ease);fill:#000}
.v-hl[data-on]{opacity:1}
.v-hl-line{fill:none;stroke:#000;stroke-width:5px}
</style>`);

writeFileSync(join(HERE, "violin.html"), page);

const out = join(HERE, "..", "..", "balena", "remotion", "src", "violin");
mkdirSync(out, { recursive: true });
writeFileSync(
  join(out, "violin-layers.json"),
  JSON.stringify({ width: W, height: H, P: v.P, css: k.ISO_CSS + VIOLIN_CSS, layers: v.layers, hl: v.hl, anchors: v.anchors, bow: v.bow, model: v.model }),
);
console.log(`layers ${v.layers.length}, paths ${(svg.match(/<path/g) || []).length}, solids ${(svg.match(/iso-solid/g) || []).length}`);
