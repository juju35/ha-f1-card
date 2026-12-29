// ── The card ─────────────────────────────────────────────────────────────────
import { F1_I18N } from "../shared/i18n/tables.js";
import { rcEsc, rcLoadedTexts, rcMemo } from "../shared/helpers.js";
import { rcOn } from "../shared/in-place-redraw.js";
import { ScCard } from "../shared/scene-card.js";
import { rcZone } from "../shared/zone.js";
import { f1Badge, f1Broken, f1Face } from "./art.js";
import { f1CircuitId, f1Map } from "./circuit.js";
import { F1_NONE, f1Drivers, f1Entities, f1List, f1Next, f1Num, f1SessionKey, f1Sessions, f1Time, f1Url } from "./data.js";
import { F1_SKY, f1Cloth, f1Header, f1Lights } from "./header.js";
import { f1Message, f1RaceName } from "./messages.js";
import { F1_STYLES } from "./styles.js";
import { f1TeamKey } from "./team-logos.js";
import { f1ControlView, f1ReplayView } from "./view-control.js";
import { F1_FLAGS, f1InfoView, f1ScheduleView, f1WeatherView } from "./view-weekend.js";
import { f1LiveView, f1PitsView } from "./view-live.js";
import { f1DriversView, f1ProgressView, f1ResultsView, f1TeamsView } from "./view-season.js";

// The tabs, in their order: icon, what it shows. `control` and `replay` are off until turned on.
export const F1_TABS = {
  live: ["mdi:timer-outline", f1LiveView],
  info: ["mdi:map-marker-path", f1InfoView],
  schedule: ["mdi:calendar-clock", f1ScheduleView],
  results: ["mdi:flag-checkered", f1ResultsView],
  teams: ["mdi:car-sports", f1TeamsView],
  drivers: ["mdi:racing-helmet", f1DriversView],
  progress: ["mdi:chart-line", f1ProgressView],
  weather: ["mdi:weather-partly-rainy", f1WeatherView],
  pits: ["mdi:car-wrench", f1PitsView],
  control: ["mdi:gavel", f1ControlView],
  replay: ["mdi:history", f1ReplayView],
};
// What the no spoiler mode hides until asked for.
const F1_SPOILERS = new Set(["live", "results", "teams", "drivers", "progress", "pits", "control"]);
// From this width on (px), the wide layout; back to the narrow one a little under it.
const F1_WIDE = 760;
// The cars on the header's small circuit: the first ones.
const F1_HEAD_CARS = 6;

export class F1Card extends ScCard {
  static tag = "f1-card";
  static icon = "mdi:racing-helmet";
  static i18n = F1_I18N;
  static tones = { live: "red", soon: "amber", replay: "violet", off: "grey" };
  // The clocks and the countdown move on every minute.
  static refresh = 60 * 1000;
  static defaults = {
    illustration: true, illustration_theme: "auto", show_subtitle: true, first_tab: "auto", driver_photos: true, team_logos: true, circuit_image: true, animations: true,
    tab_live: true, tab_info: true, tab_schedule: true, tab_results: true, tab_teams: true, tab_drivers: true, tab_progress: true, tab_weather: true, tab_pits: true, tab_control: false, tab_replay: false,
  };

  static getStubConfig() {
    return {};
  }

  constructor() {
    super();
    this._sel = {};
    this._wide = false;
  }

  getCardSize() {
    return 10;
  }

  getGridOptions() {
    return { columns: "full", min_columns: 6, rows: "auto" };
  }

  setConfig(config) {
    this._tab = null;
    super.setConfig(config);
  }

  connectedCallback() {
    super.connectedCallback();
    // Drawn before it was on the page, or left and back: the cars are followed again.
    if (this._items) this._redraw();
  }

  disconnectedCallback() {
    // Shown again later: on its first tab, silent, the results hidden again.
    this._tab = null;
    this._sel = {};
    this._reveal = false;
    this._hush();
    this._stopMap();
    super.disconnectedCallback();
  }

  _onWidth(w) {
    const wide = this._wide ? w > F1_WIDE - 20 : w >= F1_WIDE;
    if (wide === this._wide) return;
    this._wide = wide;
    this._redraw();
  }

  // Home Assistant updates the card at every state change of the house: drawn again only when one of its own entities
  // changed, or the minute, the language, the theme.
  _render() {
    if (!this._config || !this._hass || !this.shadowRoot) return;
    const h = this._hass;
    const ids = rcMemo((this._memo ||= {}), "ids", [this._config, h.entities, h.devices, h.entities ? 0 : Object.keys(h.states).length], () => f1Entities(h, this._config));
    this._ids = ids;
    const deps = [this._config, h.themes?.darkMode, h.locale, h.language, h.config, Math.floor(Date.now() / 6e4), rcLoadedTexts(F1_I18N, this._lang()), ...Object.values(ids).map((id) => h.states[id])];
    if (this._sig && this._deps?.length === deps.length && deps.every((d, i) => d === this._deps[i])) return;
    this._deps = deps;
    this._sig = "drawn";
    this._items = this._collect();
    this._draw(this._items);
  }

  // ── What the views read: an entity by its key (`sensor.next_race`) ──
  _st(key) {
    return this._hass.states[this._ids[key]];
  }

  // Its state, null while it has none.
  _val(key) {
    const s = this._st(key)?.state;
    return s == null || F1_NONE.has(s) ? null : s;
  }

  _at(key) {
    return this._st(key)?.attributes || {};
  }

  _num(key) {
    return f1Num(this._val(key));
  }

  // ── Words and formats ──
  _day(t, opts = { weekday: "short", day: "numeric", month: "short" }, tz = rcZone(this._hass)) {
    return this._intl(Intl.DateTimeFormat, { ...opts, timeZone: tz }, "", new Date(t));
  }

  _unit(v, unit, digits = 0) {
    return this._intl(Intl.NumberFormat, { style: "unit", unit, unitDisplay: "short", maximumFractionDigits: digits }, `${v}`, v);
  }

  // « 74 days », the number large.
  _large(v, unit) {
    try {
      return new Intl.NumberFormat(this._lang(), { style: "unit", unit, unitDisplay: "long" }).formatToParts(v).map((p) => (p.type === "unit" ? `<small>${rcEsc(p.value)}</small>` : rcEsc(p.value))).join("");
    } catch {
      return `${v}`;
    }
  }

  _ago(v, unit) {
    let text = `${v}`;
    try {
      text = new Intl.RelativeTimeFormat(this._lang(), { numeric: "auto", style: "short" }).format(v, unit);
    } catch {
      // The number alone.
    }
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  _temp(c) {
    const v = f1Num(c);
    if (v == null) return null;
    const f = this._hass.config?.unit_system?.temperature === "°F";
    return `${this._fmt(f ? v * 1.8 + 32 : v)} ${f ? "°F" : "°C"}`;
  }

  _wind(ms) {
    const v = f1Num(ms);
    if (v == null) return null;
    const unit = this._hass.config?.unit_system?.wind_speed || "km/h";
    return `${this._fmt(v * ({ "km/h": 3.6, mph: 2.23694, kn: 1.94384, "ft/s": 3.28084 }[unit] || 1))} ${unit}`;
  }

  // A clock of the feed (`1:02:03`) or a number of seconds: « 1 h 02 », « 12 min ».
  _span(key) {
    const a = this._at(key);
    const v = f1Num(a.value_seconds) ?? (this._val(key) || "").split(":").reduce((s, x) => s * 60 + Number(x), 0);
    if (!this._val(key) || !Number.isFinite(v)) return null;
    const m = Math.floor(v / 60);
    return m >= 60 ? `${this._unit(Math.floor(m / 60), "hour")} ${String(m % 60).padStart(2, "0")}` : this._unit(m, "minute");
  }

  _country(code, name) {
    try {
      return new Intl.DisplayNames([this._lang()], { type: "region" }).of(String(code).toUpperCase()) || name;
    } catch {
      return name;
    }
  }

  _race(name) {
    return f1RaceName(name, this._lang());
  }

  _session(key) {
    return key ? this._t(`s_${key}`) : "";
  }

  // Race control's words, with the drivers' names.
  _said(text) {
    return f1Message(text, (k, v) => this._t(k, v), (code) => this._driver(code).last);
  }

  // ── Drivers and teams ──
  _driver(code) {
    return this._items?.drivers.get(code) || this._people.get(code) || { code, last: code };
  }

  _byNumber(n) {
    return [...this._people.values()].find((d) => d.number === String(n));
  }

  _face(d, cls) {
    return f1Face(d, { photos: this._config.driver_photos !== false, cls });
  }

  _logo(team, color) {
    return f1Badge(team, { logos: this._config.team_logos !== false, dark: this._dark(), color });
  }

  // A driver in a table: the photo, the logo, the name over the team.
  _who(d, { name = d.last || d.code, sub = d.team, logo = true } = {}) {
    return `<div class="who">${this._face(d)}${logo && d.team ? this._logo(d.team, d.color) : ""}<div><div class="nm">${rcEsc(name)}</div>${sub ? `<div class="mu">${rcEsc(sub)}</div>` : ""}</div></div>`;
  }

  _favourite() {
    const own = String(this._config.favorite || "").toUpperCase();
    const code = own || this._at("sensor.favorite_driver").tla || this._at("sensor.favorite_driver").selected || this._val("select.favorite_driver");
    return /^[A-Z]{3}$/.test(code || "") ? code : null;
  }

  // ── What there is to show ──
  _collect() {
    const now = Date.now();
    this._people = rcMemo(this._memo, "people", ["sensor.driver_list", "sensor.driver_standings", "sensor.driver_positions"].map((k) => this._st(k)), () =>
      f1Drivers(this._at("sensor.driver_list").drivers, this._at("sensor.driver_standings").driver_standings, this._at("sensor.driver_positions").drivers),
    );
    const race = this._at("sensor.next_race");
    const sessions = f1Sessions(race);
    const status = this._val("sensor.session_status");
    const replay = ["playing", "paused", "seeking"].includes(this._val("sensor.replay_status"));
    const running = ["live", "suspended", "break"].includes(status);
    const m = {
      now, race, sessions, status, replay, running,
      next: f1Next(sessions, now),
      drivers: this._people,
      start: f1Time(race.race_start_utc) ?? f1Time(race.race_start) ?? f1Time(this._val("sensor.next_race")),
      session: f1SessionKey(this._val("sensor.current_session")),
      hidden: this._val("switch.no_spoiler_mode") === "on" && !this._reveal,
      fav: this._favourite(),
    };
    m.isRace = m.session === "race" || m.session === "sprint";
    m.live = (running || replay || ["pre", "finished", "finalised"].includes(status)) && f1List(this._at("sensor.driver_positions").drivers).length > 0;
    if (!Object.keys(this._ids).length) return { ...m, state: "off", tabs: [], hint: this._t("none") };
    m.tabs = Object.keys(F1_TABS).filter((k) => this._config[`tab_${k}`] && this._has(k, m));
    // Automatic: the live tab during a session, else the first one.
    const first = this._config.first_tab;
    m.tab = [this._tab, first === "auto" || (first !== "live" && m.running) ? null : first].find((k) => m.tabs.includes(k)) || m.tabs[0];
    if (!m.tab) return { ...m, state: "off", hint: this._t("no_data") };
    return { ...m, ...this._status(m) };
  }

  // A tab without data is not shown.
  _has(tab, m) {
    const list = (key, name) => f1List(this._at(key)[name]).length > 0;
    switch (tab) {
      case "live": return m.live;
      case "info": case "schedule": return m.start != null || m.race.race_name != null;
      case "results": return list("sensor.last_race_results", "results");
      case "teams": return list("sensor.constructor_standings", "constructor_standings");
      case "drivers": return list("sensor.driver_standings", "driver_standings");
      case "progress": return list("sensor.driver_points_progression", "rounds");
      case "weather": return !!(this._val("sensor.weather") || this._val("sensor.track_weather"));
      case "pits": return !!(this._ids["sensor.current_tyres"] || this._ids["sensor.pitstops"]);
      case "control": return !!(this._ids["sensor.race_control"] || this._ids["sensor.investigations"] || this._ids["sensor.fia_documents"]);
      default: return !!(this._ids["select.replay_session"] || this._ids["number.live_delay"] || this._ids["switch.no_spoiler_mode"]);
    }
  }

  // The header: its state, its pill, the line under the title, the lights that are on and the pits' sign.
  _status(m) {
    const name = this._race(m.race.race_name || this._at("sensor.current_session").meeting_name);
    if (m.running || m.replay) {
      const sub = [this._race(this._at("sensor.current_session").meeting_name) || name, this._session(m.session)].filter(Boolean).join(" · ");
      return { state: m.replay ? "replay" : "live", pill: this._t(m.replay ? "tab_replay" : "tab_live"), sub, pit: m.tab === "pits" };
    }
    const scene = { pit: m.tab === "pits", lit: f1Lights(m.start, m.now) };
    if (m.hidden && F1_SPOILERS.has(m.tab)) return { state: "soon", pill: this._t("no_spoiler"), sub: name, ...scene };
    // The race, or the next session from the day before it on.
    const at = m.next && m.next.t - m.now < 864e5 ? m.next.t : m.start;
    if (at == null || at < m.now) return { state: "off", pill: "", sub: name, ...scene };
    const min = Math.round((at - m.now) / 6e4);
    const pill = min < 60 ? this._ago(min, "minute") : min < 48 * 60 ? this._ago(Math.round(min / 60), "hour") : this._ago(Math.floor(min / 1440), "day");
    const when = this._folded() ? this._day(at, { day: "numeric", month: "short" }) : `${this._day(at)}, ${this._clock(at)}`;
    return { state: "soon", pill, sub: this._wide || this._folded() ? `${name} · ${when}` : name, ...scene };
  }

  _scene(m, night) {
    const track = f1Header(this._circuitId(m), { wide: this._wide, lit: m.lit, pit: m.pit });
    this._track = track;
    // During a session the line has the flag's colour.
    const flag = m.running || m.replay ? F1_FLAGS[String(this._val("sensor.track_status") || "").toUpperCase()]?.[1] : null;
    return {
      art: `${f1Cloth(this._wide, flag ? ` f-${flag}` : m.lit && !m.pit ? " th" : "")}<svg class="trk${flag ? ` f-${flag}` : ""}" data-k="trk" viewBox="0 0 ${track.w} ${track.h}" width="${track.w}" height="${track.h}" preserveAspectRatio="xMaxYMid meet" aria-hidden="true">${track.svg}</svg>`,
      sky: F1_SKY[night ? "night" : "day"],
    };
  }

  // Folded to its header: the mini card before its zoom.
  _folded() {
    return false;
  }

  // ── Drawing ──
  _draw(m) {
    const html = m.hint ? `<div class="hint">${rcEsc(m.hint)}</div>` : `${this._nav(m)}<div class="bd">${this._view(m)}</div>`;
    this._paint(m, `f1${this._wide ? " wide" : ""}`, this._header(m) + html);
  }

  _drawMini(m) {
    this._paint(m, this._config.illustration === false ? "f1" : "f1 bn", this._header({ ...m, ...this._miniStatus(m) }));
  }

  // The mini card says what matters: the lap and the first two during a race, the favourite driver while in the pits.
  _miniStatus(m) {
    if (m.hint || !(m.running || m.replay) || m.hidden) return m.hint ? { sub: m.hint } : {};
    const rows = f1List(this._at("sensor.driver_positions").drivers);
    const fav = rows.find((d) => d.tla === m.fav);
    if (fav?.in_pit && m.isRace) return { sub: `${this._driver(fav.tla).last} · ${this._t("in_pit")}`, pit: true };
    const lap = this._num("sensor.race_lap_count");
    const top = rows.filter((d) => [1, 2].includes(Number(d.current_position))).map((d) => d.tla).join(", ");
    const parts = [lap && m.isRace ? this._t("lap_of", { n: this._fmt(lap), m: this._at("sensor.race_lap_count").total_laps ?? "–" }) : this._session(m.session), top];
    return { sub: parts.filter(Boolean).join(" · ") };
  }

  _paint(m, cls, html) {
    const key = this._focusKey();
    if (this._shell(m, cls, html)) this._wire(key);
    this._followCars(m);
  }

  _nav(m) {
    const many = m.tabs.length > 9 ? " many" : "";
    return `<div class="nav${many}" role="tablist" aria-label="${rcEsc(this._t("views"))}">${m.tabs
      .map((k) => {
        const name = rcEsc(this._t(`tab_${k}`));
        const on = k === m.tab;
        return `<button role="tab" class="tb${on ? " on" : ""}" data-tab="${k}" data-k="tab-${k}" aria-selected="${on}" aria-label="${name}" title="${name}"><ha-icon icon="${F1_TABS[k][0]}"></ha-icon>${on || this._wide ? `<span>${name}</span>` : ""}</button>`;
      })
      .join("")}</div>`;
  }

  _view(m) {
    if (m.hidden && F1_SPOILERS.has(m.tab)) return this._note("mdi:eye-off", "amber", this._t("hidden"), this._t("hidden_text"), `<button class="btn" data-reveal data-k="reveal">${rcEsc(this._t("reveal"))}</button>`);
    return F1_TABS[m.tab][1](this, m);
  }

  // ── Pieces shared by the views ──
  // A title, a line under it and what goes at its right.
  _h(title, right = "", sub = "") {
    return `<div class="h"><div><h3>${rcEsc(title)}</h3>${sub ? `<div class="mu">${rcEsc(sub)}</div>` : ""}</div>${right ? `<div class="hr">${right}</div>` : ""}</div>`;
  }

  _chip(text, tone = "grey") {
    return `<span class="chp t-${tone}">${rcEsc(text)}</span>`;
  }

  // A tile: a pastille, what it is over its value. Nothing without a value.
  _fact(icon, tone, name, value) {
    return value == null || value === "" ? "" : `<div class="fa t-${tone}"><span class="ci"><ha-icon icon="${icon}"></ha-icon></span><div><div class="mu">${rcEsc(name)}</div><div class="nm">${rcEsc(value)}</div></div></div>`;
  }

  _facts(list, cls = "c3") {
    const items = list.filter(Boolean);
    return items.length ? `<div class="fs ${cls}">${items.join("")}</div>` : "";
  }

  _row(icon, tone, title, sub, right = "") {
    return `<div class="rw t-${tone}"><span class="ci"><ha-icon icon="${icon}"></ha-icon></span><div class="rx"><div class="nm">${rcEsc(title)}</div>${sub ? `<div class="mu">${rcEsc(sub)}</div>` : ""}</div>${right}</div>`;
  }

  _note(icon, tone, title, text, button = "") {
    return `<div class="em t-${tone}"><span class="ci"><ha-icon icon="${icon}"></ha-icon></span><div class="nm">${rcEsc(title)}</div><div class="mu">${rcEsc(text)}</div>${button}</div>`;
  }

  // A button that opens the rest of a list, and closes it.
  _more(key, text) {
    const open = this._open.has(key);
    return `<button class="btn more" data-fold="${key}" data-k="f-${key}" aria-expanded="${open}">${rcEsc(open ? this._t("less") : text)}</button>`;
  }

  // Two or three choices side by side; `key`: where the choice is kept (`_sel`).
  _seg(key, options, value) {
    return `<div class="seg" role="group">${options.map(([v, name]) => `<button data-pick="${key}" data-v="${v}" data-k="${key}-${v}" aria-pressed="${v === value}">${rcEsc(name)}</button>`).join("")}</div>`;
  }

  _choose(key, options, value, label) {
    return `<label class="sel"><select data-pick="${key}" data-k="${key}" aria-label="${rcEsc(label)}">${options.map(([v, name]) => `<option value="${rcEsc(v)}"${String(v) === String(value) ? " selected" : ""}>${rcEsc(name)}</option>`).join("")}</select><ha-icon icon="mdi:chevron-down"></ha-icon></label>`;
  }

  // Everyone, or one driver: kept from one tab to the next.
  _filter(codes) {
    const list = [...new Set(codes.filter(Boolean))].map((c) => [c, this._driver(c).last]).sort((a, b) => a[1].localeCompare(b[1]));
    return this._choose("driver", [["", this._t("all_drivers")], ...list], this._sel.driver || "", this._t("all_drivers"));
  }

  _two(a, b) {
    return this._wide && a && b ? `<div class="two"><div>${a}</div><div>${b}</div></div>` : a + b;
  }

  // The columns are [class, title]; a cell is HTML.
  _table(columns, rows, cls = "") {
    return `<table class="${cls}"><thead><tr>${columns.map(([c, name]) => `<th scope="col" class="${c}">${rcEsc(name)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr${r.on ? ' class="on"' : ""}>${r.cells.map((v, i) => `<td class="${columns[i][0]}">${v}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  }

  // ── The circuit ──
  // The one of the session under way, once the stream has named it, else of the next race.
  _circuitId(m) {
    return f1CircuitId(m.race?.circuit_id, m.running || m.replay ? this._mapSnapshot?.session?.circuit_key : null);
  }

  _circuit(m, labels) {
    const id = this._circuitId(m);
    if (!id) return "";
    const map = f1Map(id, { labels, lang: this._lang(), t: (k, v) => this._t(k, v) });
    this._map = map;
    return `<svg class="map" data-k="map" viewBox="0 0 ${map.w} ${map.h}" role="img" aria-label="${rcEsc(m.race.circuit_name || "")}">${map.svg}</svg>`;
  }

  // The cars on the circuit, from the integration's stream, while the header or the live tab draws one during a session.
  _followCars(m) {
    const drawn = this._config.illustration !== false || (m.tab === "live" && !this._folded());
    const wanted = drawn && !m.hidden && !m.hint && (m.running || m.replay) && this.isConnected !== false;
    if (!wanted) return this._stopMap();
    this._placeCars();
    if (this._mapSub || !this._hass.connection?.subscribeMessage) return;
    const device = this._hass.devices?.[this._hass.entities?.[this._ids["sensor.driver_positions"]]?.device_id];
    const entry = device?.primary_config_entry || device?.config_entries?.[0];
    const mine = (this._mapSub = {});
    this._hass.connection
      .subscribeMessage((msg) => this._onMap(mine, msg), { type: "f1_sensor/track_map/subscribe", throttle_ms: 1000, ...(entry ? { entry_id: entry } : {}) })
      .then((stop) => (this._mapSub === mine ? (mine.stop = stop) : stop()))
      // An older version without it: the circuit without the cars.
      .catch(() => {});
  }

  _onMap(sub, msg) {
    if (this._mapSub !== sub || !msg?.snapshot) return;
    const before = this._mapSnapshot?.session?.circuit_key;
    this._mapSnapshot = msg.snapshot;
    if (before !== msg.snapshot.session?.circuit_key) this._redraw();
    else this._placeCars();
  }

  _stopMap() {
    const sub = this._mapSub;
    this._mapSub = null;
    this._mapSnapshot = null;
    sub?.stop?.();
  }

  // Moves the cars without drawing the card again: they are the card's own nodes (data-rc-own). The live tab's circuit
  // has them all; the header's, small, the first six and the favourite driver's.
  _placeCars() {
    const cars = this._mapSnapshot?.stale ? [] : f1List(this._mapSnapshot?.drivers).filter((d) => f1Num(d.x) != null && f1Num(d.y) != null && !d.stale && !/off/i.test(d.status || ""));
    this._carsOn("svg.map", this._map?.at, cars, [6.5, 9]);
    const first = new Set(f1List(this._at("sensor.driver_positions").drivers).filter((d) => d.tla === this._items.fav || Number(d.current_position) <= F1_HEAD_CARS).map((d) => String(d.racing_number)));
    this._carsOn("svg.trk", this._track?.at, cars.filter((d) => first.has(String(d.racing_number))), [4, 5.2]);
  }

  // `radius`: a car's, the favourite driver's.
  _carsOn(selector, at, cars, radius) {
    const svg = this.shadowRoot.querySelector(selector);
    if (!svg || !at || !svg.ownerDocument?.createElementNS) return;
    let layer = svg.querySelector(".cars");
    if (!layer) {
      layer = svg.ownerDocument.createElementNS("http://www.w3.org/2000/svg", "g");
      layer.setAttribute("class", `cars${this._config.animations === false ? "" : " mv"}`);
      layer.setAttribute("data-rc-own", "");
      // Under the flag and the pits' sign.
      svg.insertBefore(layer, svg.querySelector(".cf, .pit"));
    }
    const seen = new Set();
    for (const d of cars) {
      const n = String(d.racing_number);
      seen.add(n);
      let dot = [...layer.children].find((e) => e.getAttribute("data-n") === n);
      if (!dot) {
        dot = svg.ownerDocument.createElementNS("http://www.w3.org/2000/svg", "circle");
        dot.setAttribute("data-n", n);
        layer.append(dot);
      }
      const who = this._byNumber(n) || {};
      dot.setAttribute("r", String(radius[who.code && who.code === this._items.fav ? 1 : 0]));
      dot.style.fill = who.color || "#8b929c";
      const [x, y] = at(d.x, d.y);
      dot.style.transform = `translate(${x}px, ${y}px)`;
    }
    for (const e of [...layer.children]) if (!seen.has(e.getAttribute("data-n"))) e.remove();
  }

  // ── Actions ──
  _call(domain, service, key, data = {}) {
    if (this._ids[key]) this._hass.callService(domain, service, { entity_id: this._ids[key], ...data });
  }

  // A team radio message: played, or stopped by a second tap.
  _listen(url) {
    const same = this._audio?.url === url;
    this._hush();
    if (same || !f1Url(url)) return this._redraw();
    const sound = new Audio(url);
    this._audio = { url, sound };
    sound.onended = sound.onerror = () => {
      if (this._audio?.sound !== sound) return;
      this._audio = null;
      this._redraw();
    };
    sound.play().catch(() => {});
    this._redraw();
  }

  _hush() {
    this._audio?.sound.pause();
    this._audio = null;
  }

  _pick(key, value) {
    if (key.startsWith("select.")) return value && this._call("select", "select_option", key, { option: value });
    this._sel[key] = value;
    this._redraw();
  }

  _bindAfter(root) {
    const on = (selector, type, act) => {
      for (const el of root.querySelectorAll(selector) || []) rcOn(el, type, () => act(el.dataset, el));
    };
    on("[data-tab]", "click", (d) => {
      this._tab = d.tab;
      this._open.clear();
      this._redraw();
    });
    on("button[data-pick]", "click", (d) => this._pick(d.pick, d.v));
    on("select[data-pick]", "change", (d, el) => this._pick(d.pick, el.value));
    on("[data-reveal]", "click", () => {
      this._reveal = true;
      this._redraw();
    });
    on("[data-press]", "click", (d) => this._call("button", "press", d.press));
    on("[data-toggle]", "click", (d) => this._call("switch", "toggle", d.toggle));
    on("[data-delay]", "change", (_, el) => this._call("number", "set_value", "number.live_delay", { value: Number(el.value) }));
    on("[data-radio]", "click", (d) => this._listen(d.radio));
    on("img[data-img]", "error", (_, el) => {
      f1Broken.add(el.getAttribute("src"));
      this._redraw();
    });
  }

  // The team of a name written another way (`RB F1 Team`, `Racing Bulls`).
  _sameTeam(a, b) {
    return !!a && !!b && (f1TeamKey(a) || a) === (f1TeamKey(b) || b);
  }

  static styles = `${ScCard.styles}${F1_STYLES}`;
}
