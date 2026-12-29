// ── The weekend: the circuit, the schedule, the weather ──────────────────────
import { rcEsc } from "../shared/helpers.js";
import { F1_SKY_ICONS, f1List, f1Num, f1Sky, f1Time, f1Url } from "./data.js";
import { f1Broken } from "./art.js";
import { f1CircuitDetailed, f1CircuitId } from "./circuit.js";
import { f1DriverRows, f1Podium, f1TeamBars } from "./view-season.js";

// How long until the start: days and hours, then hours and minutes.
const f1Countdown = (c, m) => {
  if (m.start == null) return "";
  const left = Math.max(0, m.start - m.now);
  const min = Math.floor(left / 6e4);
  const [d, h] = [Math.floor(min / 1440), Math.floor(min / 60) % 24];
  const big = min < 1 ? rcEsc(c._t("started")) : d ? `${c._large(d, "day")} ${c._large(h, "hour")}` : `${h ? `${c._large(h, "hour")} ` : ""}${c._large(min % 60, "minute")}`;
  return `<div class="cd"><div><div class="mu">${rcEsc(c._t("starts_in"))}</div><div class="bn1">${big}</div></div><div class="cr"><div class="nm">${rcEsc(`${c._day(m.start, { weekday: "short", day: "numeric", month: "long" })} · ${c._clock(m.start)}`)}</div>${m.race.race_start_estimated === true ? `<div class="mu">${rcEsc(c._t("provisional"))}</div>` : ""}</div></div>`;
};

// The clock at the circuit and its shift with home's.
const f1Local = (c, m) => {
  const tz = m.race.circuit_timezone;
  if (!tz) return "";
  try {
    const at = (zone) => {
      const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(m.now).map((x) => [x.type, Number(x.value)]));
      return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
    };
    const home = c._hass.locale?.time_zone === "local" ? undefined : c._hass.config?.time_zone;
    const h = (at(tz) - at(home)) / 36e5;
    const shift = h ? ` (${h > 0 ? "+" : "−"}${c._unit(Math.abs(h), "hour", 2)})` : "";
    return c._t("local_time", { h: c._clock(m.now, tz) }) + shift;
  } catch {
    return "";
  }
};

// The circuit with its corners and panels; the official map for a circuit the integration has no corners of.
const f1Track = (c, m) => {
  const id = f1CircuitId(m.race.circuit_id);
  const image = c._config.circuit_image !== false && !f1CircuitDetailed(id) ? f1Url(m.race.circuit_map_url) : null;
  if (image && !f1Broken.has(image)) return `<div class="mp im"><img data-img src="${rcEsc(image)}" alt="${rcEsc(m.race.circuit_name || "")}" loading="lazy" decoding="async" referrerpolicy="no-referrer"></div>`;
  const svg = c._circuit(m, true);
  return svg ? `<div class="mp">${svg}</div>` : "";
};

export const F1_FLAGS = { CLEAR: ["flag_clear", "green"], YELLOW: ["flag_yellow", "amber"], VSC: ["flag_vsc", "amber"], SC: ["flag_sc", "amber"], RED: ["flag_red", "red"] };
const F1_STATUS = { pre: "blue", live: "green", suspended: "red", break: "amber", finished: "grey", finalised: "grey", ended: "grey" };

const f1SessionBlock = (c, m) => {
  const flag = F1_FLAGS[String(c._val("sensor.track_status") || "").toUpperCase()];
  const on = m.status && m.status !== "ended";
  const lap = c._num("sensor.race_lap_count");
  const laps = c._at("sensor.race_lap_count").total_laps ?? (m.session === "sprint" ? m.race.sprint_scheduled_laps : m.race.scheduled_laps);
  const cell = (name, value, sub = "") => `<div><div class="mu">${rcEsc(name)}</div><div class="nm">${rcEsc(value || "–")}</div>${sub ? `<div class="mu">${rcEsc(sub)}</div>` : ""}</div>`;
  const pill = on && F1_STATUS[m.status] ? c._chip(c._t(`st_${m.status}`), F1_STATUS[m.status]) : c._chip(c._t("between"));
  return `<div class="bx">${c._h(c._t("session"), pill)}<div class="cl">${[
    cell(c._t("current_session"), on ? c._session(m.session) : ""),
    cell(c._t("track"), on && flag ? c._t(flag[0]) : ""),
    cell(c._t("laps"), laps ? `${lap && on ? c._fmt(lap) : "–"} / ${c._fmt(laps)}` : ""),
    cell(c._t("time_left"), on ? c._span("sensor.session_time_remaining") : ""),
    cell(c._t("three_hours"), on ? c._span("sensor.race_time_to_three_hour_limit") : ""),
    cell(c._t("next_session"), m.next ? c._session(m.next.key) : "", m.next ? `${c._day(m.next.t)}, ${c._clock(m.next.t)}` : ""),
  ].join("")}</div></div>`;
};

export const f1InfoView = (c, m) => {
  const r = m.race;
  const last = c._at("sensor.last_race_results");
  const winner = f1List(last.results)[0]?.driver;
  const leader = f1List(c._at("sensor.driver_standings").driver_standings)[0];
  const where = [r.circuit_locality, r.round && c._t("round_n", { n: r.round }), r.scheduled_laps && c._tn("n_laps", Number(r.scheduled_laps), { n: c._fmt(r.scheduled_laps) }), f1Local(c, m)].filter(Boolean).join(" · ");
  const left = [
    f1Countdown(c, m),
    c._h(r.circuit_name || "", r.circuit_country ? c._chip(r.country_code ? c._country(r.country_code, r.circuit_country) : r.circuit_country, "blue") : "", where),
    f1Track(c, m),
    f1SessionBlock(c, m),
  ].join("");
  const note = r.race_start_estimated === true ? `<div class="mu nt">${rcEsc(c._t("provisional_note"))}</div>` : "";
  if (!c._wide || m.hidden) {
    const facts = m.hidden ? "" : c._facts([
      winner && c._fact("mdi:trophy", "amber", c._t("last_winner"), `${winner.familyName}, ${c._race(last.race_name)}`),
      leader && c._fact("mdi:podium", "green", c._t("leader"), `${leader.Driver?.familyName}, ${c._t("pts", { n: c._fmt(leader.points) })}`),
    ], "c2");
    return left + facts + note;
  }
  const link = (tab) => (m.tabs.includes(tab) ? `<button class="lk" data-tab="${tab}" data-k="to-${tab}">${rcEsc(c._t("see_all"))}</button>` : "");
  const right = [
    winner ? c._h(c._t("tab_results"), link("results"), c._race(last.race_name)) + f1Podium(c, f1List(last.results)) : "",
    leader ? c._h(c._t("tab_drivers"), link("drivers")) + f1DriverRows(c, m, 3) : "",
    c._has("teams", m) ? c._h(c._t("tab_teams"), link("teams")) + f1TeamBars(c, m, 4) : "",
  ].join("");
  return c._two(left + note, right);
};

// The starting grid, once the qualifying has given it.
const f1Grid = (c) => {
  const a = c._at("sensor.starting_grid");
  const rows = f1List(a.grid);
  const state = { provisional: "grid_provisional", confirmed: "grid_confirmed" }[c._val("sensor.starting_grid")];
  if (!rows.length) return `<div class="mu">${rcEsc(c._t("grid_later"))}</div>`;
  const cells = rows.map((g) => {
    const d = { ...c._driver(g.tla), team: g.team_name || c._driver(g.tla).team };
    return `<div class="gr"><b>${rcEsc(g.grid_position)}</b>${c._who(d, { sub: g.qualifying_time || d.team, logo: false })}</div>`;
  });
  return `${state ? `<div class="mu">${rcEsc([c._session(a.grid_context === "sprint" ? "sprint" : "race"), c._t(state)].join(" · "))}</div>` : ""}<div class="gg">${cells.join("")}</div>`;
};

// The season's races, those already run in grey.
const f1Calendar = (c, m) =>
  `<div class="ls">${f1List(c._at("sensor.current_season").races)
    .map((r) => {
      const t = f1Time(r.time ? `${r.date}T${r.time}` : `${r.date}T12:00:00Z`);
      const next = String(r.round) === String(m.race.round) && (!r.season || String(r.season) === String(m.race.season));
      return `<div class="sr${next ? " on" : ""}${t != null && t < m.now - 108e5 ? " past" : ""}"><span class="mu">${rcEsc(t == null ? "" : c._day(t, { day: "numeric", month: "short" }))}</span><span class="nm">${rcEsc(c._race(r.raceName))}</span><span class="mu">${rcEsc(t != null && r.time ? c._clock(t) : "")}</span></div>`;
    })
    .join("")}</div>`;

export const f1ScheduleView = (c, m) => {
  const r = m.race;
  const estimated = r.race_start_estimated === true;
  const tz = r.circuit_timezone;
  const there = (t) => {
    try {
      return tz ? c._t("at_circuit", { h: c._clock(t, tz) }) : "";
    } catch {
      return "";
    }
  };
  const list = m.sessions
    .map((s) => {
      const on = s === m.next;
      return `<div class="sr${on ? " on" : ""}${!m.next || s.t < m.next.t ? " past" : ""}"><span class="mu">${rcEsc(c._day(s.t, { weekday: "short", day: "numeric" }))}</span><span class="nm">${rcEsc(c._session(s.key))}</span><span class="tm"><b>${rcEsc(c._clock(s.t))}</b><span class="mu">${rcEsc(there(s.t))}</span></span></div>`;
    })
    .join("");
  const place = [r.round && c._t("round_n", { n: r.round }), r.circuit_name, r.circuit_locality].filter(Boolean).join(" · ");
  const head = c._h(c._race(r.race_name), estimated ? c._chip(c._t("provisional"), "amber") : "", place) + `<div class="ls">${list}</div>${tz ? `<div class="mu nt">${rcEsc(c._t("times_note"))}</div>` : ""}`;
  const ready = f1List(c._at("sensor.starting_grid").grid).length > 0;
  const races = f1List(c._at("sensor.current_season").races);
  if (c._wide) return c._two(head + (c._ids["sensor.starting_grid"] ? c._h(c._t("grid")) + f1Grid(c) : ""), races.length ? c._h(c._t("calendar"), "", String(c._at("sensor.current_season").season ?? "")) + f1Calendar(c, m) : "");
  return head +
    (c._ids["sensor.starting_grid"] ? c._fold("grid", c._t("grid"), ready ? "" : c._t("grid_later"), () => f1Grid(c)) : "") +
    (races.length ? c._fold("calendar", c._t("calendar"), c._tn("n_races", races.length, { n: c._fmt(races.length) }), () => f1Calendar(c, m)) : "");
};

const F1_POINTS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
export const f1WeatherView = (c, m) => {
  const w = c._at("sensor.weather");
  const live = c._val("sensor.track_weather") != null ? c._at("sensor.track_weather") : {};
  const has = (v) => f1Num(v) != null;
  const pct = (v) => (has(v) ? `${c._fmt(v)} %` : null);
  // Eight directions: a number for the others, whose letters change with the language.
  const from = (deg) => (has(deg) ? (c._lang() === "en" ? F1_POINTS[Math.round(deg / 45) % 8] : `${c._fmt(deg)}°`) : null);
  const words = (sky) => {
    if (!sky) return null;
    const text = c._hass.localize?.(`component.weather.entity_component._.state.${sky}`) || sky.replace(/-/g, " ").replace("partly", "partly ");
    return text.charAt(0).toUpperCase() + text.slice(1);
  };
  const sun = c._val("weather.weather");
  const sky = sun && F1_SKY_ICONS[sun] ? sun : f1Sky(w.current_weather_code);
  const rain = has(live.rainfall) ? (Number(live.rainfall) > 0 ? c._t("yes") : c._t("no")) : has(w.current_precipitation) ? `${c._fmt(w.current_precipitation, 1)} mm` : null;
  const now = c._facts([
    c._fact("mdi:thermometer", "amber", c._t("air"), c._temp(live.air_temperature ?? w.current_temperature)),
    c._fact("mdi:road-variant", "red", c._t("track"), c._temp(live.track_temperature)),
    c._fact(F1_SKY_ICONS[sky], "amber", c._t("sky"), words(sky)),
    c._fact("mdi:weather-rainy", "blue", c._t("rain"), rain),
    c._fact("mdi:water-percent", "blue", c._t("humidity"), pct(live.humidity ?? w.current_humidity)),
    c._fact("mdi:weather-windy", "grey", c._t("wind"), c._wind(live.wind_speed ?? w.current_wind_speed)),
    c._fact("mdi:weather-windy", "grey", c._t("gusts"), c._wind(w.current_wind_gusts)),
    c._fact("mdi:compass-outline", "grey", c._t("direction"), from(live.wind_from_direction_degrees ?? w.current_wind_from_direction_degrees)),
    c._fact("mdi:gauge", "grey", c._t("pressure"), has(live.pressure) ? `${c._fmt(live.pressure)} hPa` : null),
  ]);
  const then = f1Sky(w.race_weather_code, /night/.test(w.race_weather_icon || ""));
  const start = c._facts([
    c._fact(F1_SKY_ICONS[then], "amber", c._t("sky"), words(then)),
    c._fact("mdi:thermometer", "amber", c._t("air"), c._temp(w.race_temperature)),
    c._fact("mdi:weather-windy", "grey", c._t("wind"), c._wind(w.race_wind_speed)),
    c._fact("mdi:water-percent", "blue", c._t("humidity"), pct(w.race_humidity)),
    c._fact("mdi:weather-rainy", "blue", c._t("rain_chance"), pct(w.race_precipitation_probability)),
    c._fact("mdi:weather-pouring", "blue", c._t("rain_amount"), has(w.race_precipitation) ? `${c._fmt(w.race_precipitation, 1)} mm` : null),
  ]);
  // Race control's own assessment when it gave one, else the forecast.
  const risk = c._num("sensor.session_rain_risk") ?? f1Num(w.race_precipitation_probability);
  const bar = risk == null ? "" : `<div class="bx t-blue"><div class="br1"><span>${rcEsc(c._t("rain_risk"))}</span><b>${rcEsc(pct(risk))}</b></div><div class="pb"><i style="width:${Math.min(100, Math.max(0, risk)).toFixed(0)}%"></i></div></div>`;
  const place = [m.race.circuit_name, m.race.circuit_locality].filter(Boolean).join(" · ");
  return c._two(
    now ? c._h(c._t("weather_now"), c._chip(c._t("now"), "green"), place) + now : "",
    (start ? c._h(c._t("weather_start"), c._chip(c._t("forecast"), "blue"), m.start == null ? "" : `${c._day(m.start)}, ${c._clock(m.start)}`) + start : "") + bar,
  ) + c._fold("about", c._t("about_weather"), "", () => `<div class="mu">${rcEsc(c._t("about_weather_text"))}</div>`);
};
