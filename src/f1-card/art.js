// ── Drivers, teams, tyres and the header's scene ─────────────────────────────
import { rcEsc } from "../shared/helpers.js";
import { f1TeamColor, f1Url } from "./data.js";
import { f1TeamCode, f1TeamLogo } from "./team-logos.js";

// The scenes, drawn for this card and served by jsDelivr from its repository, at the card's version.
export const F1_SCENES = "https://cdn.jsdelivr.net/gh/juju35/ha-f1-card@__VERSION__/scenes/";
// How far right of the card's edge a narrow card lets the scene run, so that its cars show (px).
const F1_SCENE_SHIFT = { grid: 250, race: 240, pit: 190 };

export const f1Scene = (scene, night, wide) => ({
  art: `<div class="scn" style="--src:url(${F1_SCENES}${scene}-${night ? "night" : "day"}.svg);--rx:${wide ? 0 : -F1_SCENE_SHIFT[scene]}px"></div><div class="road"></div>`,
  sky: night ? ["#1b2f52", "#0f1f3d"] : ["#eaf5fe", "#b5dbf6"],
});

// The images that did not load: what the card draws takes their place until the page is loaded again.
export const f1Broken = new Set();
const f1Image = (src, cls) => `<img class="${cls}" data-img src="${rcEsc(src)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">`;

const F1_HELMET =
  '<svg viewBox="0 0 40 40" aria-hidden="true"><path class="hk" d="M7 35Q9 28 20 28T33 35Q27 39 20 39T7 35Z"/><path class="hk" d="M9 22Q8 7 21 7Q32 7 32 20V26Q32 30 27 30H15Q10 30 9 22Z"/><path d="M13 9Q18 6 24 8L22 14Q16 13 11 15Z" fill="#fff" opacity=".75"/><path d="M16 17H32V23Q25 25 17 23Q14 22 14 20T16 17Z" fill="#12151b"/><path d="M18 18.500H28" stroke="#9fd0ff" stroke-width="1.500" stroke-linecap="round" opacity=".8"/></svg>';
// A driver's photo, given by the integration; a helmet in the team's colour without it.
export const f1Face = (d, { photos = true, cls = "" } = {}) => {
  const src = photos && f1Url(d?.photo);
  const img = src && !f1Broken.has(src) ? f1Image(src, "ph") : F1_HELMET;
  return `<span class="hd ${cls}" style="--k:${f1TeamColor(d?.team, d?.color)}">${img}</span>`;
};

// A team's logo; its three letters without it.
export const f1Badge = (team, { logos = true, dark = false, color = null } = {}) => {
  const logo = logos ? f1TeamLogo(team, { dark, size: 64 }) : null;
  const src = logo && [logo.src, logo.fallback].find((u) => !f1Broken.has(u));
  return src ? `<span class="lo">${f1Image(src, "li")}</span>` : `<span class="lo tc" style="--k:${f1TeamColor(team, color)}">${rcEsc(f1TeamCode(team))}</span>`;
};

export const F1_TYRES = { SOFT: ["S", "#ff4d4d"], MEDIUM: ["M", "#f5c542"], HARD: ["H", "#e9ecef"], INTERMEDIATE: ["I", "#43b02a"], WET: ["W", "#2f7fe0"] };
export const f1Compound = (v) => {
  const name = String(v ?? "").toUpperCase();
  return Object.hasOwn(F1_TYRES, name) ? name : null;
};
export const f1Tyre = (compound, title = "") => {
  const [letter, color] = F1_TYRES[f1Compound(compound)] || ["?", "#8b929c"];
  return `<span class="ty" style="--k:${color}"${title ? ` title="${rcEsc(title)}"` : ""}>${letter}</span>`;
};
