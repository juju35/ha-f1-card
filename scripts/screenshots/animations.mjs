// Records the animated states into screenshots/*.gif (needs ffmpeg).
// Usage: npm install && npm run build && node scripts/screenshots/animations.mjs
// The cars are placed frame by frame along the circuit, one lap in all: the GIF loops cleanly whatever the machine's speed.
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { F1_CIRCUITS } from "../../src/f1-card/circuits-data.js";
import { iconsFor, launch, mountCard, openPage, root } from "./harness.mjs";
import { pageScript, setup } from "./mock.mjs";

const FPS = 12;
const SECONDS = 7;

// Every decoded frame (RGBA) and its timing: equal lists, same animation, and the file in place is kept.
const decoded = (file) =>
  execFileSync("ffmpeg", ["-loglevel", "error", "-i", file, "-pix_fmt", "rgba", "-f", "framemd5", "-"], { encoding: "utf8" })
    .split("\n")
    .filter((line) => line && !line.startsWith("#"))
    .join("\n");
const encode = (dir, out) => {
  const gif = join(dir, "out.gif");
  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error", "-framerate", String(FPS), "-i", join(dir, "f%03d.png"),
    "-vf", "scale=520:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=none",
    "-fflags", "+bitexact", "-flags", "+bitexact", "-loop", "0", gif,
  ]);
  const target = `${root}${out}`;
  const same = existsSync(target) && decoded(target) === decoded(gif);
  if (!same) copyFileSync(gif, target);
  console.log(`${out}${same ? " (unchanged)" : ""}`);
};

// The point at a share of the lap, by distance: the cars keep their speed.
const { pts } = F1_CIRCUITS.albert_park;
const points = Array.from({ length: pts.length / 2 }, (_, i) => [pts[2 * i] * 10, pts[2 * i + 1] * 10]);
const ends = points.map((p, i) => [p, points[(i + 1) % points.length]]);
const lengths = ends.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]));
const lap = lengths.reduce((a, b) => a + b, 0);
const along = (share) => {
  let d = (((share % 1) + 1) % 1) * lap;
  let i = 0;
  while (i < lengths.length - 1 && d > lengths[i]) d -= lengths[i++];
  const [a, b] = ends[i];
  const f = lengths[i] ? d / lengths[i] : 0;
  return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f };
};

const browser = await launch();
const record = async (theme) => {
  const dark = theme === "dark";
  const { hass, config } = setup({ scene: "race", config: { animations: false, driver_photos: false, team_logos: false } });
  const page = await openPage(browser, { theme, width: 520, icons: iconsFor([]), label: `f1-cars-${theme}`, ws: pageScript() });
  await mountCard(page, { tag: "f1-card", hass, config, dark });
  await page.locator(".cars circle").first().waitFor({ state: "attached" });
  const cars = hass.__map.snapshot.drivers;
  const dir = mkdtempSync(join(tmpdir(), "f1-frames-"));
  const frames = FPS * SECONDS;
  for (let i = 0; i < frames; i++) {
    const drivers = cars.map((car, k) => ({ ...car, ...along(i / frames - k * 0.055) }));
    await page.evaluate((next) => {
      const card = document.querySelector("f1-card");
      card._onMap(card._mapSub, { snapshot: { ...card._mapSnapshot, drivers: next } });
    }, drivers);
    await page.locator(".mp").screenshot({ path: join(dir, `f${String(i).padStart(3, "0")}.png`) });
  }
  encode(dir, `screenshots/f1-cars${dark ? "-dark" : ""}.gif`);
  rmSync(dir, { recursive: true });
  await page.close();
};
await Promise.all(["light", "dark"].map(record));
await browser.close();
