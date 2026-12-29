// Renders the F1 cards with a mock season and saves the README screenshots.
// Usage: npm install && npm run build && node scripts/screenshots/f1.mjs
// Renders f1-info, f1-schedule, f1-results, f1-teams, f1-drivers, f1-progress, f1-weather, f1-pits, f1-live, f1-control,
// f1-replay, f1-spoiler, f1-wide-info, f1-wide-live, f1-wide-results, f1-wide-progress, f1-mini-before, f1-mini-lights,
// f1-mini-race, f1-mini-flag and f1-mini-pits, each with its -dark twin. The photos and the logos are left out: the helmets and the letters are drawn.
import { pair, shoot } from "./harness.mjs";
import { pageScript, setup } from "./mock.mjs";

const still = (file, { config, ...s }) => pair(file, { ...s, config: { animations: false, driver_photos: false, team_logos: false, ...config } });
const tab = (name, scene, config) => still(name, { scene, config: { first_tab: name, ...config } });
const wide = (name, scene) => still(`wide-${name}`, { scene, width: 960, config: { first_tab: name } });
await shoot({
  prefix: "f1",
  tag: "f1-card",
  shots: [
    ...["info", "schedule", "results", "teams", "drivers", "progress"].flatMap((name) => tab(name, "before")),
    // During a session the card opens on the live tab: another one is tapped.
    ...still("live", { scene: "race" }),
    ...still("weather", { scene: "race", open: "[data-tab=weather]" }),
    ...still("pits", { scene: "race", open: "[data-tab=pits]" }),
    ...still("control", { scene: "race", open: "[data-tab=control]", config: { tab_control: true } }),
    ...tab("replay", "before", { tab_replay: true }),
    ...still("spoiler", { scene: "spoiler", config: { first_tab: "results" } }),
    ...["info", "results", "progress"].flatMap((name) => wide(name, "before")),
    ...wide("live", "race"),
  ],
  setup,
  ws: pageScript(),
});
await shoot({
  prefix: "f1-mini",
  tag: "f1-mini-card",
  shots: [...still("before", { scene: "before" }), ...still("lights", { scene: "before", days: 3.2 }), ...still("race", { scene: "race" }), ...still("flag", { scene: "race", flag: "YELLOW" }), ...still("pits", { scene: "race", pit: true })],
  setup,
  ws: pageScript(),
});
