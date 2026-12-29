// Refreshes src/f1-card/team-logos-data.js, the addresses of the team logos, from the F1 Sensor integration
// (https://github.com/Nicxe/f1_sensor, MIT License). Run every week by .github/workflows/team-logos.yml, or by hand:
//   node scripts/update-team-logos.mjs            the list of the integration's main branch
//   node scripts/update-team-logos.mjs --data     the list alone: no version bump, no changelog entry
//   node scripts/update-team-logos.mjs --source f a local copy of the integration's file
// What comes from outside is read as text, never executed, and only addresses of Formula 1's image server get through:
// a file that no longer looks like the one expected stops the script, and nothing is written.
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const SOURCE =
  "https://raw.githubusercontent.com/Nicxe/f1_sensor/main/custom_components/f1_sensor/www/f1-sensor-live-data-card/platform/branding.js";
const DATA = new URL("../src/f1-card/team-logos-data.js", import.meta.url);
const ROOT = new URL("../", import.meta.url);
const MAX_BYTES = 200_000;
const MIN_TEAMS = 10;

const NAME = /^[\p{L}\p{N}][\p{L}\p{N} .&-]{0,39}$/u;
const ADDRESS = /^https:\/\/media\.formula1\.com\/image\/upload\/[\w./,-]+\.(?:webp|png|svg)$/;
const ENTRY = /^(?:'([^'\\]+)'|"([^"\\]+)"|([A-Za-z_$][\w$]*))\s*:\s*(?:'([^'\\]*)'|"([^"\\]*)")\s*,?$/;

const fail = (message) => {
  throw new Error(`team logos: ${message}`);
};

// The entries of `const <name> = { key: 'value', … };`, one a line.
const readObject = (text, name) => {
  const block = text.match(new RegExp(`const ${name} = \\{\\r?\\n([\\s\\S]*?)\\r?\\n\\};`));
  if (!block) fail(`${name} not found in the integration's file`);
  const entries = new Map();
  for (const line of block[1].split(/\r?\n/).map((l) => l.trim())) {
    if (!line || line.startsWith("//")) continue;
    const m = line.match(ENTRY);
    if (!m) fail(`${name}: unexpected line "${line.slice(0, 80)}"`);
    entries.set(m[1] ?? m[2] ?? m[3], m[4] ?? m[5]);
  }
  return entries;
};

const readSet = (text, name) => {
  const block = text.match(new RegExp(`const ${name} = new Set\\(\\[([^\\]]*)\\]\\);`));
  if (!block) fail(`${name} not found in the integration's file`);
  return [...block[1].matchAll(/'([^'\\]+)'|"([^"\\]+)"/g)].map((m) => m[1] ?? m[2]);
};

export const parseBranding = (text) => {
  const logos = readObject(text, "TEAM_LOGO_URLS");
  const aliases = readObject(text, "TEAM_LOGO_ALIASES");
  const white = readSet(text, "TEAM_LOGO_FORCE_WHITE");
  if (logos.size < MIN_TEAMS) fail(`${logos.size} teams only, at least ${MIN_TEAMS} expected`);
  for (const [team, address] of logos) {
    if (!NAME.test(team)) fail(`unexpected team name "${team.slice(0, 60)}"`);
    if (!ADDRESS.test(address) || address.includes("..")) fail(`unexpected address for ${team}`);
    if (!aliases.has(team.toLowerCase())) aliases.set(team.toLowerCase(), team);
  }
  for (const [alias, team] of aliases) {
    if (!NAME.test(alias)) fail(`unexpected alias "${alias.slice(0, 60)}"`);
    if (!logos.has(team)) fail(`"${alias}" stands for a team without a logo`);
  }
  for (const team of white) if (!logos.has(team)) fail("a white logo for a team without a logo");
  // Sorted, so that a list only put in another order is no change.
  const sorted = (map) => [...map].sort(([a], [b]) => (a < b ? -1 : 1));
  return { logos: sorted(logos), aliases: sorted(aliases), white: [...white].sort() };
};

export const renderData = ({ logos, aliases, white }) => {
  const key = (k) => (/^[A-Za-z]+$/.test(k) ? k : JSON.stringify(k));
  return `// Written by scripts/update-team-logos.mjs, every week in CI: do not edit by hand.
// The addresses and the names come from the F1 Sensor integration (https://github.com/Nicxe/f1_sensor), under the MIT
// License, Copyright (c) 2025 Niklas V. The images stay on Formula 1's server: none is stored here.
export const F1_TEAM_LOGOS = {
${logos.map(([k, v]) => `  ${key(k)}:\n    ${JSON.stringify(v)},`).join("\n")}
};

// The names a team goes by in the results, the standings and the live timing, in lower case.
export const F1_TEAM_ALIASES = {
${aliases.map(([k, v]) => `  ${key(k)}: ${JSON.stringify(v)},`).join("\n")}
};

// The teams whose coloured logo is black: the white one on a dark theme.
export const F1_TEAM_WHITE_LOGOS = ${JSON.stringify(white).replaceAll(",", ", ")};
`;
};

// The teams whose address is new or not the same, to name them in the changelog.
export const changedTeams = (before, { logos }) =>
  logos.filter(([, address]) => !before.includes(JSON.stringify(address))).map(([team]) => team);

// Both addresses of each logo, the coloured one deduced from the white one as the card does.
export const addressesOf = ({ logos }) =>
  logos.flatMap(([, address]) => [...new Set([address, address.replace(/logo(white|light)/, "logo")])]);

// The version and the changelog after the change. A version still to be released, or an Unreleased section, takes the
// entry without a bump, and no release follows: it would publish what waits for the maintainer.
export const nextVersion = ({ version, changelog, released, date, entry }) => {
  const waiting = changelog.match(/^## Unreleased.*$/m)?.[0] ?? (released ? null : changelog.match(/^## \d.*$/m)?.[0]);
  if (waiting) {
    const start = changelog.indexOf(waiting) + waiting.length;
    const end = changelog.indexOf("\n## ", start);
    const section = changelog.slice(start, end < 0 ? undefined : end);
    const filled = section.includes("\n### Fixes\n")
      ? section.replace("\n### Fixes\n", () => `\n### Fixes\n${entry}\n`)
      : `${section.trimEnd()}\n\n### Fixes\n${entry}\n`;
    return { version, release: false, changelog: changelog.slice(0, start) + filled + (end < 0 ? "" : changelog.slice(end)) };
  }
  const parts = version.match(/^(\d+)\.(\d+)\.(\d+)$/) ?? fail(`unexpected version ${version}`);
  const next = `${parts[1]}.${parts[2]}.${Number(parts[3]) + 1}`;
  const section = `## ${next} - ${date}\n\n### Fixes\n${entry}\n\n`;
  const at = changelog.search(/^## /m);
  if (at < 0) fail("no version in the changelog");
  return { version: next, release: true, changelog: changelog.slice(0, at) + section + changelog.slice(at) };
};

const download = async () => {
  const answer = await fetch(SOURCE, { signal: AbortSignal.timeout(30_000) });
  if (!answer.ok) fail(`the integration's file answers ${answer.status}`);
  let text = "";
  let bytes = 0;
  const decoder = new TextDecoder();
  for await (const chunk of answer.body) {
    bytes += chunk.length;
    if (bytes > MAX_BYTES) fail("the integration's file is too large");
    text += decoder.decode(chunk, { stream: true });
  }
  return text + decoder.decode();
};

const checkImages = async (list) => {
  for (const address of addressesOf(list)) {
    const answer = await fetch(address, { signal: AbortSignal.timeout(30_000) });
    await answer.body?.cancel();
    if (!answer.ok || !answer.headers.get("content-type")?.startsWith("image/")) fail(`${address} answers ${answer.status}`);
  }
};

const output = (values) => {
  const lines = Object.entries(values).map(([k, v]) => `${k}=${v}\n`).join("");
  process.stdout.write(lines);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, lines);
};

const main = async (args) => {
  const local = args.indexOf("--source");
  const list = parseBranding(local < 0 ? await download() : readFileSync(args[local + 1], "utf8"));
  const before = existsSync(DATA) ? readFileSync(DATA, "utf8") : "";
  const data = renderData(list);
  if (data === before) return output({ changed: false });
  if (local < 0) await checkImages(list);
  if (!args.includes("--data")) {
    const at = (file) => new URL(file, ROOT);
    const pack = JSON.parse(readFileSync(at("package.json"), "utf8"));
    const lock = JSON.parse(readFileSync(at("package-lock.json"), "utf8"));
    const teams = changedTeams(before, list);
    const next = nextVersion({
      version: pack.version,
      changelog: readFileSync(at("CHANGELOG.md"), "utf8"),
      released: process.env.RELEASED === "true",
      date: new Date().toISOString().slice(0, 10),
      entry: `- **Team logos**: ${teams.length ? `new addresses for ${teams.join(", ")}` : "the list of the teams' names is up to date"}.`,
    });
    pack.version = next.version;
    lock.version = next.version;
    lock.packages[""].version = next.version;
    writeFileSync(at("package.json"), `${JSON.stringify(pack, null, 2)}\n`);
    writeFileSync(at("package-lock.json"), `${JSON.stringify(lock, null, 2)}\n`);
    writeFileSync(at("CHANGELOG.md"), next.changelog);
    output({ version: next.version, release: next.release });
  }
  writeFileSync(DATA, data);
  output({ changed: true });
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main(process.argv.slice(2));
