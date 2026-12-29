// ── During a session: the live timing, the stops and the tyres ───────────────
import { rcEsc } from "../shared/helpers.js";
import { F1_TYRES, f1Compound, f1Tyre } from "./art.js";
import { f1List, f1Num, f1TeamColor } from "./data.js";
import { F1_FLAGS } from "./view-weekend.js";

const F1_ROWS = 10;

const f1Rows = (c) => f1List(c._at("sensor.driver_positions").drivers).map((d) => ({ ...d, pos: f1Num(d.current_position) ?? 99 })).sort((a, b) => a.pos - b.pos);
const f1Tyres = (c) => new Map(f1List(c._at("sensor.current_tyres").drivers).map((d) => [d.tla, d]));
export const f1TyreName = (c, v) => (f1Compound(v) ? c._t(`ty_${f1Compound(v).toLowerCase()}`) : "");
const f1Stops = (c) => Object.values(c._at("sensor.pitstops").cars || {}).filter((x) => x && typeof x === "object");
const f1Seconds = (c, v) => (f1Num(v) == null ? null : `${c._fmt(v, 1)} s`);

// The favourite driver: where they are, their laps, their stops and tyres.
const f1Favourite = (c, m, rows, tyres) => {
  const r = rows.find((d) => d.tla === m.fav);
  if (!r) return "";
  const d = c._driver(r.tla);
  const own = c._at("sensor.favorite_driver");
  const same = own.tla === r.tla;
  const laps = r.laps && typeof r.laps === "object" ? Object.entries(r.laps).sort((a, b) => a[0] - b[0]) : [];
  const last = (same && own.last_lap) || laps.at(-1)?.[1];
  const tyre = tyres.get(r.tla);
  const stops = f1Stops(c).find((x) => x.tla === r.tla)?.count ?? (same ? own.pit_stops : null);
  const start = f1Num(r.grid_position);
  const best = r.best_lap_time;
  const line = [m.isRace && start && c._t("started_nth", { n: start }), last && c._t("last_lap", { v: last }), best && c._t("best_lap", { v: best })].filter(Boolean).join(" · ");
  const worn = tyre && f1Compound(tyre.compound) ? [f1TyreName(c, tyre.compound), f1Num(tyre.stint_laps) != null && c._tn("n_laps", Number(tyre.stint_laps), { n: c._fmt(tyre.stint_laps) })].filter(Boolean).join(", ") : "";
  const right = r.retired ? c._t("retired") : r.in_pit ? c._t("in_pit") : r.gap_to_leader || "";
  return `<div class="fv" style="--k:${f1TeamColor(d.team, d.color)}">${c._face(d, "xl")}${c._logo(d.team, d.color)}<div class="rx"><div class="nm">${rcEsc(`${d.name || d.last} · P${r.pos === 99 ? "–" : r.pos}`)}</div><div class="mu">${rcEsc(line)}</div></div><div class="cr"><b>${rcEsc(right)}</b><div class="mu">${rcEsc([m.isRace && stops != null && c._tn("n_stops", Number(stops), { n: c._fmt(stops) }), worn].filter(Boolean).join(" · "))}</div></div></div>`;
};

const f1Board = (c, m, rows, tyres) => {
  const race = m.isRace;
  const one = c._sel.driver;
  const all = c._open.has("live") || !!one;
  const shown = rows.filter((r) => !one || r.tla === one);
  const columns = [["ce", ""], ["", c._t("driver")], ["ri", c._t(race ? "gap" : "best")], ["ri", c._t(race ? "ahead" : "gap")], ["ce", c._t("tyres")]];
  const best = Math.min(...rows.map((r) => f1Num(r.best_lap_time_secs) ?? Number.POSITIVE_INFINITY));
  return c._table(columns, (all ? shown : shown.slice(0, F1_ROWS)).map((r) => {
    const t = tyres.get(r.tla);
    const out = r.retired || r.stopped || r.status === "out";
    const lap = c._num("sensor.race_lap_count");
    const gap = out ? `<span class="mu">${rcEsc(c._t("out"))}</span>` : r.in_pit ? `<span class="pt1">${rcEsc(c._t("pit"))}</span>` : race ? rcEsc(r.pos === 1 && lap ? c._t("lap_n", { n: c._fmt(lap) }) : r.gap_to_leader || "–") : rcEsc(r.best_lap_time || "–");
    const behind = f1Num(r.best_lap_time_secs) != null && Number.isFinite(best) ? r.best_lap_time_secs - best : null;
    const second = race ? (out || r.pos === 1 ? "–" : r.interval_to_position_ahead || "–") : behind ? `+${c._fmt(behind, 3)}` : "–";
    const age = f1Num(t?.stint_laps);
    return { on: r.tla === m.fav, cells: [`<b>${r.pos === 99 ? "–" : r.pos}</b>`, c._who({ ...c._driver(r.tla), team: r.team || c._driver(r.tla).team }), gap, rcEsc(second), t && f1Compound(t.compound) ? `<span class="tyw">${f1Tyre(t.compound, f1TyreName(c, t.compound))}${age == null ? "" : `<span class="mu">${rcEsc(c._fmt(age))}</span>`}</span>` : "–"] };
  }), "lv") + (!one && rows.length > F1_ROWS ? c._more("live", c._t("see_drivers", { n: c._fmt(rows.length) })) : "");
};

export const f1LiveView = (c, m) => {
  const rows = f1Rows(c);
  const tyres = f1Tyres(c);
  const a = c._at("sensor.driver_positions");
  const lap = c._num("sensor.race_lap_count");
  const total = f1Num(c._at("sensor.race_lap_count").total_laps) ?? f1Num(a.total_laps);
  const limit = c._span("sensor.race_time_to_three_hour_limit");
  const left = c._span("sensor.session_time_remaining");
  const title = m.isRace && lap ? c._t("lap_of", { n: c._fmt(lap), m: total ? c._fmt(total) : "–" }) : c._session(m.session) + (f1Num(a.current_qualifying_part) ? ` · Q${a.current_qualifying_part}` : "");
  const sub = m.isRace && limit ? c._t("before_limit", { v: limit }) : left ? c._t("left", { v: left }) : "";
  const share = m.isRace && lap && total ? (lap / total) * 100 : null;
  const bar = `<div class="t-red"><div class="br1"><b class="lap">${rcEsc(title)}</b><span class="mu">${rcEsc(sub)}</span></div>${share == null ? "" : `<div class="pb"><i style="width:${Math.min(100, share).toFixed(1)}%"></i></div>`}</div>`;
  const flag = F1_FLAGS[String(c._val("sensor.track_status") || "").toUpperCase()];
  const yes = (key) => ({ on: true, off: false })[c._val(key)];
  const [sc, incident, overtake] = [yes("binary_sensor.safety_car"), yes("binary_sensor.on_track_incident"), yes("binary_sensor.overtake_mode")];
  const straight = { normal_grip: ["sm_normal", "green"], low_grip: ["sm_low", "amber"], disabled: ["sm_off", "grey"] }[c._val("sensor.straight_mode")];
  const w = c._val("sensor.track_weather") != null ? c._at("sensor.track_weather") : {};
  const temps = [c._temp(w.air_temperature), c._temp(w.track_temperature)].filter(Boolean);
  const facts = c._facts([
    flag && c._fact("mdi:flag", flag[1], c._t("track"), c._t(flag[0])),
    sc != null && c._fact("mdi:car-brake-alert", sc ? "amber" : "grey", c._t("flag_sc"), c._t(sc ? "yes" : "no")),
    incident != null && c._fact("mdi:alert-outline", incident ? "red" : "grey", c._t("incident"), c._t(incident ? "yes" : "no")),
    overtake != null && c._fact("mdi:speedometer", overtake ? "green" : "grey", c._t("map_overtake"), c._t(overtake ? "allowed" : "not_allowed")),
    straight && c._fact("mdi:road-variant", straight[1], c._t("straight_mode"), c._t(straight[0])),
    temps.length > 0 && c._fact("mdi:thermometer", "amber", c._t(temps.length > 1 ? "air_track" : "air"), temps.join(" / ")),
  ]);
  const said = c._val("sensor.race_control");
  const message = said ? c._row("mdi:bullhorn", "amber", c._said(c._at("sensor.race_control").message || said), c._t("tab_control")) : "";
  const map = c._circuit(m, false);
  const circuit = map ? `<div class="mp">${map}</div>` : "";
  const fast = a.fastest_lap && typeof a.fastest_lap === "object" ? a.fastest_lap : null;
  const who = fast && (c._byNumber(fast.racing_number)?.last || fast.tla);
  const elapsed = c._span("sensor.session_time_elapsed");
  const foot = `<div class="br1 mu"><span>${fast?.time || fast?.lap_time ? `${rcEsc(c._t("fastest"))} <b>${rcEsc([who, fast.time || fast.lap_time].filter(Boolean).join(", "))}</b>` : ""}</span><span>${elapsed ? rcEsc(c._t("elapsed", { v: elapsed })) : ""}</span></div>`;
  const online = c._val("binary_sensor.live_timing_online");
  const lost = online === "off" && !m.replay ? c._row("mdi:cloud-off-outline", "red", c._t("lost"), c._t("lost_text")) : "";
  const fav = f1Favourite(c, m, rows, tyres);
  const board = f1Board(c, m, rows, tyres);
  return c._wide ? bar + lost + c._two(circuit + facts + message, fav + board + foot) : bar + lost + fav + facts + message + circuit + board + foot;
};

// A driver's race as strips, one per set of tyres, over the whole distance.
const f1Strips = (c, drivers, stops, total) =>
  drivers.map((t) => {
    const d = c._driver(t.tla);
    const stints = f1List(t.stints);
    const p = stops.find((x) => x.tla === t.tla);
    const last = f1List(p?.stops).at(-1);
    const count = p?.count ?? Math.max(0, stints.length - 1);
    const strips = stints.map((s) => {
      const [letter, color] = F1_TYRES[f1Compound(s.compound)] || ["?", "#8b929c"];
      const laps = f1Num(s.stint_laps) ?? 0;
      return laps > 0 ? `<i style="width:${((laps / total) * 100).toFixed(1)}%;--k:${color}" title="${rcEsc(f1TyreName(c, s.compound))}">${laps / total > 0.09 ? `${letter} ${rcEsc(c._fmt(laps))}` : letter}</i>` : "";
    }).join("");
    const [stop, lane] = [f1Seconds(c, last?.pit_stop_time), f1Seconds(c, last?.pit_lane_time)];
    return `<div class="stn${t.tla === c._items.fav ? " on" : ""}"><span class="sn">${c._face(d, "sm")}<span class="nm">${rcEsc(d.last)}</span></span><span class="sp1">${strips}</span><span class="se"><span>${rcEsc([c._tn("n_stops", Number(count), { n: c._fmt(count) }), stop].filter(Boolean).join(" · "))}</span>${lane ? `<span class="mu">${rcEsc(c._t("in_lane", { v: lane }))}</span>` : ""}</span></div>`;
  }).join("");

export const f1PitsView = (c, m) => {
  const tyres = f1List(c._at("sensor.current_tyres").drivers).filter((d) => f1List(d.stints).length || f1Compound(d.compound));
  const stops = f1Stops(c);
  if (!tyres.length && !stops.length) return c._note("mdi:car-wrench", "grey", c._t("no_session"), c._t("no_session_text"));
  const list = (tyres.length ? tyres : stops.map((s) => ({ tla: s.tla }))).filter((d) => !c._sel.driver || d.tla === c._sel.driver).sort((a, b) => (f1Num(a.position) || 99) - (f1Num(b.position) || 99));
  const run = (d) => f1List(d.stints).reduce((s, x) => s + (f1Num(x.stint_laps) || 0), 0);
  const total = Math.max(1, (m.isRace && f1Num(c._at("sensor.current_tyres").lap_total)) || 0, ...tyres.map(run));
  const all = c._wide || c._open.has("pits") || !!c._sel.driver;
  const lap = c._num("sensor.race_lap_count");
  const head = c._h(c._t("pits_title"), c._filter((tyres.length ? tyres : stops).map((d) => d.tla)), m.isRace && lap ? c._t("lap_of", { n: c._fmt(lap), m: c._fmt(total) }) : c._session(m.session));
  const used = [...new Set(tyres.flatMap((d) => f1List(d.stints).map((s) => f1Compound(s.compound))).filter(Boolean))];
  const legend = used.length ? `<div class="lgd">${Object.keys(F1_TYRES).filter((k) => used.includes(k)).map((k) => `<span class="tyw">${f1Tyre(k)}<span class="mu">${rcEsc(f1TyreName(c, k))}</span></span>`).join("")}</div>` : "";
  const strips = `<div class="stl">${f1Strips(c, all ? list : list.slice(0, F1_ROWS), stops, total)}</div>${legend}${!c._wide && !c._sel.driver && list.length > F1_ROWS ? c._more("pits", c._t("see_drivers", { n: c._fmt(list.length) })) : ""}`;
  const a = c._at("sensor.tyre_statistics");
  const boxes = Object.keys(F1_TYRES).filter((k) => a.compounds?.[k]).map((k) => {
    const s = a.compounds[k];
    const best = f1List(s.best_times)[0];
    const delta = a.deltas?.[k];
    const line = [best?.tla && c._driver(best.tla).last, delta && !/^\+?0\.0+$/.test(delta) && delta].filter(Boolean).join(" · ");
    const facts = [f1Num(s.total_laps) != null && c._tn("n_laps", Number(s.total_laps), { n: c._fmt(s.total_laps) }), f1Num(s.sets_used) != null && c._tn("n_sets", Number(s.sets_used), { n: c._fmt(s.sets_used) })].filter(Boolean).join(" · ");
    return `<div class="bx cb"><span class="tyw">${f1Tyre(k)}<span class="nm">${rcEsc(f1TyreName(c, k))}</span></span><b>${rcEsc(best?.time || "–")}</b><span class="mu">${rcEsc(line)}</span><span class="mu">${rcEsc(facts)}</span></div>`;
  });
  return head + c._two(strips, boxes.length ? c._h(c._t("tyre_pace"), "", c._t("tyre_pace_sub")) + `<div class="fs c3">${boxes.join("")}</div>` : "");
};

// The colour of a race control message, by its flag.
export const f1FlagTone = (msg) => {
  const s = `${msg.flag || ""} ${msg.message || ""}`.toUpperCase();
  if (/RED/.test(s)) return "red";
  if (/YELLOW|SAFETY CAR|VSC|BLACK/.test(s)) return "amber";
  if (/GREEN|CLEAR/.test(s)) return "green";
  return /BLUE/.test(s) ? "blue" : "grey";
};
