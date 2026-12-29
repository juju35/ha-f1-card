// ── Editors and registration ─────────────────────────────────────────────────
import { F1_I18N } from "../shared/i18n/tables.js";
import { rcT } from "../shared/helpers.js";
import { rcAdvanced, rcBooleans, rcEditor, rcMini, rcRegister } from "../shared/mini-cards.js";
import { F1_TABS, F1Card } from "./card.js";
import { f1Drivers, f1Entities } from "./data.js";

const f1Schema = (booleans) => (lang, hass, config) => {
  const t = (key, vars) => rcT(F1_I18N, lang, key, vars);
  const ids = f1Entities(hass, config);
  const at = (key) => hass.states?.[ids[key]]?.attributes || {};
  const drivers = [...f1Drivers(at("sensor.driver_list").drivers, at("sensor.driver_standings").driver_standings).values()].sort((a, b) => a.last.localeCompare(b.last));
  const select = (name, options) => ({ name, selector: { select: { mode: "dropdown", options } } });
  // More than one entry of the integration: which one.
  const entries = new Set(Object.values(hass.entities || {}).filter((e) => e.platform === "f1_sensor").map((e) => hass.devices?.[e.device_id]?.primary_config_entry));
  return [
    ...(entries.size > 1 || config?.device ? [{ name: "device", selector: { device: { integration: "f1_sensor" } } }] : []),
    select("favorite", [{ value: "", label: t("ed_favorite_auto") }, ...drivers.map((d) => ({ value: d.code, label: d.name || d.code }))]),
    select("first_tab", ["auto", ...Object.keys(F1_TABS)].map((value) => ({ value, label: value === "auto" ? t("ed_language_auto") : t(`tab_${value}`) }))),
    { name: "title", selector: { text: {} } },
    { name: "navigation_path", selector: { navigation: {} } },
    { name: "tabs", type: "expandable", flatten: true, schema: rcBooleans(...Object.keys(F1_TABS).map((k) => `tab_${k}`)) },
    ...rcBooleans("driver_photos", "team_logos", "circuit_image", "show_title", "show_subtitle", "illustration", "animations", ...booleans),
    select("illustration_theme", ["auto", "day", "night"].map((value) => ({ value, label: t(`ed_theme_${value}`) }))),
    ...rcAdvanced(F1_I18N, lang, "language"),
  ];
};
const F1_HELPERS = ["driver_photos", "team_logos", "circuit_image", "tab_control", "tab_replay", "zoom", "language"];
// The tabs' switches carry the tabs' names.
const f1Labels = Object.fromEntries(Object.keys(F1_TABS).map((k) => [`tab_${k}`, `tab_${k}`]));

rcRegister(F1Card, rcEditor({ card: F1Card, helpers: F1_HELPERS, labels: f1Labels, schema: f1Schema([]) }), "F1 Card", "Formula 1 in tabs, from the F1 Sensor integration: the next race and its circuit, the live timing, the results, the standings, the weather and the stops");

// ── Mini card ──
// The header alone: the countdown, the lap and the first two, the favourite driver in the pits; its zoom opens the card.
class F1MiniCard extends rcMini(F1Card, "f1-mini-card", "") {
  _folded() {
    return !this._zoomed;
  }

  getCardSize() {
    return this._zoomed ? super.getCardSize() : 2;
  }
}

rcRegister(F1MiniCard, rcEditor({ card: F1MiniCard, helpers: F1_HELPERS, labels: f1Labels, schema: f1Schema(["zoom"]) }), "F1 Mini Card", "The next Formula 1 race or the live one at a glance, with a zoom to the full card");
