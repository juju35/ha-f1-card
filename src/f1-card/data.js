// ── F1 Sensor's entities ─────────────────────────────────────────────────────
import { f1TeamKey } from "./team-logos.js";

// The entities of the F1 Sensor integration, by their domain and translation key (`sensor.next_race`), whatever they were
// renamed to. With several entries: that of `config.device`, else the first.
export const f1Entities = (hass, config) => {
  const entryOf = (device) => hass.devices?.[device]?.primary_config_entry || hass.devices?.[device]?.config_entries?.[0] || "";
  const groups = new Map();
  for (const [id, e] of Object.entries(hass.entities || {})) {
    if (e.platform !== "f1_sensor" || !e.translation_key) continue;
    const entry = entryOf(e.device_id);
    if (!groups.has(entry)) groups.set(entry, {});
    groups.get(entry)[`${id.split(".")[0]}.${e.translation_key}`] ??= id;
  }
  if (groups.size) return (config.device && groups.get(entryOf(config.device))) || groups.values().next().value;
  // No registry (an old Home Assistant, a demo): the default entity ids.
  const out = {};
  for (const id of Object.keys(hass.states || {})) {
    const m = /^(\w+)\.f1_(\w+)$/.exec(id);
    if (m) out[`${m[1]}.${m[2]}`] = id;
  }
  return out;
};

export const F1_NONE = new Set(["unavailable", "unknown", "none", ""]);

// A number out of a state or an attribute, or null.
export const f1Num = (v) => {
  if (v == null || v === "" || typeof v === "boolean") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

export const f1Time = (v) => {
  const t = typeof v === "string" ? Date.parse(v) : Number.NaN;
  return Number.isFinite(t) ? t : null;
};

export const f1List = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : []);

export const f1Color = (v) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(v ?? ""));
  return m ? `#${m[1].toLowerCase()}` : null;
};

// Only an https address goes in the page.
export const f1Url = (v) => (typeof v === "string" && /^https:\/\/[^\s"'<>\\]+$/.test(v) ? v : null);

// A team's colour before the live feed gives it.
const F1_TEAM_COLORS = {
  Alpine: "#1f9fd6", "Aston Martin": "#229971", Audi: "#f50537", Cadillac: "#909090", Ferrari: "#e8343f", Haas: "#9c9fa2",
  "Kick Sauber": "#01c00e", McLaren: "#f47600", Mercedes: "#12bfa6", "Racing Bulls": "#6c98ff", "Red Bull Racing": "#4781d7",
  Williams: "#1868db",
};
export const f1TeamColor = (team, given) => f1Color(given) || F1_TEAM_COLORS[f1TeamKey(team)] || "#8b929c";

// Everyone, by their three-letter code: the name, the team, its colour, the car's number and the photo's address.
export const f1Drivers = (list, standings, positions) => {
  const out = new Map();
  const put = (code, d) => {
    if (!code) return;
    const old = out.get(code) || { code };
    for (const [k, v] of Object.entries(d)) if (v) old[k] ??= String(v);
    out.set(code, old);
  };
  for (const d of f1List(list)) put(d.tla, { name: d.name, last: d.last_name, team: d.team, color: f1Color(d.team_color), number: d.racing_number, photo: f1Url(d.headshot_small) || f1Url(d.headshot_large) });
  for (const s of f1List(standings)) {
    const d = s.Driver || {};
    put(d.code, { name: [d.givenName, d.familyName].filter(Boolean).join(" "), last: d.familyName, team: s.Constructors?.at?.(-1)?.name, number: d.permanentNumber });
  }
  for (const d of f1List(positions)) put(d.tla, { name: d.name, team: d.team, color: f1Color(d.team_color), number: d.racing_number });
  for (const d of out.values()) d.last ||= d.name?.split(" ").at(-1) || d.code;
  return out;
};

// The sessions of the weekend that have a date: their key, their start and their start at the circuit.
const F1_SESSIONS = ["first_practice", "second_practice", "third_practice", "sprint_qualifying", "sprint", "qualifying", "race"];
export const f1Sessions = (race) =>
  F1_SESSIONS.map((key) => ({ key, t: f1Time(race[`${key}_start_utc`]) ?? f1Time(race[`${key}_start`]) }))
    .filter((s) => s.t != null)
    .sort((a, b) => a.t - b.t);

// How long a session lasts at most (min), to know the next one.
const F1_LASTS = { race: 180, sprint: 60, qualifying: 75, sprint_qualifying: 60 };
export const f1Next = (sessions, now) => sessions.find((s) => now < s.t + (F1_LASTS[s.key] || 65) * 6e4) || null;

// The session names of the live feed (`Practice 1`, `Sprint Shootout`…).
export const f1SessionKey = (name) => {
  const n = String(name ?? "").toLowerCase();
  if (/practice\s*1/.test(n)) return "first_practice";
  if (/practice\s*2/.test(n)) return "second_practice";
  if (/practice\s*3/.test(n)) return "third_practice";
  if (/sprint.*(qualifying|shootout)/.test(n)) return "sprint_qualifying";
  if (/qualifying/.test(n)) return "qualifying";
  if (/sprint/.test(n)) return "sprint";
  return /race/.test(n) ? "race" : null;
};

// The sky of a WMO weather code, as Home Assistant's weather conditions.
export const f1Sky = (code, night = false) => {
  const c = f1Num(code);
  if (c == null) return null;
  if (c <= 1) return night ? "clear-night" : "sunny";
  if (c === 2) return "partlycloudy";
  if (c === 3) return "cloudy";
  if (c <= 48) return "fog";
  if ([56, 57, 66, 67].includes(c)) return "snowy-rainy";
  if (c === 65 || c === 82) return "pouring";
  if (c >= 71 && c <= 77) return "snowy";
  if (c === 85 || c === 86) return "snowy";
  if (c === 95) return "lightning-rainy";
  if (c > 95) return "hail";
  return "rainy";
};
export const F1_SKY_ICONS = {
  "clear-night": "mdi:weather-night", sunny: "mdi:weather-sunny", partlycloudy: "mdi:weather-partly-cloudy", cloudy: "mdi:weather-cloudy",
  fog: "mdi:weather-fog", "snowy-rainy": "mdi:weather-snowy-rainy", pouring: "mdi:weather-pouring", snowy: "mdi:weather-snowy",
  "lightning-rainy": "mdi:weather-lightning-rainy", lightning: "mdi:weather-lightning", hail: "mdi:weather-hail", rainy: "mdi:weather-rainy",
  windy: "mdi:weather-windy", "windy-variant": "mdi:weather-windy-variant",
};
