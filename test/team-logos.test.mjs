import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { addressesOf, changedTeams, nextVersion, parseBranding, renderData } from "../scripts/update-team-logos.mjs";
import { F1_TEAM_ALIASES, F1_TEAM_LOGOS } from "../src/f1-card/team-logos-data.js";
import { F1_TEAM_WHITE, f1TeamCode, f1TeamKey, f1TeamLogo } from "../src/f1-card/team-logos.js";

const DATA = readFileSync(new URL("../src/f1-card/team-logos-data.js", import.meta.url), "utf8");
const TEAMS = ["Alpine", "Aston Martin", "Audi", "Cadillac", "Ferrari", "Haas", "McLaren", "Mercedes", "Racing Bulls", "Williams"];
const address = (team) => `https://media.formula1.com/image/upload/c_lfill,w_48/f1/2026${team.toLowerCase().replace(" ", "")}logowhite.webp`;
const source = ({ logos = TEAMS.map((t) => [t, address(t)]), aliases = [["rb f1 team", "Racing Bulls"]], white = ["Audi"] } = {}) =>
  `const TEAM_LOGO_URLS = {\n${logos.map(([k, v]) => `  '${k}': '${v}',`).join("\n")}\n};\n\n` +
  `const TEAM_LOGO_ALIASES = {\n${aliases.map(([k, v]) => `  '${k}': '${v}',`).join("\n")}\n};\n\n` +
  `const TEAM_LOGO_FORCE_WHITE = new Set([${white.map((w) => `'${w}'`).join(", ")}]);\n`;

test("the list of the integration is read, sorted, and written the same whatever its order", () => {
  const list = parseBranding(source());
  assert.equal(list.logos.length, 10);
  assert.deepEqual(list.aliases.find(([k]) => k === "ferrari"), ["ferrari", "Ferrari"]);
  assert.equal(renderData(list), renderData(parseBranding(source({ logos: TEAMS.toReversed().map((t) => [t, address(t)]) }))));
  assert.equal(addressesOf(list).length, 20);
});

test("a list that does not look like the one expected is refused", () => {
  const other = (value) => source({ logos: TEAMS.map((t, i) => [t, i ? address(t) : value]) });
  for (const bad of ["http://media.formula1.com/image/upload/a.webp", "https://example.com/image/upload/a.webp",
    "https://media.formula1.com.example.com/image/upload/a.webp", "https://media.formula1.com/image/upload/../a.webp",
    'https://media.formula1.com/image/upload/a"onerror=.webp', "javascript:alert(1)"])
    assert.throws(() => parseBranding(other(bad)), /team logos/, bad);
  assert.throws(() => parseBranding(source({ logos: [["Audi", address("Audi")]] })), /1 teams only/);
  assert.throws(() => parseBranding(source({ aliases: [["lotus", "Lotus"]] })), /without a logo/);
  assert.throws(() => parseBranding(source().replace("'Audi': ", "'Audi': base + ")), /unexpected line/);
  assert.throws(() => parseBranding("export default {}"), /not found/);
});

test("a change names its teams and gets its own version", () => {
  const before = renderData(parseBranding(source()));
  const list = parseBranding(source({ logos: TEAMS.map((t) => [t, address(t).replace("2026audi", "2027audi")]) }));
  assert.deepEqual(changedTeams(before, list), ["Audi"]);
  const next = nextVersion({ version: "1.2.9", released: true, date: "2027-01-04", entry: "- X.", changelog: "# Changelog\n\n## 1.2.9 - 2027-01-01\n\n### Fixes\n- Y.\n" });
  assert.deepEqual([next.version, next.release], ["1.2.10", true]);
  assert.equal(next.changelog, "# Changelog\n\n## 1.2.10 - 2027-01-04\n\n### Fixes\n- X.\n\n## 1.2.9 - 2027-01-01\n\n### Fixes\n- Y.\n");
});

test("what waits for the maintainer is not released with it", () => {
  const old = "## 1.0.0 - 2027-01-01\n\n### Features\n- Y.\n";
  const run = (changelog, released) => nextVersion({ version: "1.1.0", released, date: "2027-01-04", entry: "- X.", changelog });
  const unreleased = run(`# Changelog\n\n## Unreleased\n\n### Fixes\n- Z.\n\n${old}`, true);
  assert.deepEqual([unreleased.version, unreleased.release], ["1.1.0", false]);
  assert.equal(unreleased.changelog, `# Changelog\n\n## Unreleased\n\n### Fixes\n- X.\n- Z.\n\n${old}`);
  const pending = run(`# Changelog\n\n## 1.1.0 - 2027-01-02\n\n### Features\n- Z.\n\n${old}`, false);
  assert.equal(pending.release, false);
  assert.equal(pending.changelog, `# Changelog\n\n## 1.1.0 - 2027-01-02\n\n### Features\n- Z.\n\n### Fixes\n- X.\n\n${old}`);
});

test("the names of the results and of the live timing find their logo", () => {
  for (const team of ["Mercedes", "Ferrari", "Red Bull", "McLaren", "RB F1 Team", "Alpine F1 Team", "Haas F1 Team", "Aston Martin", "Williams", "Audi", "Cadillac F1 Team"])
    assert.match(f1TeamLogo(team).src, /^https:\/\/media\.formula1\.com\//, team);
  for (const team of Object.values(F1_TEAM_ALIASES)) assert.ok(F1_TEAM_LOGOS[team], team);
  for (const team of F1_TEAM_WHITE) assert.ok(F1_TEAM_LOGOS[team], team);
  assert.equal(f1TeamKey("constructor"), null);
  assert.equal(f1TeamLogo("Unknown"), null);
  assert.deepEqual([f1TeamCode("Red Bull"), f1TeamCode("Unknown"), f1TeamCode(null)], ["RBR", "UNK", ""]);
});

test("a black logo is white on a dark theme, the other one is its fallback", () => {
  const [dark, light] = [f1TeamLogo("Mercedes"), f1TeamLogo("Mercedes", { dark: false, size: 96 })];
  assert.match(dark.src, /logowhite\./);
  assert.match(light.src, /w_96.*mercedeslogo\./);
  assert.match(light.fallback, /logowhite\./);
  assert.doesNotMatch(f1TeamLogo("Ferrari").src, /logo(white|light)/);
  assert.match(DATA, /do not edit by hand/);
});
