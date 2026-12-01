// Meet Your Violin: isometric violin on a display stand, built with the Anatomy kit.
// World units are millimetres of a full-size (4/4) violin: x runs along the instrument from the
// tail end of the body (x = 0) to the scroll (x = 593), y across it (-y = bass/G side, far from the
// viewer; +y = treble/E side, near), z up. Proportions: body 356, upper/C/lower bouts 168/112/208,
// neck 130 (body edge to nut), fingerboard 270, string length 327, bridge on the f-hole notches
// 195 from the top edge of the body (Yamaha Musical Instrument Guide: "the cross of the f shape marks
// the position of the bridge"). Pegs from the nut: E (treble), G (bass), A (treble), D (bass).
import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";

export const W = 1920;
export const H = 1080;
const AZIMUTH = 52;
const ELEVATION = 40;

// ---------------------------------------------------------------- the model (single source of truth)
export const M = {
  body: { length: 356, lower: 208, waist: 107, upper: 168 },
  zBack: 40, // underside of the back plate (the violin rests on the cradles)
  ribs: [44, 74],
  T: 78, // top surface of the top plate (arching drawn as shading)
  bridgeX: 161, // 195 from the top edge of the body
  fbEnd: 216, // fingerboard end over the body
  nutX: 487,
  scroll: { x: 573, z: 66, r: 18, half: 10.5 },
  tapes: [2, 4, 5, 7], // semitones above the open string (photo: four green finger tapes)
  pegs: [
    { name: "E", x: 500, side: 1 },
    { name: "G", x: 513, side: -1 },
    { name: "A", x: 527, side: 1 },
    { name: "D", x: 541, side: -1 },
  ],
  strings: [
    { name: "G", bridgeY: -17, nutY: -8.25, tailY: -15.6, width: 2.7 },
    { name: "D", bridgeY: -5.67, nutY: -2.75, tailY: -5.2, width: 2.3 },
    { name: "A", bridgeY: 5.67, nutY: 2.75, tailY: 5.2, width: 2.0 },
    { name: "E", bridgeY: 17, nutY: 8.25, tailY: 15.6, width: 1.6 },
  ],
  bow: { x: 186, hairLength: 650 },
};
const T = M.T;
const bridgeTop = (y) => 30.6 - 2.4 * (y / 17) ** 2; // height of the bridge crown above the top plate
const fbTop = (x) => 99.1 + ((x - M.fbEnd) * (81.6 - 99.1)) / (M.nutX - 1 - M.fbEnd); // fingerboard surface
const fbHalf = (x) => 21 + ((x - M.fbEnd) * (12 - 21)) / (M.nutX - 1 - M.fbEnd);
const NUT_Z = 82.6;

/** A string's 3D anchor points: tailpiece -> bridge crown -> nut -> peg shaft. */
export function stringPoints(s) {
  const peg = M.pegs.find((p) => p.name === s.name);
  return {
    tail: [110, s.tailY, T + 13.4],
    bridge: [M.bridgeX, s.bridgeY, T + bridgeTop(s.bridgeY)],
    nut: [M.nutX + 1, s.nutY, NUT_Z],
    peg: [peg.x, peg.side * 3.5, pegZ(peg.x) + 2.5],
  };
}
const pegZ = (x) => 68 - (x - 500) * 0.1;
const pegboxHalf = (x) => 11.5 + ((x - 489) * (10 - 11.5)) / (560 - 489);

// ---------------------------------------------------------------- outline of the body (half, y >= 0)
const HALF = [
  // lower bout: tail centre -> lower corner tip
  [[0, 0], [2.5, 30], [12, 60], [33, 86], [68, 102], [104, 103], [127, 97], [142, 92], [150, 93.5]],
  // C-bout: lower corner -> upper corner
  [[150, 93.5], [146.5, 85], [151, 71], [165, 59.5], [186, 53.5], [205, 57.5], [218, 68.5], [222, 79], [219.5, 87.5]],
  // upper bout: upper corner -> neck end
  [[219.5, 87.5], [228, 82.5], [250, 81.5], [284, 84], [312, 79.5], [334, 66], [348, 46], [355, 22], [356, 0]],
];
function catmull(points, per = 10) {
  const out = [];
  const p = [points[0], ...points, points[points.length - 1]];
  for (let i = 1; i < p.length - 2; i++) {
    const [p0, p1, p2, p3] = [p[i - 1], p[i], p[i + 1], p[i + 2]];
    for (let j = 0; j < per; j++) {
      const t = j / per, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3)));
    }
  }
  out.push(points[points.length - 1]);
  return out;
}
const halfOutline = HALF.flatMap((seg, i) => (i ? catmull(seg).slice(1) : catmull(seg)));
/** Full outline, counter-clockwise seen from above. */
export const OUTLINE = [...halfOutline, ...halfOutline.slice(1, -1).reverse().map(([x, y]) => [x, -y])].reverse();
const signedArea = (ring) => ring.reduce((a, [x1, y1], i) => { const [x2, y2] = ring[(i + 1) % ring.length]; return a + x1 * y2 - x2 * y1; }, 0) / 2;
function offsetRing(ring, by) {
  // positive `by` moves inward for a counter-clockwise ring
  const n = ring.length, ccw = signedArea(ring) > 0;
  return ring.map((pt, i) => {
    const a = ring[(i - 1 + n) % n], b = ring[(i + 1) % n];
    let tx = b[0] - a[0], ty = b[1] - a[1];
    const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const [nx, ny] = ccw ? [-ty, tx] : [ty, -tx]; // inward normal
    return [pt[0] + nx * by, pt[1] + ny * by];
  });
}
function chaikin(ring, n = 3) {
  let r = ring;
  for (let it = 0; it < n; it++) r = r.flatMap((p, i) => { const q = r[(i + 1) % r.length]; return [[0.75 * p[0] + 0.25 * q[0], 0.75 * p[1] + 0.25 * q[1]], [0.25 * p[0] + 0.75 * q[0], 0.25 * p[1] + 0.75 * q[1]]]; });
  return r;
}
const SOFT = chaikin(OUTLINE.filter((_, i) => i % 2 === 0));
function chordsAtY(ring, y) {
  const xs = [];
  for (let i = 0; i < ring.length; i++) {
    const [x1, y1] = ring[i], [x2, y2] = ring[(i + 1) % ring.length];
    if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) xs.push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1));
  }
  xs.sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i + 1 < xs.length; i += 2) out.push([xs[i], xs[i + 1]]);
  return out;
}

// ---------------------------------------------------------------- f-holes (in the top plane)
function fHole(side) {
  const bez = (t, a, b, c, d) => [0, 1].map((i) => (1 - t) ** 3 * a[i] + 3 * (1 - t) ** 2 * t * b[i] + 3 * (1 - t) * t * t * c[i] + t ** 3 * d[i]);
  const A = [127.5, 50], B = [151, 52.5], C = [173, 19], D = [197.5, 22.5];
  const left = [], right = [];
  const N = 28;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const p = bez(t, A, B, C, D), q = bez(Math.min(1, t + 0.01), A, B, C, D), r = bez(Math.max(0, t - 0.01), A, B, C, D);
    let tx = q[0] - r[0], ty = q[1] - r[1]; const l = Math.hypot(tx, ty); tx /= l; ty /= l;
    const w = 1.3 + 2.3 * Math.sin(Math.PI * t) ** 0.8;
    left.push([p[0] - ty * w, p[1] + tx * w]);
    right.push([p[0] + ty * w, p[1] - tx * w]);
  }
  const stem = [...left, ...right.reverse()];
  const circ = (cx, cy, r, n = 28) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i / n) * 2 * Math.PI), cy + r * Math.sin((i / n) * 2 * Math.PI)]);
  // wings: small flares where the stem meets each eye
  const lowerWing = [[129, 50.5], [134.5, 47.5], [138, 53], [133, 54.5]];
  const upperWing = [[196, 21], [190.5, 23.5], [186, 18.5], [191, 17]];
  const shapes = [stem, circ(126.5, 51, 5.1), circ(198.5, 21.5, 4.2)];
  const mid = bez(0.5, A, B, C, D);
  const notch = (dir) => {
    const t = bez(0.52, A, B, C, D), s = bez(0.48, A, B, C, D);
    let tx = t[0] - s[0], ty = t[1] - s[1]; const l = Math.hypot(tx, ty); tx /= l; ty /= l;
    const w = 3.4;
    return [[mid[0] - ty * w * dir, mid[1] + tx * w * dir], [mid[0] - ty * (w + 2.4) * dir, mid[1] + tx * (w + 2.4) * dir]];
  };
  const flip = (pts) => pts.map(([x, y]) => [x, y * side]);
  return { shapes: shapes.map(flip), notches: [notch(1), notch(-1)].map(flip), centre: [mid[0], mid[1] * side], lowerEye: [126.5, 51 * side], upperEye: [198.5, 21.5 * side] };
}

// ---------------------------------------------------------------- generic polyhedra (lofts and prisms)
export function makeKit(P) {
  const { sinA, cosA, sinE, cosE } = k.cameraOf(P);
  const VIEW = [cosA * cosE, sinA * cosE, sinE];
  const L = [-sinA, cosA];
  const at = (p) => k.iso(p, P);
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const newell = (pts) => {
    let x = 0, y = 0, z = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      x += (a[1] - b[1]) * (a[2] + b[2]); y += (a[2] - b[2]) * (a[0] + b[0]); z += (a[0] - b[0]) * (a[1] + b[1]);
    }
    return [x, y, z];
  };
  const area2 = (pts) => pts.reduce((a, [x1, y1], i) => { const [x2, y2] = pts[(i + 1) % pts.length]; return a + x1 * y2 - x2 * y1; }, 0);
  const pathOf = (pts) => k.pathOf(area2(pts) < 0 ? [...pts].reverse() : pts, true);
  const key = (p) => p.map((v) => v.toFixed(3)).join(",");

  /** Draw a closed polyhedron given faces as lists of 3D points with outward normals (CCW from outside). */
  function solid(faces, { crease = 28 } = {}) {
    const info = faces.map((pts) => {
      const n = newell(pts); const len = Math.hypot(...n) || 1;
      const nn = n.map((v) => v / len);
      const c = pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length, s[2] + p[2] / pts.length], [0, 0, 0]);
      return { pts, n: nn, c, visible: nn[0] * VIEW[0] + nn[1] * VIEW[1] + nn[2] * VIEW[2] > 1e-6 };
    });
    const edges = new Map();
    info.forEach((f, fi) => f.pts.forEach((p, i) => {
      const q = f.pts[(i + 1) % f.pts.length];
      const id = [key(p), key(q)].sort().join("|");
      if (!edges.has(id)) edges.set(id, { a: p, b: q, faces: [] });
      edges.get(id).faces.push(fi);
    }));
    const vis = info.filter((f) => f.visible).sort((a, b) => k.depthOf(a.c, P) - k.depthOf(b.c, P));
    const shades = [[], [], [], []], tops = [], fills = [];
    for (const f of vis) {
      const scr = f.pts.map(at);
      fills.push(pathOf(scr));
      if (f.n[2] > 0.5) tops.push(pathOf(scr));
      else {
        const h = Math.hypot(f.n[0], f.n[1]) || 1;
        const lit = ((f.n[0] / h) * L[0] + (f.n[1] / h) * L[1] + 1) / 2;
        shades[Math.min(3, Math.max(0, Math.floor(lit * 4)))].push(pathOf(scr));
      }
    }
    const outline = [], creases = [];
    for (const e of edges.values()) {
      const v = e.faces.map((fi) => info[fi].visible);
      const seg = k.pathOf([at(e.a), at(e.b)]);
      if (v.length === 1 ? v[0] : v[0] !== v[1]) outline.push(seg);
      else if (v.length === 2 && v[0] && v[1]) {
        const [n1, n2] = e.faces.map((fi) => info[fi].n);
        const ang = (Math.acos(Math.max(-1, Math.min(1, n1[0] * n2[0] + n1[1] * n2[1] + n1[2] * n2[2]))) * 180) / Math.PI;
        if (ang > crease) creases.push(seg);
      }
    }
    return { fill: fills.join(""), outline: outline.join(""), crease: creases.join(""), top: tops.join(""), shades: shades.map((s) => s.join("")) };
  }

  /** Loft between two rings of 3D points (same count, same winding). Orientation fixed by the centroid. */
  function loft(ringA, ringB, opts) {
    const n = ringA.length;
    const all = [...ringA, ...ringB];
    const cen = all.reduce((s, p) => [s[0] + p[0] / all.length, s[1] + p[1] / all.length, s[2] + p[2] / all.length], [0, 0, 0]);
    const orient = (pts) => {
      const nrm = newell(pts);
      const c = pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length, s[2] + p[2] / pts.length], [0, 0, 0]);
      const d = sub(c, cen);
      return nrm[0] * d[0] + nrm[1] * d[1] + nrm[2] * d[2] < 0 ? [...pts].reverse() : pts;
    };
    const faces = [orient([...ringA]), orient([...ringB])];
    for (let i = 0; i < n; i++) faces.push(orient([ringA[i], ringA[(i + 1) % n], ringB[(i + 1) % n], ringB[i]]));
    return solid(faces, opts);
  }

  /** Prism of a (possibly concave) polygon in the y-z plane, extruded along x from x0 to x1. */
  function prismX(ringYZ, x0, x1, zBase = 0) {
    const ring = signedArea(ringYZ) > 0 ? ringYZ : [...ringYZ].reverse(); // CCW in (y, z)
    const P3 = (x, [y, z]) => [x, y, z + zBase];
    const faces = [];
    // +x cap (normal +x): CCW seen from +x in (y,z) with y to the left... looking from +x towards -x,
    // +y points left, so a CCW (y,z) ring appears clockwise: reverse it for the +x cap.
    const capAt = (x, sign) => { const f = ring.map((p) => P3(x, p)); return newell(f)[0] * sign < 0 ? f.reverse() : f; };
    faces.push(capAt(x1, 1));
    faces.push(capAt(x0, -1));
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length];
      // outward normal of edge a->b in a CCW ring is (db, -da) in (y,z)
      faces.push([P3(x0, a), P3(x1, a), P3(x1, b), P3(x0, b)]);
    }
    // make every side face outward using the 2D rule
    return solid(faces.map((f, i) => {
      if (i < 2) return f;
      const a = ring[i - 2], b = ring[(i - 1) % ring.length];
      const out = [b[1] - a[1], -(b[0] - a[0])];
      const nrm = newell(f);
      return nrm[1] * out[0] + nrm[2] * out[1] < 0 ? [...f].reverse() : f;
    }), { crease: 50 });
  }
  return { solid, loft, prismX, at, VIEW, pathOf };
}

// ---------------------------------------------------------------- the build
export function buildViolin() {
  // fit the stand and the violin (not the bow) into the frame, leaving room for labels and captions
  const fitPts = [
    ...k.boxCorners({ x: -40, y: -122, w: 675, d: 244 }, -26, 0),
    [593, 0, 88], [513, -50, 68], [541, -50, 64], [500, 50, 68], [0, 0, 120],
  ];
  const P = k.fitProjection(fitPts, W, H, { pad: 0, azimuth: AZIMUTH, elevation: ELEVATION });
  // keep the figure inside a 1500 x 640 box centred slightly below the middle
  const fitW = 1600, fitH = 730;
  const flat = fitPts.map((p) => k.iso(p, { ...P, origin: [0, 0], scale: 1 }));
  const xs = flat.map((p) => p[0]), ys = flat.map((p) => p[1]);
  const sc = Math.min(fitW / (Math.max(...xs) - Math.min(...xs)), fitH / (Math.max(...ys) - Math.min(...ys)));
  P.scale = sc;
  P.origin = [W / 2 - ((Math.min(...xs) + Math.max(...xs)) / 2) * sc, 575 - ((Math.min(...ys) + Math.max(...ys)) / 2) * sc];

  const K = makeKit(P);
  const at = K.at;
  const S = (paths, style) => k.solidSvg(paths, style);
  const Ln = (d, style) => k.lineSvg(d, style);
  const D = (pts, style) => k.dotsSvg(pts, style);
  const ring3 = (ring, z) => ring.map(([x, y]) => [x, y, z]);
  const poly = (pts3, cls) => `<path class="${cls}" d="${K.pathOf(pts3.map(at))}"/>`;
  const layers = [];
  const hl = {};
  const anchors = {};
  const add = (id, svg, cls = "") => layers.push({ id, svg: `<g data-part="${id}"${cls ? ` class="${cls}"` : ""}>${svg}</g>` });

  // ------------------------------------------------------------ stand
  {
    const base = { x: -40, y: -122, w: 675, d: 244, r: 16 };
    const out = [`<path class="iso-halo" d="${k.haloOf(base, -26, 26, P)}"/>`];
    const feet = k.corners(base, 30).sort((a, b) => k.depthOf([...a, 0], P) - k.depthOf([...b, 0], P));
    for (const [x, y] of feet) {
      out.push(S(k.cylinder(x, y, 14, -26, 3, P, 32), { tone: "lo" }));
      out.push(S(k.cylinder(x, y, 11, -23, 7, P, 32), { tone: "mid" }));
    }
    out.push(S(k.slabOf(base, -16, 16, P, 10, 1.4), { tone: "mid" }));
    out.push(Ln(k.planOutline(k.insetPlan(base, 9), 0, P, 10), { tone: "lo" }));
    const screws = k.corners(base, 18);
    out.push(Ln(screws.map(([x, y]) => k.ring(x, y, 4, 0, P, 18)).join(""), { tone: "lo" }));
    out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 1.1 }));
    // ruler strip along the near edge, 10 mm ticks, every 50 mm a long one
    const strip = { x: -5, y: 101, w: 610, d: 10, r: 1.5 };
    out.push(S(k.slabOf(strip, 0, 0.8, P, 3), { tone: "lo", crease: "none" }));
    const ticks = k.topTicks(0, 600, 10, 5, strip.y, 0.8, [3.4, strip.d], P);
    out.push(Ln(ticks.minor, { tone: "lo" }), Ln(ticks.major, { tone: "mid" }));
    // engraved label plate
    const plate = { x: 520, y: 52, w: 70, d: 34, r: 3 };
    out.push(S(k.slabOf(plate, 0, 1.6, P, 4, 0.6), { tone: "mid" }));
    for (const ry of [plate.y + 21, plate.y + 26]) out.push(Ln(k.lineOnTop([plate.x + 8, ry], [plate.x + plate.w - 8, ry], 1.6, P), { tone: "faint", free: true }));
    out.push(k.faceTextSvg(k.topMatrix([plate.x + plate.w / 2, plate.y + 13], 1.6, P, "x"), "VIOLIN", { size: 8.5, tone: "mid", anchor: "middle" }));
    out.push(D([[plate.x + 5, plate.y + 5], [plate.x + plate.w - 5, plate.y + 5], [plate.x + 5, plate.y + plate.d - 5], [plate.x + plate.w - 5, plate.y + plate.d - 5]].map(([x, y]) => at([x, y, 1.6])), { size: 0.9 }));
    // cradle posts: two under the lower bout, a yoke under the neck
    const posts = [[95, -60], [95, 60]];
    for (const [x, y] of posts) {
      out.push(S(k.cylinder(x, y, 13, 0, 3, P, 32), { tone: "mid" }));
      out.push(S(k.cylinder(x, y, 7.5, 3, M.zBack - 6, P, 28), { tone: "mid", crease: "none" }));
      out.push(Ln(k.sideArc(x, y, 7.5, 14, P, 20), { tone: "faint" }));
      out.push(S(k.cylinder(x, y, 11, M.zBack - 3, 3, P, 32), { tone: "lo" }));
    }
    const yokeX = 432;
    out.push(S(k.cylinder(yokeX, 0, 13, 0, 3, P, 32), { tone: "mid" }));
    out.push(S(k.cylinder(yokeX, 0, 7, 3, 42, P, 28), { tone: "mid", crease: "none" }));
    out.push(Ln(k.sideArc(yokeX, 0, 7, 18, P, 20), { tone: "faint" }));
    out.push(S(k.slabOf({ x: yokeX - 9, y: -19, w: 18, d: 38, r: 3 }, 45, 5.4, P, 4, 0.5), { tone: "lo" }));
    add("stand", out.join(""), "v-stand");
  }

  // ------------------------------------------------------------ end button (behind the body at the tail)
  {
    const F = G.frameAlong([2.5, 0, 59], [-1, 0, 0]);
    add("endbutton", S(G.solidOf([[0, 6], [2.5, 6], [3, 4.4], [6, 4.4], [7.5, 4.1, 1], [9.5, 3, 1], [10.6, 1.4]], F, P), { tone: "hi" }), "v-ebony");
  }

  // ------------------------------------------------------------ body: back, ribs, top
  {
    const out = [];
    out.push(S(k.extrude(OUTLINE, M.zBack, 4, P, { convex: false }), { tone: "hi" }));
    out.push(S(k.extrude(offsetRing(SOFT, 2.5), M.ribs[0], M.ribs[1] - M.ribs[0], P, { convex: false }), { tone: "hi" }));
    out.push(S(k.extrude(OUTLINE, M.ribs[1], T - M.ribs[1], P, { convex: false }), { tone: "hi" }));
    add("body", out.join(""), "v-wood");
    hl.body = [k.extrude(OUTLINE, M.zBack, T - M.zBack, P, { convex: false }).fill];
  }

  // ------------------------------------------------------------ top plate details: arching light, grain, purfling, f-holes
  const holes = [fHole(1), fHole(-1)];
  {
    const out = [];
    const arch1 = offsetRing(SOFT, 16), arch2 = offsetRing(SOFT, 38);
    out.push(`<g class="v-arch">${poly(ring3(arch1, T), "v-arch-1")}${poly(ring3(arch2, T), "v-arch-2")}</g>`);
    const inner = offsetRing(SOFT, 5.2);
    const grain = [];
    for (let y = -96; y <= 96; y += 6.5) for (const [x1, x2] of chordsAtY(inner, y)) if (x2 - x1 > 4) grain.push(k.lineOnTop([x1, y], [x2, y], T, P));
    out.push(Ln(grain.join(""), { tone: "faint", className: "v-grain" }));
    out.push(Ln(k.onTop(offsetRing(SOFT, 3.6), T, P, true), { tone: "mid", className: "v-purfling" }));
    out.push(Ln(k.onTop(inner, T, P, true), { tone: "mid", className: "v-purfling" }));
    // f-holes: cavities in the top plate, with the notches that mark the bridge line
    const fh = [];
    for (const h of holes) {
      fh.push(h.shapes.map((s) => poly(ring3(s, T), "v-hole")).join(""));
      fh.push(Ln(h.notches.map((n) => k.onTop(n, T, P)).join(""), { tone: "hi", className: "v-notch" }));
    }
    out.push(`<g data-part="fholes">${fh.join("")}</g>`);
    add("top", out.join(""), "v-wood");
    hl.fholes = holes.flatMap((h) => h.shapes.map((s) => K.pathOf(ring3(s, T).map(at))));
    anchors.fholes = at([holes[0].centre[0] + 2, holes[0].centre[1], T]);
    anchors.fholesFar = at([holes[1].centre[0] + 2, holes[1].centre[1], T]);
  }

  // ------------------------------------------------------------ chinrest (bass side, over the tail)
  {
    const out = [];
    const cup = Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return [38 + 32 * Math.cos(a), -52 + 36 * Math.sin(a)]; });
    for (const [x, y] of [[14, -30], [30, -76]]) out.push(S(k.cylinder(x, y, 5, T, 7, P, 20), { tone: "hi" }));
    out.push(S(k.extrude(cup, T + 7, 4.5, P, { bevel: 1.2 }), { tone: "hi" }));
    out.push(poly(ring3(offsetRing(cup, 8), T + 11.5), "v-cup"));
    out.push(Ln(k.onTop(offsetRing(cup, 8), T + 11.5, P, true), { tone: "faint" }));
    add("chinrest", out.join(""), "v-ebony");
  }

  // ------------------------------------------------------------ saddle, tailgut, tailpiece, fine tuners
  {
    const out = [];
    const box = (x0, x1, y, z0, z1) => K.loft(
      [[x0, -y, z0], [x0, y, z0], [x0, y, z1], [x0, -y, z1]],
      [[x1, -y, z0], [x1, y, z0], [x1, y, z1], [x1, -y, z1]]);
    out.push(S(box(-0.5, 6, 17, T - 0.5, T + 4.6), { tone: "hi" }));
    // tailpiece: a tapered loft from the tail end to the bridge end, crowned on top
    const sect = (x, half, z0, z1) => {
      const pts = [[x, -half + 1.5, z0], [x, half - 1.5, z0], [x, half, z0 + 2]];
      for (let i = 0; i <= 6; i++) { const y = half - (2 * half * i) / 6; pts.push([x, y, z1 - 2.2 * (y / half) ** 2]); }
      pts.push([x, -half, z0 + 2]);
      return pts;
    };
    out.push(S(K.loft(sect(8, 9, T + 2.6, T + 7.4), sect(116, 20.5, T + 6.4, T + 13)), { tone: "hi" }));
    // tailgut over the saddle to the end button
    out.push(Ln([-4.5, 4.5].map((y) => k.pathOf([[8.5, y * 0.8, T + 4.2], [3, y, T + 4.8], [-0.5, y, T + 2], [-1.5, y * 0.7, 61.5]].map(at))).join(""), { tone: "hi", className: "v-gut" }));
    add("tailpiece", out.join(""), "v-ebony");
    const tun = [];
    for (const s of M.strings) {
      const y = s.tailY;
      tun.push(S(k.cylinder(103, y, 2.1, T + 11.2, 4.2, P, 18), { tone: "hi" }));
      tun.push(S(k.cylinder(103, y, 3.1, T + 15.4, 1.3, P, 22, 0.3), { tone: "hi" }));
      tun.push(D([at([103, y, T + 16.7])], { size: 0.9, tone: "hi" }));
    }
    add("tuners", tun.join(""), "v-metal");
  }

  // ------------------------------------------------------------ bridge (maple, on the f-hole notches)
  {
    const zt = (y) => bridgeTop(y);
    const ring = [
      [-21, 0], [-12, 0], [-12, 1.2], [-9, 2.6], [-5, 3.5], [0, 3.8], [5, 3.5], [9, 2.6], [12, 1.2], [12, 0], [21, 0], [21, 1.8], [18.6, 3.4],
      [16.4, 7], [15.2, 11], [15.4, 15], [16.8, 19], [18.8, 23], [20.6, 26.2], [20.5, zt(20.5)],
      ...[17, 11, 5.67, 0, -5.67, -11, -17].map((y) => [y, zt(y)]),
      [-20.5, zt(-20.5)], [-20.6, 26.2], [-18.8, 23], [-16.8, 19], [-15.4, 15], [-15.2, 11], [-16.4, 7], [-18.6, 3.4], [-21, 1.8],
    ];
    const x0 = M.bridgeX - 1.6, x1 = M.bridgeX + 1.6;
    const paths = K.prismX(ring, x0, x1, T);
    // cut-outs on the visible face: the heart and the two kidneys (the wood of the top plate shows through)
    const face = (pts) => pts.map(([y, z]) => [x1, y, T + z]);
    const heart = Array.from({ length: 40 }, (_, i) => { const t = (i / 40) * Math.PI * 2; return [0.21 * 16 * Math.sin(t) ** 3, 12.6 + 0.21 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; });
    const kidney = (cy) => Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return [cy + 3 * Math.cos(a) * Math.sign(cy), 19.6 + 1.25 * Math.sin(a) + 0.35 * Math.cos(a)]; });
    const cuts = [heart, kidney(9.6), kidney(-9.6)].map((c) => poly(face(c), "v-cut")).join("");
    add("bridge", S(paths, { tone: "hi", inner: cuts }), "v-maple");
    hl.bridge = [paths.fill];
    anchors.bridge = at([x1, 13, T + 21]);
    anchors.bridgeBase = at([M.bridgeX, 0, T]);
  }

  // ------------------------------------------------------------ neck, fingerboard, tapes, nut
  {
    const neckSect = (x, half, top, depth) => Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * Math.PI; return [x, half * Math.cos(a), top - depth * Math.sin(a)]; });
    const neck = K.loft(neckSect(350, 13.5, fbTop(350) - 6, fbTop(350) - 6 - 42), neckSect(486, 10.5, fbTop(486) - 6, fbTop(486) - 6 - 56));
    add("neck", S(neck, { tone: "hi" }), "v-wood");
    const fbSect = (x) => {
      const h = fbHalf(x), top = fbTop(x), bot = top - 6;
      const pts = [[x, -h + 1, bot], [x, h - 1, bot], [x, h, bot + 1.2]];
      for (let i = 0; i <= 8; i++) { const y = h - (2 * h * i) / 8; pts.push([x, y, top + 1.2 - 1.2 * (y / h) ** 2]); }
      pts.push([x, -h, bot + 1.2]);
      return pts;
    };
    const fb = K.loft(fbSect(M.fbEnd), fbSect(M.nutX - 1));
    const out = [S(fb, { tone: "hi" })];
    // finger tapes at 2, 4, 5 and 7 semitones along the 327 mm string (the photo's four green tapes)
    const L = M.nutX + 1 - M.bridgeX;
    const tapes = [];
    for (const n of M.tapes) {
      const x = M.nutX + 1 - L * (1 - 2 ** (-n / 12));
      const band = (dx) => { const xx = x + dx, h = fbHalf(xx); return Array.from({ length: 9 }, (_, i) => { const y = -h + (2 * h * i) / 8; return [xx, y, fbTop(xx) + 1.2 - 1.2 * (y / h) ** 2 + 0.15]; }); };
      const a = band(-1.6), b = band(1.6);
      const h0 = fbHalf(x - 1.6), h1 = fbHalf(x + 1.6);
      tapes.push(poly([...a, ...b.reverse()], "v-tape"));
      tapes.push(poly([[x - 1.6, h0, fbTop(x - 1.6) + 0.15], [x + 1.6, h1, fbTop(x + 1.6) + 0.15], [x + 1.6, h1, fbTop(x + 1.6) - 4.8], [x - 1.6, h0, fbTop(x - 1.6) - 4.8]], "v-tape v-tape-side"));
    }
    out.push(`<g class="v-tapes">${tapes.join("")}</g>`);
    const nut = K.loft(
      [[M.nutX - 1, -12, 75.6], [M.nutX - 1, 12, 75.6], [M.nutX - 1, 12, NUT_Z - 1], [M.nutX - 1, 0, NUT_Z], [M.nutX - 1, -12, NUT_Z - 1]],
      [[M.nutX + 3, -11.8, 75.6], [M.nutX + 3, 11.8, 75.6], [M.nutX + 3, 11.8, NUT_Z - 1.6], [M.nutX + 3, 0, NUT_Z - 0.6], [M.nutX + 3, -11.8, NUT_Z - 1.6]]);
    out.push(S(nut, { tone: "hi" }));
    add("fingerboard", out.join(""), "v-ebony");
    hl.fingerboard = [fb.fill];
    anchors.fingerboard = at([330, 15.5, fbTop(330) + 0.5]);
    M.fingerTips = M.tapes.map((n) => { const x = M.nutX + 1 - L * (1 - 2 ** (-n / 12)); return { x, n }; });
  }

  // ------------------------------------------------------------ strings over the body and fingerboard
  const strings = M.strings.map((s) => ({ ...s, ...stringPoints(s) }));
  const stringSvg = (s, which = "main") => {
    const pts = which === "main" ? [s.tail, s.bridge, s.nut] : [s.nut, s.peg];
    const d = k.pathOf(pts.map(at));
    return `<g class="v-string" data-string="${s.name}"><path class="v-string-under" d="${d}" style="stroke-width:${s.width + 1.6}px"/><path class="v-string-core" d="${d}" style="stroke-width:${s.width}px"/></g>`;
  };

  // ------------------------------------------------------------ head: far pegs, pegbox, near pegs, scroll
  const pegSolid = (p) => {
    const wall = pegboxHalf(p.x);
    const F = G.frameAlong([p.x, p.side * wall, pegZ(p.x)], [0, p.side, 0]);
    const head = S(G.solidOf([[0, 4.3], [3, 4.3], [3.6, 3.1], [7, 3.1], [8, 4.8], [10, 8, 1], [14, 9.6, 1], [19, 9.2, 1], [23, 7, 1], [25.5, 4.6], [26.6, 4.6], [27.4, 3.2]], F, P), { tone: "hi" });
    const fin = S(G.sphereOf(G.pointOf(F, 29.4, 0, 0), 2.3, P), { tone: "hi" });
    const T2 = G.frameAlong([p.x, -p.side * wall, pegZ(p.x)], [0, -p.side, 0]);
    const tip = S(G.disc(0, 3.4, 2.5, T2, P), { tone: "hi" });
    const headFill = G.solidOf([[0, 4.3], [3, 4.3], [3.6, 3.1], [7, 3.1], [8, 4.8], [10, 8, 1], [14, 9.6, 1], [19, 9.2, 1], [23, 7, 1], [25.5, 4.6], [26.6, 4.6], [27.4, 3.2]], F, P).fill;
    return { head: head + fin, tip, fill: headFill, centre: at(G.pointOf(F, 15, 0, 0)) };
  };
  const pegs = Object.fromEntries(M.pegs.map((p) => [p.name, pegSolid(p)]));
  hl.pegs = M.pegs.map((p) => pegs[p.name].fill);
  anchors.pegs = pegs.A.centre;
  anchors.pegCentres = Object.fromEntries(M.pegs.map((p) => [p.name, pegs[p.name].centre]));

  {
    // far (bass-side) peg heads, plus the tips of the near pegs poking out of the far wall
    add("pegsFar", M.pegs.filter((p) => p.side < 0).map((p) => pegs[p.name].head).join("") + M.pegs.filter((p) => p.side > 0).map((p) => pegs[p.name].tip).join(""), "v-ebony");
  }

  // main strings drawn now: they pass over the bridge and the fingerboard, and under nothing
  add("strings", strings.filter((s) => s.name !== "A").map((s) => stringSvg(s)).join(""), "v-strings");
  add("stringA", stringSvg(strings.find((s) => s.name === "A")), "v-strings");
  hl.strings = Object.fromEntries(strings.map((s) => [s.name, k.pathOf([s.tail, s.bridge, s.nut].map(at))]));
  anchors.strings = Object.fromEntries(strings.map((s) => {
    const x = 250, t = (x - M.bridgeX) / (s.nut[0] - M.bridgeX);
    return [s.name, at([x, s.bridge[1] + t * (s.nut[1] - s.bridge[1]), s.bridge[2] + t * (s.nut[2] - s.bridge[2])])];
  }));

  {
    const out = [];
    const sect = (x, half, z0, z1) => [[x, -half + 2, z0], [x, half - 2, z0], [x, half, z0 + 3], [x, half, z1], [x, -half, z1], [x, -half, z0 + 3]];
    const box = K.loft(sect(489, 11.5, 55, 81), sect(560, 10, 51, 77.5));
    out.push(S(box, { tone: "hi" }));
    // the open pegbox: a dark cavity on top, strings run down into it to the peg shafts
    const cav = [[493, -8.6, 80.8], [556, -7.4, 77.8], [556, 7.4, 77.8], [493, 8.6, 80.8]];
    out.push(poly(cav, "v-cavity"));
    out.push(Ln(k.pathOf(cav.map(at), true), { tone: "hi" }));
    // peg shafts across the cavity
    out.push(strings.map((s) => stringSvg(s, "head")).join(""));
    add("pegbox", out.join(""), "v-wood");
  }
  {
    // scroll: a turned volute seen from the treble side
    const { x, z, r, half } = M.scroll;
    const F = G.frameAlong([x, -half, z], [0, 1, 0]);
    const out = [S(G.disc(0, 2 * half, r, F, P), { tone: "hi" }), S(G.disc(2 * half, 2 * half + 1.8, 9.5, G.frameAlong([x + 2.2, -half, z - 1.2], [0, 1, 0]), P), { tone: "hi" })];
    const spiral = [];
    for (let i = 0; i <= 120; i++) {
      const th = (i / 120) * Math.PI * 2.35;
      const rr = (r - 1.6) * Math.exp(-0.21 * th);
      spiral.push(at([x + rr * Math.cos(th + 0.5), half, z + rr * Math.sin(th + 0.5)]));
    }
    out.push(Ln(k.pathOf(spiral), { tone: "hi", free: "end" }));
    const last = spiral[spiral.length - 1];
    out.push(D([last], { size: 2.4, tone: "hi" }));
    out.push(Ln(k.pathOf(Array.from({ length: 49 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return at([x + (r - 1.6) * Math.cos(a), half, z + (r - 1.6) * Math.sin(a)]); })), { tone: "mid" }));
    add("scroll", out.join(""), "v-wood");
  }
  add("pegsNear", M.pegs.filter((p) => p.side > 0).map((p) => pegs[p.name].head).join("") + M.pegs.filter((p) => p.side < 0).map((p) => pegs[p.name].tip).join(""), "v-ebony");

  // ------------------------------------------------------------ bow (built at rest; the video slides it along y)
  const bow = (() => {
    const zc = strings[2].bridge[2] - ((M.bow.x - M.bridgeX) / (strings[2].nut[0] - M.bridgeX)) * (strings[2].bridge[2] - strings[2].nut[2]) + 0.25;
    const yf = 0; // frog end of the hair at y = 0; the video translates the whole bow
    const x = M.bow.x;
    const len = M.bow.hairLength;
    const gap = (u) => 15 - 11 * Math.sin((Math.PI * Math.min(u, len)) / len) * 0.9 + (u > len * 0.85 ? (u - len * 0.85) * 0.03 : 0);
    const stickR = (u) => 4.2 - 1.6 * (u / len);
    const oct = (u) => Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; const rr = stickR(u); return [x + rr * Math.cos(a), yf - u, zc + 1 + gap(u) + rr * Math.sin(a)]; });
    const out = [];
    // hair ribbon
    const hair = k.slabOf({ x: x - 5, y: yf - len, w: 10, d: len - 6, r: 0.5 }, zc, 0.8, P, 2);
    // head (tip): drawn first (farthest)
    const head = K.loft(
      [[x - 3.4, yf - len - 1, zc], [x + 3.4, yf - len - 1, zc], [x + 3.4, yf - len - 1, zc + 1 + gap(len) + 3], [x - 3.4, yf - len - 1, zc + 1 + gap(len) + 3]],
      [[x - 3.4, yf - len - 13, zc + 2], [x + 3.4, yf - len - 13, zc + 2], [x + 3.4, yf - len - 13, zc + 1 + gap(len) + 7], [x - 3.4, yf - len - 13, zc + 1 + gap(len) + 7]]);
    out.push(`<g class="v-ebony">${S(head, { tone: "hi" })}</g>`);
    const stick = [];
    const us = Array.from({ length: 27 }, (_, i) => len + 6 - (i * (len + 36)) / 26);
    for (let i = 0; i + 1 < us.length; i++) stick.push(S(K.loft(oct(us[i]), oct(us[i + 1])), { tone: "hi", crease: "none" }));
    out.push(`<g class="v-hair">${S(hair, { tone: "hi", crease: "none" })}</g>`);
    out.push(`<g class="v-stick">${stick.join("")}</g>`);
    // frog with its pearl eye, ferrule and the screw button
    const frog = K.loft(
      [[x - 6, yf + 2, zc - 0.5], [x + 6, yf + 2, zc - 0.5], [x + 6, yf + 2, zc + 13], [x - 6, yf + 2, zc + 13]],
      [[x - 6, yf + 46, zc + 2], [x + 6, yf + 46, zc + 2], [x + 6, yf + 46, zc + 13], [x - 6, yf + 46, zc + 13]]);
    out.push(`<g class="v-ebony">${S(frog, { tone: "hi" })}</g>`);
    out.push(`<g class="v-metal">${S(K.loft([[x - 6.2, yf + 1, zc - 0.8], [x + 6.2, yf + 1, zc - 0.8], [x + 6.2, yf + 1, zc + 4], [x - 6.2, yf + 1, zc + 4]], [[x - 6.2, yf + 7, zc - 0.5], [x + 6.2, yf + 7, zc - 0.5], [x + 6.2, yf + 7, zc + 4.3], [x - 6.2, yf + 7, zc + 4.3]]), { tone: "hi" })}</g>`);
    out.push(`<circle class="v-pearl" cx="${at([x + 6, yf + 24, zc + 7])[0].toFixed(1)}" cy="${at([x + 6, yf + 24, zc + 7])[1].toFixed(1)}" r="3.2"/>`);
    const FB = G.frameAlong([x, yf + 30, zc + 1 + gap(-30)], [0, 1, 0]);
    out.push(`<g class="v-metal">${S(G.disc(0, 6, 4.4, FB, P), { tone: "hi" })}</g>`);
    out.push(`<g class="v-ebony">${S(G.solidOf([[6, 4.2], [14, 4.2], [16, 3, 1], [17.5, 0.6]], FB, P), { tone: "hi" })}</g>`);
    return { svg: out.join(""), zc };
  })();

  // vibration helpers for the video
  const plane = (z) => { const o = at([0, 0, z]), ex = at([1, 0, z]), ey = at([0, 1, z]); return [ex[0] - o[0], ex[1] - o[1], ey[0] - o[0], ey[1] - o[1], o[0], o[1]]; };
  const unitY = k.axisVector(P, [0, 1, 0]), unitZ = k.axisVector(P, [0, 0, 1]);

  return {
    P, layers, hl, anchors, bow,
    model: {
      T, bridgeX: M.bridgeX, outline: OUTLINE.map(([x, y]) => [+x.toFixed(2), +y.toFixed(2)]),
      topMatrix: plane(T), unitY, unitZ,
      strings: strings.map((s) => ({ name: s.name, tail: s.tail, bridge: s.bridge, nut: s.nut, peg: s.peg, width: s.width })),
      fholes: holes.map((h) => ({ centre: h.centre, upperEye: h.upperEye, lowerEye: h.lowerEye })),
      bridgeFeet: [[M.bridgeX, -16.5, T], [M.bridgeX, 16.5, T]],
      soundPost: [M.bridgeX - 3, 13.5, T],
      fingerTips: M.fingerTips,
      bowX: M.bow.x,
      fbTop: [M.fbEnd, fbTop(M.fbEnd), M.nutX - 1, fbTop(M.nutX - 1)],
    },
  };
}

export const VIOLIN_CSS = `
.v-wood{--anatomy-paper:#8c3d19;--anatomy-face:#9e4820;--anatomy-top:#b55a26;--anatomy-shade-0:#5a250d;--anatomy-shade-1:#6a2d11;--anatomy-shade-2:#7a3515;--anatomy-shade-3:#8b3e19;--anatomy-hi:#3a1505;--anatomy-mid:#4f1e09;--anatomy-lo:#6e2f12;--anatomy-faint:#a65123;--anatomy-lit:#2a0e02}
.v-wood[data-part="top"] .v-grain{stroke:#c36a33;stroke-width:calc(var(--anatomy-weight)*.8)}
.v-wood[data-part="top"] .v-purfling{stroke:#3b1708}
.v-arch-1{fill:#c46a30;opacity:.45;filter:blur(14px)}
.v-arch-2{fill:#d98944;opacity:.42;filter:blur(18px)}
.v-hole{fill:#24100a;stroke:none}
.v-ebony{--anatomy-paper:#24201d;--anatomy-face:#2c2723;--anatomy-top:#3d3631;--anatomy-shade-0:#141210;--anatomy-shade-1:#1a1715;--anatomy-shade-2:#211d1a;--anatomy-shade-3:#29241f;--anatomy-hi:#0c0a09;--anatomy-mid:#4a433d;--anatomy-lo:#3a342f;--anatomy-faint:#5a524b}
.v-cup{fill:#2f2a26;stroke:none}
.v-maple{--anatomy-paper:#e4c288;--anatomy-face:#ecd09d;--anatomy-top:#f3dcaf;--anatomy-shade-0:#b48e56;--anatomy-shade-1:#c39d64;--anatomy-shade-2:#d1ac73;--anatomy-shade-3:#ddb982;--anatomy-hi:#6a4719;--anatomy-mid:#8d6a34;--anatomy-lo:#a5834c;--anatomy-faint:#c9a466}
.v-cut{fill:#6b2c10;stroke:#6a4719;stroke-width:var(--anatomy-weight)}
.v-metal{--anatomy-paper:#c9cacc;--anatomy-face:#dcdde0;--anatomy-top:#eeeff1;--anatomy-shade-0:#8e9095;--anatomy-shade-1:#a3a5aa;--anatomy-shade-2:#b7b9bd;--anatomy-shade-3:#c9cbcf;--anatomy-hi:#4a4c50;--anatomy-mid:#6c6e73;--anatomy-lo:#8d8f94;--anatomy-faint:#b0b2b6}
.v-tape{fill:#7fd36b;stroke:#3f8d32;stroke-width:calc(var(--anatomy-weight)*.8)}
.v-tape-side{fill:#5fb24d}
.v-cavity{fill:#1e0c05;stroke:none}
.v-shaft{stroke:#4a433d}
.v-string-under{fill:none;stroke:#3a2a1f;stroke-linecap:round;vector-effect:non-scaling-stroke;opacity:.55}
.v-string-core{fill:none;stroke:#f1ede4;stroke-linecap:round;vector-effect:non-scaling-stroke}
.v-string[data-string="E"] .v-string-core{stroke:#fbfbfb}
.v-hair{--anatomy-paper:#efe6d2;--anatomy-top:#f7f1e3;--anatomy-shade-0:#d9ccb0;--anatomy-shade-1:#e0d4ba;--anatomy-shade-2:#e7dcc4;--anatomy-shade-3:#eee4cf;--anatomy-hi:#9c8f74}
.v-stick{--anatomy-paper:#7a3314;--anatomy-top:#94451f;--anatomy-shade-0:#4e1f09;--anatomy-shade-1:#5d260c;--anatomy-shade-2:#6d2e10;--anatomy-shade-3:#7e3614;--anatomy-hi:#2e1004}
.v-pearl{fill:#f5f2ea;stroke:#6c6e73;stroke-width:var(--anatomy-weight);vector-effect:non-scaling-stroke}
.v-gut{stroke-width:calc(var(--anatomy-weight)*2.2)}
`;
