// ── Team logos ───────────────────────────────────────────────────────────────
// No sensor gives the address of a team's logo: the list is in team-logos-data.js, refreshed every week in CI.
import { F1_TEAM_ALIASES, F1_TEAM_LOGOS, F1_TEAM_WHITE_LOGOS } from "./team-logos-data.js";

// Drawn instead of a logo that is missing, blocked or turned off.
export const F1_TEAM_CODES = {
  Alpine: "ALP", "Aston Martin": "AMR", Audi: "AUD", Cadillac: "CAD", Ferrari: "FER", Haas: "HAA", "Kick Sauber": "SAU",
  McLaren: "MCL", Mercedes: "MER", "Racing Bulls": "RB", "Red Bull Racing": "RBR", Williams: "WIL",
};

// Dark blue, hard to see on a dark theme: white there, like the black ones of the list.
export const F1_TEAM_WHITE = new Set([...F1_TEAM_WHITE_LOGOS, "Racing Bulls"]);

export const f1TeamKey = (team) => {
  const name = String(team ?? "").toLowerCase().replace(/\s+/g, " ").trim();
  const find = (n) => (Object.hasOwn(F1_TEAM_ALIASES, n) ? F1_TEAM_ALIASES[n] : null);
  return find(name) || find(name.replace(/[^a-z0-9 ]/g, "").trim());
};

// The logo of a team, `size` px wide: the coloured one, or the white one on a dark theme for the teams above, with the
// other as `fallback`. Null for an unknown team: the card then draws `f1TeamCode()`.
export const f1TeamLogo = (team, { dark = true, size = 48 } = {}) => {
  const key = f1TeamKey(team);
  if (!key) return null;
  const white = F1_TEAM_LOGOS[key].replace(/([/,])w_\d+/, `$1w_${size}`).replace(/([/,])h_\d+/, `$1h_${size}`);
  const color = white.replace(/logo(white|light)/, "logo");
  return dark && F1_TEAM_WHITE.has(key) ? { src: white, fallback: color } : { src: color, fallback: white };
};

export const f1TeamCode = (team) =>
  F1_TEAM_CODES[f1TeamKey(team)] || String(team ?? "").replace(/[^\p{L}\p{N}]/gu, "").slice(0, 3).toUpperCase();
