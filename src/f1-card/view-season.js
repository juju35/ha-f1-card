// ── The season: results, standings, progression ──────────────────────────────
import { rcEsc } from "../shared/helpers.js";
import { f1List, f1Num, f1TeamColor } from "./data.js";

const F1_SHORT = 7;

// A driver of a result, with the team they raced for that day.
const f1Racer = (c, r) => {
  const d = c._driver(r.driver?.code);
  const team = r.constructor?.name && typeof r.constructor === "object" ? r.constructor.name : d.team;
  return { ...d, last: r.driver?.familyName || d.last, name: [r.driver?.givenName, r.driver?.familyName].filter(Boolean).join(" ") || d.name, team, color: c._sameTeam(team, d.team) ? d.color : null };
};

// Places gained since the start.
const f1Gain = (c, r) => {
  const [grid, end] = [f1Num(r.grid), f1Num(r.position)];
  if (!grid || !end) return "";
  const n = grid - end;
  const [tone, icon] = n > 0 ? ["green", "mdi:arrow-up"] : n < 0 ? ["red", "mdi:arrow-down"] : ["grey", "mdi:minus"];
  return `<span class="gn t-${tone}"><ha-icon icon="${icon}"></ha-icon>${n ? c._fmt(Math.abs(n)) : ""}</span>`;
};

const f1Finish = (c, r) => {
  const s = String(r.status ?? "");
  if (/^finished$/i.test(s)) return c._t("finished");
  if (/lap/i.test(s)) return c._t("lapped");
  if (/disqualified/i.test(s)) return c._t("disqualified");
  if (/did not start|withdrew/i.test(s)) return c._t("not_started");
  return s ? c._t("retired") : "";
};

export const f1Podium = (c, results) => {
  const step = (i) => {
    const r = results[i];
    if (!r) return "<div></div>";
    const d = f1Racer(c, r);
    return `<div class="pd p${i + 1}">${c._face(d, "xl")}<div class="nm">${rcEsc(d.last)}</div><div class="mu">${rcEsc(r.time || f1Finish(c, r))}</div><div class="st1" style="--k:${f1TeamColor(d.team, d.color)}">${i + 1}</div></div>`;
  };
  return `<div class="po">${step(1)}${step(0)}${step(2)}</div>`;
};

export const f1ResultsView = (c) => {
  const last = c._at("sensor.last_race_results");
  const races = f1List(c._at("sensor.season_results").races);
  const others = races.filter((r) => String(r.round) !== String(last.round)).sort((a, b) => b.round - a.round);
  const race = others.find((r) => String(r.round) === c._sel.race) || last;
  const sprint = f1List(c._at("sensor.sprint_results").races).find((r) => String(r.round) === String(race.round));
  const kind = sprint && c._sel.kind === "sprint" ? "sprint" : "race";
  const results = f1List((kind === "sprint" ? sprint : race).results);
  const one = c._sel.driver;
  const rows = results.filter((r) => !one || r.driver?.code === one);
  const open = c._open.has("results") || !!one;
  const laps = f1Num(results[0]?.laps);
  const head = c._h(c._race(race.race_name), (sprint ? c._seg("kind", [["race", c._session("race")], ["sprint", c._session("sprint")]], kind) : "") + c._filter(results.map((r) => r.driver?.code)), [c._t("round_n", { n: race.round }), laps && c._tn("n_laps", laps, { n: c._fmt(laps) })].filter(Boolean).join(" · "));
  const wide = c._wide;
  const columns = [["ce", ""], ["", c._t("driver")], ...(wide ? [["", c._t("team")]] : []), ["ri", c._t("gap")], ...(wide ? [["ri", c._t("points_short")]] : []), ["ri", c._t("grid_short")], ...(wide ? [["ce", c._t("gained")], ["ri", c._t("laps")], ["ri", c._t("status")]] : [["ri", c._t("points_short")]])];
  const table = c._table(columns, (open ? rows : rows.slice(0, F1_SHORT)).map((r) => {
    const d = f1Racer(c, r);
    const done = f1Finish(c, r);
    const start = f1Num(r.grid) ? c._fmt(r.grid) : "–";
    const pts = `<b>${rcEsc(c._fmt(r.points || 0, Number(r.points) % 1 ? 1 : 0))}</b>`;
    const name = c._who(d, { name: wide ? d.name : d.last, sub: wide ? "" : [r.laps && c._tn("n_laps", Number(r.laps), { n: c._fmt(r.laps) }), done].filter(Boolean).join(" · ") });
    return { on: d.code === c._items.fav, cells: [`<b>${rcEsc(r.position)}</b>`, name, ...(wide ? [rcEsc(d.team)] : []), rcEsc(r.time || done), ...(wide ? [pts, start, f1Gain(c, r), rcEsc(r.laps), rcEsc(done)] : [`<span class="gs">${start}${f1Gain(c, r)}</span>`, pts])] };
  }));
  const more = !one && results.length > F1_SHORT ? c._more("results", c._t("see_drivers", { n: c._fmt(results.length) })) : "";
  const pick = others.length ? c._choose("race", [["", c._t("other_races")], ...others.map((r) => [r.round, `${r.round} · ${c._race(r.race_name)}`])], race === last ? "" : race.round, c._t("other_races")) : "";
  return `${head}${wide || one ? "" : f1Podium(c, results)}${table}<div class="ac">${more}${pick}</div>`;
};

// The bars of the teams, against the first one.
export const f1TeamBars = (c, m, n = 99) => {
  const list = f1List(c._at("sensor.constructor_standings").constructor_standings);
  const top = Math.max(1, Number(list[0]?.points) || 0);
  const own = c._driver(m.fav).team;
  return `<div class="tms">${list.slice(0, n).map((s, i) => {
    const team = s.Constructor?.name || "";
    const color = f1TeamColor(team, [...m.drivers.values()].find((d) => c._sameTeam(d.team, team))?.color);
    return `<div class="tmr${c._sameTeam(own, team) ? " on" : ""}"><b>${rcEsc(s.position || i + 1)}</b>${c._logo(team, color)}<span class="nm">${rcEsc(team)}</span><span class="tp"><b>${rcEsc(c._t("pts", { n: c._fmt(s.points) }))}</b> <span class="mu">${rcEsc(c._tn("n_wins", Number(s.wins) || 0, { n: c._fmt(s.wins || 0) }))}</span></span><div class="pb" style="--t:${color}"><i style="width:${Math.max(1.5, (s.points / top) * 100).toFixed(1)}%"></i></div></div>`;
  }).join("")}</div>`;
};

const f1After = (c, a) => [a.season, f1Num(a.round) ? c._t("after_round", { n: a.round }) : ""].filter(Boolean).join(" · ");

export const f1TeamsView = (c, m) => {
  const a = c._at("sensor.constructor_standings");
  const total = f1List(a.constructor_standings).length;
  const all = c._wide || c._open.has("teams");
  return c._h(c._t("teams_title"), c._chip(c._t("official"), "green"), f1After(c, a)) + f1TeamBars(c, m, all ? 99 : F1_SHORT) + (!c._wide && total > F1_SHORT ? c._more("teams", c._t("see_teams", { n: c._fmt(total) })) : "");
};

// The standings; the points each would have if the race ended now, while the integration gives them.
export const f1DriverRows = (c, m, n = 99, only = "") => {
  const list = f1List(c._at("sensor.driver_standings").driver_standings);
  const a = c._at("sensor.championship_prediction_drivers");
  const guess = a.prediction_status === "ready" && a.drivers && typeof a.drivers === "object" ? a.drivers : null;
  const full = n > 3;
  const top = Number(list[0]?.points) || 0;
  const columns = [["ce", ""], ["", c._t("driver")], ["ce", c._t("wins_short")], ["ri", c._t("gap")], ["ri", c._t("points_short")], ...(guess && full ? [["ri", c._t("projected")]] : [])];
  return c._table(columns, list.filter((s) => !only || s.Driver?.code === only).slice(0, n).map((s) => {
    const d = c._driver(s.Driver?.code);
    const p = guess?.[d.number];
    const moved = p ? f1Num(p.CurrentPosition) - f1Num(p.PredictedPosition) : 0;
    const gap = Number(s.points) - top;
    return {
      on: d.code === m.fav,
      cells: [`<b>${rcEsc(s.position || s.positionText || "–")}</b>`, c._who({ ...d, last: s.Driver?.familyName || d.last }), rcEsc(c._fmt(s.wins || 0)), gap ? `<span class="mu">−${rcEsc(c._fmt(-gap))}</span>` : "–", `<b>${rcEsc(c._fmt(s.points))}</b>`,
        ...(guess && full ? [p ? `<span class="gs">${rcEsc(c._fmt(p.PredictedPoints ?? 0))}${moved ? `<span class="gn t-${moved > 0 ? "green" : "red"}"><ha-icon icon="mdi:arrow-${moved > 0 ? "up" : "down"}"></ha-icon>${rcEsc(c._fmt(Math.abs(moved)))}</span>` : ""}</span>` : "–"] : [])],
    };
  }));
};

export const f1DriversView = (c, m) => {
  const a = c._at("sensor.driver_standings");
  const list = f1List(a.driver_standings);
  const one = c._sel.driver;
  const ready = c._at("sensor.championship_prediction_drivers").prediction_status === "ready";
  return c._h(c._t("drivers_title"), c._filter(list.map((s) => s.Driver?.code)), f1After(c, a)) +
    f1DriverRows(c, m, one || c._open.has("drivers") ? 99 : c._wide ? 10 : F1_SHORT, one) +
    (ready ? `<div class="mu nt">${rcEsc(c._t("projected_note"))}</div>` : "") +
    (one || list.length <= F1_SHORT ? "" : c._more("drivers", c._t("see_drivers", { n: c._fmt(list.length) })));
};

// A line chart: `lines` are { name, color, dash, data }, with null where a value is missing. `down`: 1 at the top.
const f1Chart = (c, lines, count, { down = false, from = 1 } = {}) => {
  const [w, h] = c._wide ? [900, 320] : [480, 220];
  const values = lines.flatMap((l) => l.data).filter((v) => v != null);
  const max = Math.max(1, ...values);
  const step = down ? Math.max(1, Math.ceil(max / 6)) : [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500].find((s) => max / s <= 5) || 1000;
  const [x0, x1, y0, y1] = [36, w - 12, 10, h - 24];
  const X = (i) => (x0 + (count < 2 ? 0.5 : i / (count - 1)) * (x1 - x0)).toFixed(1);
  const Y = (v) => (down ? y0 + ((v - 1) / Math.max(1, max - 1)) * (y1 - y0) : y1 - (v / max) * (y1 - y0)).toFixed(1);
  let out = "";
  for (let v = down ? 1 : 0; v <= max; v += step) out += `<path class="gd" d="M${x0} ${Y(v)}H${x1}"/><text x="${x0 - 6}" y="${(Number(Y(v)) + 4).toFixed(1)}" text-anchor="end">${rcEsc(c._fmt(v))}</text>`;
  const every = Math.max(1, Math.ceil(count / (c._wide ? 12 : 6)));
  for (let i = 0; i < count; i += every) out += `<text x="${X(i)}" y="${h - 6}" text-anchor="middle">${rcEsc(c._fmt(i + from))}</text>`;
  for (const l of lines) {
    let d = "";
    let pen = false;
    l.data.forEach((v, i) => {
      if (v == null) pen = false;
      else {
        d += `${pen ? "L" : "M"}${X(i)} ${Y(v)}`;
        pen = true;
      }
    });
    const end = l.data.findLastIndex((v) => v != null);
    out += `<g style="--k:${l.color}"><path class="li1${l.dash ? " ds" : ""}" d="${d}"><title>${rcEsc(l.name)}</title></path>${end < 0 ? "" : `<circle cx="${X(end)}" cy="${Y(l.data[end])}" r="3.5"/>`}</g>`;
  }
  return `<svg class="ch" viewBox="0 0 ${w} ${h}" role="img" aria-label="${rcEsc(lines.map((l) => l.name).join(", "))}">${out}</svg>`;
};

// The positions lap by lap of a race: asked from the integration when shown, then kept.
const f1LapData = (c) => {
  const id = c._ids["sensor.lap_position_progression"];
  const sessions = f1List(c._at("sensor.lap_position_progression").sessions).filter((s) => s.type === "race" && s.status === "available").sort((a, b) => b.round - a.round);
  const session = sessions.find((s) => s.key === c._sel.laps) || sessions[0];
  c._laps ||= new Map();
  if (session && !c._laps.has(session.key) && c._hass.callWS) {
    c._laps.set(session.key, null);
    Promise.resolve(c._hass.callWS({ type: "f1_sensor/lap_position/session", entity_id: id, session_key: session.key }))
      .then((r) => r?.session || {})
      // Asked again the next time the tab is opened.
      .catch(() => {
        setTimeout(() => c._laps.delete(session.key), 6e4);
        return {};
      })
      .then((data) => {
        c._laps.set(session.key, data);
        c._redraw();
      });
  }
  return { sessions, session, data: session && c._laps.get(session.key) };
};

export const f1ProgressView = (c, m) => {
  const modes = [["drivers", c._t("tab_drivers")]];
  if (f1List(c._at("sensor.constructor_points_progression").rounds).length) modes.push(["teams", c._t("tab_teams")]);
  if (f1List(c._at("sensor.lap_position_progression").sessions).length) modes.push(["laps", c._t("lap_by_lap")]);
  const mode = modes.some(([k]) => k === c._sel.mode) ? c._sel.mode : "drivers";
  const a = c._at(mode === "teams" ? "sensor.constructor_points_progression" : "sensor.driver_points_progression");
  const laps = mode === "laps" ? f1LapData(c) : null;
  let lines;
  let count = f1List(a.rounds).length;
  if (laps) {
    lines = f1List(laps.data?.drivers).sort((x, y) => (x.finish_position ?? 99) - (y.finish_position ?? 99)).map((d) => ({ key: d.code, name: c._driver(d.code).last, team: d.constructor_name, given: d.color, data: Array.isArray(d.positions) ? d.positions.map(f1Num) : [], last: d.finish_position }));
    count = Math.max(0, ...lines.map((l) => l.data.length));
  } else {
    lines = f1List(a.series?.series).map((s) => {
      const data = (Array.isArray(s.cumulative) ? s.cumulative : []).map(f1Num);
      const d = mode === "teams" ? { last: s.name, team: s.name } : c._driver(s.key);
      return { key: s.key, name: mode === "teams" ? s.name : d.name === d.last || !d.name ? s.name : d.last, team: d.team, given: d.color, data, last: data.findLast((v) => v != null) ?? 0 };
    }).sort((x, y) => y.last - x.last);
  }
  const scope = c._sel.scope || "5";
  const total = lines.length;
  const shown = lines.filter((l, i) => scope === "all" || i < Number(scope) || (mode !== "teams" && l.key === m.fav));
  const teams = new Set();
  for (const l of shown) {
    l.color = f1TeamColor(l.team, l.given);
    // Two drivers of one team have one colour: the second one is dashed.
    l.dash = mode !== "teams" && teams.has(l.color);
    teams.add(l.color);
  }
  const pick = c._choose("scope", [...["5", "10"].filter((n) => total > n).map((n) => [n, c._t("top_n", { n })]), ["all", c._t("everyone")]], scope, c._t("top_n", { n: 5 }));
  const which = laps && laps.sessions.length > 1 ? c._choose("laps", laps.sessions.map((s) => [s.key, c._race(s.race_name)]), laps.session?.key, c._t("other_races")) : "";
  const head = c._h(c._t(laps ? "lap_by_lap" : "points_title"), c._seg("mode", modes, mode), laps ? c._race(laps.session?.race_name) : [a.season, c._tn("n_races", count, { n: c._fmt(count) })].filter(Boolean).join(" · "));
  if (!shown.length || !count) return `${head}${which}<div class="mu nt">${rcEsc(c._t(laps && laps.data === null ? "loading" : "no_data"))}</div>`;
  const legend = `<div class="lgd">${shown.map((l) => `<span class="lgi" style="--k:${l.color}"><i${l.dash ? ' class="ds"' : ""}></i>${rcEsc(l.name)} <b>${rcEsc(l.last ?? "–")}</b></span>`).join("")}</div>`;
  const gaps = shown.some((l) => l.data.slice(l.data.findIndex((v) => v != null), l.data.findLastIndex((v) => v != null)).includes(null));
  const table = c._open.has("data")
    ? `<div class="sx">${c._table([["", c._t(mode === "teams" ? "team" : "driver")], ...Array.from({ length: count }, (_, i) => ["ri", c._fmt(i + 1)])], shown.map((l) => ({ cells: [`<span class="nm">${rcEsc(l.name)}</span>`, ...Array.from({ length: count }, (_, i) => rcEsc(l.data[i] ?? "–"))] })))}</div>`
    : "";
  return `${head}<div class="ac l">${pick}${which}</div>${f1Chart(c, shown, count, { down: !!laps, from: laps ? 1 : Number(f1List(a.rounds)[0]?.round) || 1 })}${legend}${gaps ? `<div class="mu nt">${rcEsc(c._t("gap_note"))}</div>` : ""}${table}${c._more("data", c._t("show_table"))}`;
};
