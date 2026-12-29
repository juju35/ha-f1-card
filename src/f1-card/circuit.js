// ── The circuit ──────────────────────────────────────────────────────────────
import { rcEsc } from "../shared/helpers.js";
import { F1_CIRCUITS } from "./circuits-data.js";

const F1_MAP_W = 480;
export const f1Round = (v) => Math.round(v * 10) / 10;

// A circuit by its name (`bahrain`) or by its number in the live feed.
export const f1CircuitId = (id, key) => {
  if (key != null) for (const [name, c] of Object.entries(F1_CIRCUITS)) if (c.key === String(key)) return name;
  return Object.hasOwn(F1_CIRCUITS, id) ? id : null;
};
// Has its corners and sectors, not the outline alone.
export const f1CircuitDetailed = (id) => !!F1_CIRCUITS[id]?.tn;

// Metres to the drawing: turned as on television, `pad` px left around for the labels. `flat`: laid flat, as seen from the
// side, by what fills the frame; `turn`: degrees more.
export const f1Projection = (c, pad, { w = F1_MAP_W, h = 270, flat = false, turn: more = 0 } = {}) => {
  const a = ((c.rot + more) * Math.PI) / 180;
  const turned = (x, y) => [x * Math.cos(a) - y * Math.sin(a), -(x * Math.sin(a) + y * Math.cos(a))];
  let tilt = 1;
  if (flat) {
    const all = [];
    for (let i = 0; i < c.pts.length; i += 2) all.push(turned(c.pts[i], c.pts[i + 1]));
    const span = (k) => Math.max(...all.map((p) => p[k])) - Math.min(...all.map((p) => p[k]));
    tilt = Math.min(1, Math.max(0.38, (h / w) * (span(0) / span(1))));
  }
  const turn = (x, y) => {
    const [u, v] = turned(x, y);
    return [u, v * tilt];
  };
  const pts = [];
  for (let i = 0; i < c.pts.length; i += 2) pts.push(turn(c.pts[i], c.pts[i + 1]));
  const [x0, x1, y0, y1] = [Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[1]))];
  const k = Math.min((w - 2 * pad) / (x1 - x0), h / (y1 - y0));
  const left = (w - (x1 - x0) * k) / 2;
  const at = (x, y) => {
    const [u, v] = turn(x, y);
    return [f1Round(left + (u - x0) * k), f1Round(pad + (v - y0) * k)];
  };
  return { at, h: Math.round((y1 - y0) * k + 2 * pad), pts: pts.map(([u, v]) => [left + (u - x0) * k, pad + (v - y0) * k]) };
};

// A closed curve through the points (Catmull-Rom), cut at the lines given: one path per part.
export const f1Curves = (pts, cuts) => {
  const n = pts.length;
  const p = (i) => pts[((i % n) + n) % n];
  const near = ([x, y]) => pts.reduce((best, q, i) => (Math.hypot(q[0] - x, q[1] - y) < Math.hypot(pts[best][0] - x, pts[best][1] - y) ? i : best), 0);
  const from = cuts.length ? cuts.map(near) : [0];
  return from.map((a, k) => {
    let b = from[(k + 1) % from.length];
    if (b <= a) b += n;
    let d = `M${f1Round(p(a)[0])} ${f1Round(p(a)[1])}`;
    for (let i = a; i < b; i++) {
      const [q0, q1, q2, q3] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
      d += `C${f1Round(q1[0] + (q2[0] - q0[0]) / 6)} ${f1Round(q1[1] + (q2[1] - q0[1]) / 6)} ${f1Round(q2[0] - (q3[0] - q1[0]) / 6)} ${f1Round(q2[1] - (q3[1] - q1[1]) / 6)} ${f1Round(q2[0])} ${f1Round(q2[1])}`;
    }
    return { d, mid: p(Math.round((a + b) / 2)) };
  });
};

// Finds each label a place: as near its point as possible, clear of the track and of the labels already there.
const f1Placer = (track, height) => {
  const dots = track.flatMap((q, i) => {
    const r = track[(i + 1) % track.length];
    return [0, 0.25, 0.5, 0.75].map((f) => [q[0] + (r[0] - q[0]) * f, q[1] + (r[1] - q[1]) * f]);
  });
  const boxes = [];
  return ([x, y], w, h, min, max) => {
    let best = null;
    for (let r = min; r <= max; r += 6) {
      for (let k = 0; k < 24; k++) {
        const cx = x + Math.cos((k * Math.PI) / 12) * (r + w / 2 - h / 2);
        const cy = y + Math.sin((k * Math.PI) / 12) * r;
        if (cx - w / 2 < 2 || cx + w / 2 > F1_MAP_W - 2 || cy - h / 2 < 2 || cy + h / 2 > height - 2) continue;
        const hits = (px, py, m) => Math.abs(px - cx) < w / 2 + m && Math.abs(py - cy) < h / 2 + m;
        const cost = r + dots.reduce((s, q) => s + (hits(q[0], q[1], 6) ? 60 : 0), 0) + boxes.reduce((s, b) => s + (Math.abs(b[0] - cx) < (b[2] + w) / 2 + 2 && Math.abs(b[1] - cy) < (b[3] + h) / 2 + 2 ? 400 : 0), 0);
        if (!best || cost < best[0]) best = [cost, cx, cy];
      }
    }
    const [, cx, cy] = best || [0, x, y];
    boxes.push([cx, cy, w, h]);
    return [f1Round(cx), f1Round(cy)];
  };
};

// The panels of the straight mode (`SM A1 N`: where it opens with a normal grip) and of the overtake (`OT D`, `OT A`).
const f1Zones = (c, t) =>
  (c.zones || []).flatMap(([label, x, y]) => {
    const sm = /^SM A(\d+) N$/.exec(label);
    if (sm) return [{ x, y, cls: "sm", text: t("map_straight", { n: sm[1] }) }];
    if (label === "OT D") return [{ x, y, cls: "ot", text: t("map_detection") }];
    return label === "OT A" ? [{ x, y, cls: "ot", text: t("map_overtake") }] : [];
  });

const f1MapCache = new Map();
// The circuit as an SVG: `labels` adds the corners, the sectors, the speed trap and the panels.
export const f1Map = (id, { labels = false, lang = "", t = (k) => k } = {}) => {
  const texts = t("map_sector", { n: 1 });
  const cached = `${id}|${labels}|${lang}|${texts}`;
  if (f1MapCache.has(cached)) return f1MapCache.get(cached);
  const c = F1_CIRCUITS[id];
  const { at, h, pts } = f1Projection(c, labels && c.tn ? 48 : 16);
  const mid = ([a, b, x, y]) => at((a + x) / 2, (b + y) / 2);
  const parts = f1Curves(pts, c.sf && c.sec ? [mid(c.sf), ...c.sec.map(mid)] : []);
  const road = parts.map((p) => `<path d="${p.d}"/>`).join("");
  let svg = `<g class="rd">${road}</g><g class="ln">${parts.map((p, i) => `<path class="${parts.length > 1 ? `s${i + 1}` : "s0"}" d="${p.d}"/>`).join("")}</g>`;
  if (c.sf) {
    const [[x0, y0], [x1, y1]] = [at(c.sf[0], c.sf[1]), at(c.sf[2], c.sf[3])];
    const l = Math.hypot(x1 - x0, y1 - y0) || 1;
    const [mx, my, ux, uy] = [(x0 + x1) / 2, (y0 + y1) / 2, ((x1 - x0) / l) * 9, ((y1 - y0) / l) * 9];
    const line = `M${f1Round(mx - ux)} ${f1Round(my - uy)}L${f1Round(mx + ux)} ${f1Round(my + uy)}`;
    svg += `<path class="fl" d="${line}"/><path class="fl2" d="${line}"/>`;
  }
  if (labels && c.tn) {
    const place = f1Placer(pts, h);
    const width = (s) => s.length * 6 + 12;
    for (const [n, x, y] of c.tn) {
      const [u, v] = place(at(x, y), 16, 16, 15, 27);
      svg += `<circle class="tn" cx="${u}" cy="${v}" r="8"/><text class="tx" x="${u}" y="${f1Round(v + 3.4)}">${rcEsc(n)}</text>`;
    }
    const signs = [...f1Zones(c, t), ...(c.trap ? [{ x: c.trap[0], y: c.trap[1], cls: "tp", text: t("map_trap") }] : [])].map((s) => {
      const p = at(s.x, s.y);
      const w = width(s.text);
      return { ...s, p, w, q: place(p, w, 17, 24, 84) };
    });
    svg += signs.map((s) => `<path class="ld ${s.cls}" d="M${s.p[0]} ${s.p[1]}L${s.q[0]} ${s.q[1]}"/>`).join("");
    svg += signs.map((s) => `<g class="sg ${s.cls}"><circle cx="${s.p[0]}" cy="${s.p[1]}" r="4"/><rect x="${f1Round(s.q[0] - s.w / 2)}" y="${f1Round(s.q[1] - 8.5)}" width="${s.w}" height="17" rx="4"/><text x="${s.q[0]}" y="${f1Round(s.q[1] + 3.6)}">${rcEsc(s.text)}</text></g>`).join("");
    parts.forEach((p, i) => {
      const s = t("map_sector", { n: i + 1 });
      const [u, v] = place(p.mid, width(s), 12, 16, 60);
      svg += `<text class="sc s${i + 1}" x="${u}" y="${f1Round(v + 3.6)}">${rcEsc(s)}</text>`;
    });
  }
  const out = { svg, h, w: F1_MAP_W, at: (x, y) => at(x / 10, y / 10) };
  f1MapCache.set(cached, out);
  return out;
};
