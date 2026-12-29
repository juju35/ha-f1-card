// ── Race control and the replay ──────────────────────────────────────────────
import { rcEsc } from "../shared/helpers.js";
import { f1List, f1Num, f1Time, f1Url } from "./data.js";
import { f1Plain } from "./messages.js";
import { f1FlagTone } from "./view-live.js";

const f1When = (c, x) => [f1Num(x.lap) && c._t("lap_n", { n: c._fmt(x.lap) }), !f1Num(x.lap) && f1Time(x.utc) != null && c._clock(f1Time(x.utc))].filter(Boolean).join("");

const f1Messages = (c) => {
  const a = c._at("sensor.race_control");
  const seen = new Set();
  const list = [{ ...a, message: a.message || c._val("sensor.race_control") }, ...f1List(a.history)]
    .filter((x) => x.message && !seen.has(x.event_id || x.message + x.utc) && seen.add(x.event_id || x.message + x.utc))
    .sort((x, y) => (f1Time(y.utc) || 0) - (f1Time(x.utc) || 0))
    .slice(0, 6);
  if (!list.length) return "";
  return c._h(c._t("messages"), "", c._t("tab_control")) + `<div class="ls">${list.map((x) => c._row(/FLAG|CLEAR|YELLOW/i.test(`${x.flag || ""}${x.message}`) ? "mdi:flag" : "mdi:bullhorn", f1FlagTone(x), c._said(x.message), f1When(c, x))).join("")}</div>`;
};

const f1Investigations = (c) => {
  const a = c._at("sensor.investigations");
  const names = (x) => f1List(x.drivers).length ? "" : (Array.isArray(x.drivers) ? x.drivers : [x.driver]).filter(Boolean).map((code) => c._driver(code).last).join(", ") || (x.racing_numbers || [x.racing_number]).filter(Boolean).join(", ");
  const why = (x) => [f1Plain(x.reason), f1Plain(x.location), f1When(c, x)].filter(Boolean).join(" · ");
  const penalty = (x) => {
    const n = /(\d+) SECOND/i.exec(x.penalty || "");
    return n ? c._t("rc_seconds", { n: n[1] }) : /DRIVE/i.test(x.penalty || "") ? c._t("rc_drive_through") : f1Plain(x.penalty);
  };
  const rows = [
    ...f1List(a.penalties).map((x) => c._row("mdi:gavel", "red", `${names(x)} · ${penalty(x)}`, why(x))),
    ...f1List(a.under_investigation).map((x) => c._row("mdi:gavel", "amber", `${names(x)} · ${c._t(x.after_race ? "rc_after" : "rc_under")}`, why(x))),
    ...f1List(a.noted).map((x) => c._row("mdi:gavel", "grey", `${names(x)} · ${c._t("rc_noted")}`, why(x))),
    ...f1List(a.no_further_action).map((x) => c._row("mdi:gavel", "grey", `${names(x)} · ${c._t("rc_no_action")}`, why(x))),
  ];
  return c._h(c._t("investigations")) + (rows.length ? `<div class="ls">${rows.join("")}</div>` : `<div class="mu">${rcEsc(c._t("nothing"))}</div>`);
};

const f1Limits = (c) => {
  const a = c._at("sensor.track_limits");
  const list = Object.entries(a.by_driver || {}).filter(([, x]) => x && typeof x === "object").sort((x, y) => (y[1].deletions || 0) - (x[1].deletions || 0));
  if (!list.length) return "";
  const cells = list.slice(0, c._open.has("limits") ? 99 : 6).map(([code, x]) => {
    const turns = [...new Set(f1List(x.violations).map((v) => v.turn).filter(Boolean))];
    const state = x.penalty ? c._t("penalty") : x.warning ? c._t("warning") : turns.length === 1 ? c._t("rc_turn", { n: turns[0] }) : "";
    return `<div><div class="mu">${rcEsc(c._driver(code).last)}</div><div class="nm">${rcEsc(c._tn("n_laps", Number(x.deletions) || 0, { n: c._fmt(x.deletions || 0) }))}</div><div class="mu">${rcEsc(state)}</div></div>`;
  });
  return c._h(c._t("track_limits"), "", c._t("track_limits_sub")) + `<div class="bx"><div class="cl">${cells.join("")}</div></div>${list.length > 6 ? c._more("limits", c._t("see_all")) : ""}`;
};

const f1Radio = (c) => {
  const a = c._at("sensor.team_radio");
  const seen = new Set();
  const list = [a, ...f1List(a.history)].filter((x) => f1Url(x.clip_url) && !seen.has(x.clip_url) && seen.add(x.clip_url)).sort((x, y) => (f1Time(y.utc) || 0) - (f1Time(x.utc) || 0));
  if (!list.length) return "";
  const shown = list.filter((x) => !c._sel.driver || x.driver_tla === c._sel.driver).slice(0, c._open.has("radio") ? 40 : 4);
  const rows = shown.map((x) => {
    const on = c._audio?.url === x.clip_url;
    const d = c._driver(x.driver_tla);
    const name = d.last || x.driver_name || x.racing_number;
    const text = x.transcription_text && x.transcription_status === "completed" ? `« ${x.transcription_text} »` : "";
    return c._row("mdi:radio-handheld", "blue", [name, x.team_name || d.team].filter(Boolean).join(" · "), [f1When(c, x), text].filter(Boolean).join(" · "),
      `<button class="rb" data-radio="${rcEsc(x.clip_url)}" data-k="r-${rcEsc(x.clip_url)}" aria-label="${rcEsc(`${c._t(on ? "stop" : "listen")} · ${name}`)}"><ha-icon icon="mdi:${on ? "stop" : "play"}"></ha-icon></button>`);
  });
  return c._h(c._t("radio"), c._filter(list.map((x) => x.driver_tla))) + `<div class="ls">${rows.join("")}</div>${list.length > 4 ? c._more("radio", c._t("see_all")) : ""}`;
};

const f1Documents = (c) => {
  const a = c._at("sensor.fia_documents");
  const list = f1List(a.documents).filter((x) => f1Url(x.url)).sort((x, y) => (f1Num(y.document_number) || 0) - (f1Num(x.document_number) || 0));
  if (!list.length) return "";
  return c._fold("documents", c._t("documents"), f1Num(list[0].document_number) ? `n° ${list[0].document_number}` : "", () =>
    `<div class="ls">${list.slice(0, 30).map((x) => `<a class="sr" href="${rcEsc(x.url)}" target="_blank" rel="noopener noreferrer"><span class="mu">${rcEsc(f1Time(x.published) == null ? "" : c._day(f1Time(x.published), { day: "numeric", month: "short" }))}</span><span class="nm">${rcEsc(x.name)}</span><ha-icon icon="mdi:open-in-new"></ha-icon></a>`).join("")}</div>`);
};

export const f1ControlView = (c) => c._two(f1Messages(c) + f1Investigations(c), f1Limits(c) + f1Radio(c) + f1Documents(c));

// ── Replay ──
const f1Pick = (c, key, name) => {
  const st = c._st(key);
  if (!st || !Array.isArray(st.attributes?.options)) return "";
  const options = st.attributes.options.map((o) => [o, o]);
  if (!st.attributes.options.includes(st.state)) options.unshift(["", "–"]);
  return `<div class="fld"><div class="mu">${rcEsc(name)}</div>${c._choose(key, options, st.attributes.options.includes(st.state) ? st.state : "", name)}</div>`;
};
const f1Press = (c, key, icon, name, big = false) =>
  c._ids[`button.${key}`] ? `<button class="rb${big ? " big" : ""}" data-press="button.${key}" data-k="${key}" title="${rcEsc(c._t(name))}" aria-label="${rcEsc(c._t(name))}"><ha-icon icon="${icon}"></ha-icon></button>` : "";
const f1Switch = (c, key, name) => {
  const on = c._val(key) === "on";
  return `<button class="sw${on ? " on" : ""}" role="switch" aria-checked="${on}" aria-label="${rcEsc(name)}" data-toggle="${key}" data-k="${key}"><i></i></button>`;
};

export const f1ReplayView = (c) => {
  const a = c._at("sensor.replay_status");
  const state = c._val("sensor.replay_status");
  const total = f1Num(a.playback_total_s);
  const at = f1Num(a.playback_position_s);
  const loading = f1Num(a.download_progress);
  const pills = { playing: ["playing", "green"], paused: ["paused", "amber"], ready: ["ready", "green"], loading: ["loading", "blue"] };
  const pill = pills[state] ? c._chip(c._t(pills[state][0]) + (state === "loading" && loading ? ` ${c._fmt(loading)} %` : ""), pills[state][1]) : "";
  const playable = ["playing", "paused", "seeking", "ready"].includes(state);
  const player = c._ids["button.replay_play"]
    ? `<div class="bx">${total ? `<div class="br1"><b>${rcEsc(a.playback_position_formatted || "0:00")}</b><span class="mu">${rcEsc(a.playback_total_formatted || "")}</span></div><div class="pb t-red"><i style="width:${Math.min(100, ((at || 0) / total) * 100).toFixed(1)}%"></i></div>` : ""}<div class="ply">${playable
      ? f1Press(c, "replay_stop", "mdi:stop", "stop") + f1Press(c, "replay_back_30", "mdi:rewind-30", "back_30") + (state === "playing" ? f1Press(c, "replay_pause", "mdi:pause", "pause", true) : f1Press(c, "replay_play", "mdi:play", "play", true)) + f1Press(c, "replay_forward_30", "mdi:fast-forward-30", "forward_30")
      : f1Press(c, "replay_load", "mdi:download", "load", true)}${f1Press(c, "replay_refresh", "mdi:refresh", "refresh")}</div></div>`
    : "";
  const picks = [f1Pick(c, "select.replay_year", c._t("year")), f1Pick(c, "select.replay_session", c._t("session")), f1Pick(c, "select.replay_start_reference", c._t("play_from")), f1Pick(c, "select.favorite_driver", c._t("ed_favorite"))].filter(Boolean);
  const replay = picks.length || player ? c._h(c._t("watch_again"), pill) + (picks.length ? `<div class="fs c2">${picks.join("")}</div>` : "") + player : "";
  const delay = c._st("number.live_delay");
  const value = c._num("number.live_delay");
  const rows = [
    delay && value != null
      ? c._row("mdi:timer-sync-outline", "blue", c._t("tv_delay"), c._t("tv_delay_text"), `<label class="num"><input type="number" data-delay data-k="delay" value="${rcEsc(value)}" min="${rcEsc(delay.attributes?.min ?? 0)}" max="${rcEsc(delay.attributes?.max ?? 300)}" step="${rcEsc(delay.attributes?.step ?? 1)}" aria-label="${rcEsc(c._t("tv_delay"))}">s</label>`)
      : "",
    c._ids["switch.delay_calibration"]
      ? c._row("mdi:tune", "grey", c._t("calibrate"), c._t(c._val("switch.delay_calibration") === "on" ? "calibrate_on" : "calibrate_text"), (c._val("switch.delay_calibration") === "on" && c._ids["button.delay_calibration_match"] ? `<button class="btn" data-press="button.delay_calibration_match" data-k="match">${rcEsc(c._t("match"))}</button>` : "") + f1Switch(c, "switch.delay_calibration", c._t("calibrate")))
      : "",
    c._ids["switch.no_spoiler_mode"] ? c._row("mdi:eye-off", "amber", c._t("no_spoiler"), c._t("no_spoiler_text"), f1Switch(c, "switch.no_spoiler_mode", c._t("no_spoiler"))) : "",
  ].filter(Boolean);
  const token = c._val("sensor.f1tv_token_status");
  const until = f1Time(c._val("sensor.f1tv_token_expires_at"));
  const tones = { valid: "green", expiring_soon: "amber", expired: "red", invalid: "red", rejected: "red" };
  if (tones[token]) rows.push(c._row("mdi:account", "grey", c._t("f1tv"), until == null ? "" : c._t("until", { d: `${c._day(until)}, ${c._clock(until)}` }), c._chip(c._t(tones[token] === "red" ? "expired" : tones[token] === "amber" ? "expiring" : "active"), tones[token])));
  return c._two(replay, rows.length ? c._h(c._t("watch_live")) + `<div class="ls">${rows.join("")}</div>` : "");
};
