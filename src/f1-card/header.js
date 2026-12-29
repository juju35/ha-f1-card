// ── The header: the circuit laid flat, the start lights, the flag ────────────
import { F1_CIRCUITS } from "./circuits-data.js";
import { f1Curves, f1Projection, f1Round } from "./circuit.js";

export const F1_SKY = { day: ["#f6f8fb", "#dfe5ed"], night: ["#232936", "#151a24"] };
const F1_HEAD_H = 90;
// The drawing's width and the track's box, on a narrow and on a wide card; the box is lower under the lights.
const F1_HEAD = {
  narrow: { w: 262, x: 20, box: [226, 64], lit: [206, 45], step: 20 },
  wide: { w: 420, x: 70, box: [330, 64], lit: [300, 45], step: 24 },
};
// The circuits whose stretches would run into each other this small: a thinner road (a share of the usual one), and a
// turn (degrees) where it opens them. The tests measure every circuit.
const F1_FIT = {
  americas: { turn: -6 }, bahrain: { road: 0.6 }, baku: { road: 0.5 }, hungaroring: { road: 0.85, turn: 21 }, interlagos: { road: 0.5 }, jeddah: { road: 0.5, turn: -18 },
  madring: { road: 0.7 }, miami: { road: 0.6, turn: -9 }, monaco: { road: 0.5 }, sepang: { road: 0.5, turn: 36 }, shanghai: { road: 0.5 }, silverstone: { road: 0.6 },
  spa: { road: 0.8 }, suzuka: { road: 0.5, turn: 15 }, villeneuve: { road: 0.5, turn: 15 }, yas_marina: { road: 0.7 }, zandvoort: { road: 0.5 },
};

// The lights that are on: one more a day over the last five days before the race.
const F1_DAY = 864e5;
export const f1Lights = (start, now) => {
  const left = start == null ? -1 : (start - now) / F1_DAY;
  return left > 0 && left < 6 ? Math.min(5, 6 - Math.floor(left)) : 0;
};

// The flag flying behind the circuit, from the right edge and faded out before the title: chequered, or in the colour of
// the track's flag during a session (its stylesheet's). One group per column of squares, lighter and darker with the folds.
const F1_CLOTH_CELL = 16;
const f1ClothCache = new Map();
export const f1Cloth = (wide, cls = "") => {
  const w = wide ? 512 : 336;
  if (!f1ClothCache.has(wide)) {
    const s = F1_CLOTH_CELL;
    // How far down the wind pushes the cloth, `u` px from the right edge.
    const at = (u, v) => `${f1Round(w - u + v * 0.12)} ${f1Round(v * (1 - 0.0004 * u) + 9 * Math.sin(u / 46) * Math.min(1, u / 120) - 6)}`;
    const patch = (u, a, b) => `M${at(u, a)}L${at(u + s, a)}L${at(u + s, b)}L${at(u, b)}Z`;
    let svg = "";
    for (let c = -1; c * s < w; c++) {
      const u = c * s;
      const fade = Math.min(1, (1 - u / w) ** 0.8) * (0.74 + 0.26 * Math.cos(u / 46));
      let d = "";
      for (let k = -1; k < 7; k++) if ((c + k) % 2) d += patch(u, k * s, (k + 1) * s);
      svg += `<g opacity="${Math.max(0, fade).toFixed(3)}"><path class="ch1" d="${patch(u, -s, 7 * s)}"/><path class="ch2" d="${d}"/></g>`;
    }
    f1ClothCache.set(wide, svg);
  }
  return `<svg class="cloth${cls}" data-k="cloth" viewBox="0 0 ${w} ${F1_HEAD_H}" width="${w}" height="${F1_HEAD_H}" aria-hidden="true">${f1ClothCache.get(wide)}</svg>`;
};

const F1_GLOW = '<defs><radialGradient id="f1-gl"><stop/><stop offset="1" stop-opacity="0"/></radialGradient></defs>';
const f1Rig = (cx, step, lit) => {
  const x = (i) => cx + (i - 2) * step;
  const lamps = [0, 1, 2, 3, 4].map((i) => `<g${i < lit ? ' class="on"' : ""}><rect x="${x(i) - 7.5}" y="6" width="15" height="21" rx="4"/><circle cx="${x(i)}" cy="11.8" r="3.9"/><circle cx="${x(i)}" cy="21.2" r="3.9"/></g>`);
  const glow = [0, 1, 2, 3, 4].slice(0, lit).map((i) => `<circle cx="${x(i)}" cy="16" r="18"/>`);
  return `<g class="rig"><g class="glow">${glow.join("")}</g><path d="M${x(0) - 16} 4.500H${x(4) + 16}"/>${lamps.join("")}</g>`;
};

const f1Chequered = (x, y) => {
  // A start line at the top of the drawing: a shorter pole keeps the flag inside.
  const pole = f1Round(Math.min(23, y - 3));
  let d = "";
  for (let i = 0; i < 15; i++) if (i % 2) d += `M${(i % 5) * 3} ${Math.floor(i / 5) * 3}h3v3h-3z`;
  return `<g class="cf" transform="translate(${x} ${y})"><path d="M0 0V${-pole}"/><g transform="translate(.8 ${-pole}) skewY(6)"><rect width="15" height="9"/><path d="${d}"/></g></g>`;
};

const f1PitSign = (x, y, w) => {
  // Above the start line, or under it when there is no room.
  const v = y > 40 ? y - 27 : y + 27;
  const u = f1Round(Math.min(Math.max(x, 19), w - 19));
  return `<g class="pit"><path d="M${x} ${y}V${v}"/><rect x="${u - 17}" y="${v - 10}" width="34" height="19" rx="4"/><text x="${u}" y="${f1Round(v + 4.3)}">PIT</text></g>`;
};

const f1HeadCache = new Map();
// `id`: the circuit, null for one that is not known · `lit`: the lights on · `pit`: the pits' sign instead of the flag.
// `at`: from the feed's coordinates to the drawing, for the cars.
export const f1Header = (id, { wide = false, lit = 0, pit = false } = {}) => {
  const lights = pit ? 0 : lit;
  const cached = `${id}|${wide}|${lights}|${pit}`;
  if (f1HeadCache.has(cached)) return f1HeadCache.get(cached);
  const s = F1_HEAD[wide ? "wide" : "narrow"];
  const c = id ? F1_CIRCUITS[id] : null;
  const [w, h] = lights ? s.lit : s.box;
  const x0 = s.x + (s.box[0] - w) / 2;
  const y0 = lights ? 32 : 10;
  const { road = 1, turn = 0 } = F1_FIT[id] || {};
  // Under the lights the drawing is smaller, and the road with it.
  const k = f1Round(Math.max(0.45, lights ? road * 0.72 : road) * 100) / 100;
  let svg = lights ? F1_GLOW : "";
  let at = null;
  let start = [x0 + w / 2, 66];
  if (c) {
    const p = f1Projection(c, 0, { w, h, flat: true, turn });
    const top = y0 + (h - p.h) / 2;
    const put = ([x, y]) => [f1Round(x0 + x), f1Round(top + y)];
    at = (x, y) => put(p.at(x / 10, y / 10));
    const [{ d }] = f1Curves(p.pts.map(put), []);
    svg += `<g class="tk${k < 0.65 ? " fine" : ""}" style="--k:${k}">${["sh", "sd", "ed", "as", "li"].map((k) => `<path class="${k}" d="${d}"/>`).join("")}`;
    // Without a start line in the data, the outline's first point.
    const [a, b] = c.sf ? [at(c.sf[0] * 10, c.sf[1] * 10), at(c.sf[2] * 10, c.sf[3] * 10)] : [put(p.pts[0]), put(p.pts[1])];
    start = c.sf ? [f1Round((a[0] + b[0]) / 2), f1Round((a[1] + b[1]) / 2)] : a;
    // Across the road: along the line given, or square to the first stretch.
    const [dx, dy] = c.sf ? [b[0] - a[0], b[1] - a[1]] : [a[1] - b[1], b[0] - a[0]];
    const l = (Math.hypot(dx, dy) || 1) / (2.5 + 2.5 * k);
    const line = `M${f1Round(start[0] - dx / l)} ${f1Round(start[1] - dy / l)}L${f1Round(start[0] + dx / l)} ${f1Round(start[1] + dy / l)}`;
    svg += `<path class="s1" d="${line}"/><path class="s2" d="${line}"/></g>`;
  }
  if (lights) svg += f1Rig(x0 + w / 2, s.step, lights);
  else svg += pit ? f1PitSign(...start, s.w) : f1Chequered(...start);
  const out = { svg, at, w: s.w, h: F1_HEAD_H, road: 9.4 * k };
  f1HeadCache.set(cached, out);
  return out;
};
