import assert from "node:assert/strict";
import { test } from "node:test";
import { makeHass } from "./hass.mjs";
import { fakeNode, load } from "./load.mjs";

const json = (v) => JSON.parse(JSON.stringify(v));
const settle = async () => {
  for (let i = 0; i < 8; i++) await new Promise((r) => setTimeout(r, 0));
};

// A card in a scene of the mock season. Every selector of its shadow root is answered with a node.
const make = async (tag, scene, options) => {
  const { hass, config, now } = makeHass(scene, options);
  const env = load({ now });
  const card = new env.cards[tag]();
  card.attachShadow();
  let writes = 0;
  // No <ha-card> yet at each draw: the whole card is written, for the tests to read.
  card.shadowRoot.querySelector = (s) => (s === "ha-card" || s.startsWith("svg") ? null : fakeNode());
  Object.defineProperty(card.shadowRoot, "innerHTML", { get: () => card.written, set: (v) => {
    card.written = v;
    writes++;
  } });
  card.setConfig({ type: `custom:${tag}`, ...config });
  card.hass = hass;
  await settle();
  return { env, card, hass, writes: () => writes, html: () => card.written.replace(/<style>[\s\S]*?<\/style>/, "") };
};
const show = (c, tab, sel = {}) => {
  c.card._tab = tab;
  Object.assign(c.card._sel, sel);
  c.card._redraw();
  return c.html();
};

const f1 = load();

test("both cards are registered, with their editors and a picker entry", () => {
  for (const tag of ["f1-card", "f1-mini-card"]) {
    assert.ok(f1.customElements.get(tag), tag);
    assert.ok(f1.customElements.get(`${tag}-editor`), `${tag}-editor`);
  }
  assert.deepEqual(json(f1.window.customCards.map((c) => c.type)), ["f1-card", "f1-mini-card"]);
});

test("the entities: by translation key, whatever their ids; one entry at a time", () => {
  const e = (translation_key, device_id, platform = "f1_sensor") => ({ translation_key, device_id, platform });
  const hass = {
    devices: { a: { primary_config_entry: "1" }, b: { primary_config_entry: "2" } },
    entities: { "sensor.my_race": e("next_race", "a"), "weather.track": e("weather", "a"), "sensor.w": e("weather", "a"), "sensor.other": e("next_race", "b"), "sensor.x": e("next_race", "a", "other") },
    states: {},
  };
  assert.deepEqual(json(f1.f1Entities(hass, {})), { "sensor.next_race": "sensor.my_race", "weather.weather": "weather.track", "sensor.weather": "sensor.w" });
  assert.deepEqual(json(f1.f1Entities(hass, { device: "b" })), { "sensor.next_race": "sensor.other" });
  assert.deepEqual(json(f1.f1Entities({ states: { "sensor.f1_next_race": {}, "light.x": {} } }, {})), { "sensor.next_race": "sensor.f1_next_race" });
});

test("only safe addresses and colours reach the page", () => {
  assert.equal(f1.f1Url("https://media.formula1.com/a.png"), "https://media.formula1.com/a.png");
  for (const bad of ["http://a.b/c", "javascript:alert(1)", 'https://a.b/"onload=', null, 3]) assert.equal(f1.f1Url(bad), null);
  assert.equal(f1.f1Color("ED1131"), "#ed1131");
  assert.equal(f1.f1Color("red;}"), null);
});

test("race control: the usual messages translated, the others left in English", () => {
  const t = (key, { n } = {}) => (n === undefined || n === "" ? key : `${key}(${n})`);
  const say = (s) => f1.f1Message(s, t, (c) => c.toLowerCase());
  assert.equal(say("CAR 4 (NOR) TIME 1:20.911 DELETED - TRACK LIMITS AT TURN 4 LAP 12"), "nor · rc_deleted, rc_turn(4)");
  assert.equal(say("DOUBLE YELLOW IN TRACK SECTOR 15"), "rc_double_yellow, rc_sector(15)");
  assert.equal(say("5 SECOND TIME PENALTY FOR CAR 10 (GAS) - SPEEDING IN THE PIT LANE"), "gas · rc_seconds(5)");
  assert.equal(say("SAFETY CAR DEPLOYED"), "rc_sc");
  assert.equal(say("VIRTUAL SAFETY CAR DEPLOYED"), "rc_vsc");
  assert.equal(say("TRACK SURFACE SLIPPERY AT PIT EXIT"), "Track surface slippery at pit exit");
  assert.equal(say("RISK OF RAIN FOR F1 FREE PRACTICE 3 IS 30%"), "rc_rain(30)");
});

test("race names: in short, with the article in French", () => {
  assert.equal(f1.f1RaceName("Bahrain Grand Prix", "de"), "Bahrain GP");
  assert.equal(f1.f1RaceName("Bahrain Grand Prix", "fr"), "GP de Bahreïn");
  assert.equal(f1.f1RaceName("Abu Dhabi Grand Prix", "fr"), "GP d’Abou Dhabi");
  assert.equal(f1.f1RaceName("Moon Grand Prix", "fr"), "GP Moon");
  assert.equal(f1.f1RaceName(undefined, "en"), "");
});

test("every circuit is drawn, inside its frame", () => {
  for (const id of Object.keys(f1.F1_CIRCUITS)) {
    for (const labels of [false, true]) {
      const map = f1.f1Map(id, { labels, lang: "xx", t: (k, v) => `${k.replace("map_", "")} ${v?.n ?? ""}` });
      assert.doesNotMatch(map.svg, /NaN|undefined/, id);
      assert.ok(map.h > 60 && map.h < 380, `${id} ${map.h}`);
      for (const m of map.svg.matchAll(/<rect x="([\d.-]+)" y="([\d.-]+)" width="([\d.]+)"/g)) assert.ok(Number(m[1]) >= 0 && Number(m[1]) + Number(m[3]) <= 480 && Number(m[2]) >= 0, `${id}: a panel inside`);
    }
  }
  assert.equal(f1.f1CircuitId("nowhere"), null);
  assert.equal(f1.f1CircuitId("bahrain", "10"), "albert_park", "the feed's number first");
  assert.equal(f1.f1CircuitDetailed("bahrain"), false);
});

test("the header draws every circuit inside the banner, with the lights and with the pits' sign", () => {
  for (const id of [...Object.keys(f1.F1_CIRCUITS), null]) {
    for (const wide of [false, true]) {
      for (const o of [{}, { lit: 3 }, { pit: true }]) {
        const { svg, at, w } = f1.f1Header(id, { wide, ...o });
        assert.doesNotMatch(svg, /NaN|undefined|null/, `${id}`);
        const sign = /<rect x="([\d.-]+)" y="([\d.-]+)" width="34"/.exec(svg);
        if (sign) assert.ok(Number(sign[1]) >= 0 && Number(sign[1]) + 34 <= w && Number(sign[2]) >= 0 && Number(sign[2]) + 19 <= 86, `${id}: the sign inside`);
        if (!id) continue;
        const { pts } = f1.F1_CIRCUITS[id];
        for (let i = 0; i < pts.length; i += 2) {
          const [x, y] = at(pts[i] * 10, pts[i + 1] * 10);
          assert.ok(x >= 0 && x <= w && y >= (o.lit ? 31 : 9) && y <= 78, `${id}: ${x}, ${y}`);
        }
      }
    }
  }
});

test("every circuit stays readable in the header: its stretches do not run into each other", () => {
  // Jeddah is the tightest: its two sides run along each other.
  for (const [id, { pts }] of Object.entries(f1.F1_CIRCUITS)) {
    for (const wide of [false, true]) {
      for (const lit of [0, 3]) {
        const { at, road } = f1.f1Header(id, { wide, lit });
        const ends = Array.from({ length: pts.length / 2 }, (_, i) => at(pts[2 * i] * 10, pts[2 * i + 1] * 10));
        // A point every two pixels, and how far along the lap it is.
        const dots = [];
        let lap = 0;
        ends.forEach(([x, y], i) => {
          const [u, v] = ends[(i + 1) % ends.length];
          const l = Math.hypot(u - x, v - y);
          const n = Math.max(1, Math.ceil(l / 2));
          for (let j = 0; j < n; j++) dots.push([x + ((u - x) * j) / n, y + ((v - y) * j) / n, lap + (l * j) / n]);
          lap += l;
        });
        const merged = dots.filter(([x, y, d]) => dots.some(([u, v, e]) => {
          const along = Math.min(Math.abs(d - e), lap - Math.abs(d - e));
          return along > road * 2.2 && Math.hypot(u - x, v - y) < road;
        }));
        assert.ok(merged.length / dots.length <= 0.3, `${id}${wide ? " wide" : ""}${lit ? " lit" : ""}: ${Math.round((100 * merged.length) / dots.length)} % of the lap merged`);
      }
    }
  }
});

test("the start lights: one more a day over the last five", () => {
  const day = 864e5;
  assert.deepEqual([74, 6, 5.5, 4.5, 3.5, 2.5, 1.5, 0.1, 0, -1].map((d) => f1.f1Lights(d * day, 0)), [0, 0, 1, 2, 3, 4, 5, 5, 0, 0]);
  assert.equal(f1.f1Lights(null, 0), 0);
});

test("the header: the lights before the race, the flag's colour during it, the sign in the pits", async () => {
  const banner = (c) => /<div class="banner[\s\S]*?<div class="ground">/.exec(c.html())[0];
  const far = await make("f1-card", "before");
  assert.match(banner(far), /class="cf"/);
  assert.doesNotMatch(banner(far), /class="rig"|class="trk f-/);
  const { hass } = makeHass("before");
  const race = hass.states["sensor.f1_next_race"];
  const soon = new Date(makeHass("before").now + 3.5 * 864e5).toISOString();
  const near = await make("f1-mini-card", "before", { states: { ...hass.states, "sensor.f1_next_race": { ...race, state: soon, attributes: { ...race.attributes, race_start_utc: soon } } } });
  assert.equal(banner(near).match(/<g class="on">/g).length, 3);
  const live = await make("f1-card", "race");
  assert.match(banner(live), /class="trk f-green"/);
  assert.match(banner(live), /class="cloth f-green"/);
  assert.match(banner(far), /class="cloth"/);
  assert.match(show(live, "pits"), /class="pit"/);
});

test("before the weekend: the first tab, the countdown, the circuit and its panels", async () => {
  const c = await make("f1-card", "before");
  assert.match(c.html(), /data-tab="info"[^>]*aria-selected="true"/);
  assert.doesNotMatch(c.html(), /data-tab="(live|control|replay)"/);
  assert.match(c.html(), /74 ?<small>|74<small>| 74/);
  assert.match(c.html(), /Straight 1/);
  assert.match(c.html(), /provisional time/);
});

test("every tab, in every scene, layout and language, without a hole", async () => {
  const look = (c, what) => {
    for (const tab of c.card._items.tabs) {
      const html = show(c, tab);
      assert.doesNotMatch(html, /undefined|NaN|\[object|\{\w\}/, `${what} ${tab}`);
      assert.ok(html.length > 1500, `${what} ${tab}`);
    }
  };
  const all = { tab_control: true, tab_replay: true };
  for (const scene of ["before", "race", "qualifying"]) {
    const c = await make("f1-card", scene, { config: all });
    look(c, scene);
    c.card._wide = true;
    look(c, `${scene} wide`);
    if (scene !== "race") continue;
    const config = c.card._config;
    for (const language of Object.keys(f1.F1_I18N)) {
      c.card.setConfig({ ...config, language });
      look(c, language);
    }
  }
});

test("charter: no filled button, a light tint on hover", async () => {
  const c = await make("f1-card", "before");
  const css = c.card.written.match(/<style>([\s\S]*?)<\/style>/)[1].replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1].trim(), m[2]]);
  for (const [selector, body] of rules.filter(([s]) => !/ i$/.test(s) && /(^|,\s*)\.(btn|rb|sw|lk)\b|\.seg button/.test(s))) {
    const face = /background:\s*([^;]+)/.exec(body)?.[1];
    if (!face || face === "transparent") continue;
    const share = /color-mix\(in srgb, var\(--\w+\) (\d+)%/.exec(face)?.[1];
    assert.ok(selector.includes(":hover") && Number(share) <= 8, `${selector}: ${face}`);
  }
});

test("during a race: the live tab opens, the leaderboard, the favourite driver, no number of the points table lost", async () => {
  const c = await make("f1-card", "race");
  assert.equal(c.card._items.tab, "live");
  assert.match(c.html(), /Lap 32 \/ 58/);
  assert.match(c.html(), /class="fv"/);
  assert.equal((c.html().match(/<tr/g) || []).length, 11, "ten rows and the head");
  c.card._open.add("live");
  c.card._redraw();
  assert.equal((c.html().match(/<tr/g) || []).length, 23);
  assert.match(show(c, "drivers"), /Projected/);
});

test("qualifying: best laps instead of gaps", async () => {
  const c = await make("f1-card", "qualifying");
  assert.match(c.html(), /Qualifying · Q2/);
  assert.match(c.html(), /Best lap/);
  assert.match(c.html(), /1:19\.900/);
});

test("results: another race, the sprint, one driver", async () => {
  const c = await make("f1-card", "before");
  assert.match(show(c, "results"), /Abu Dhabi GP/);
  assert.match(show(c, "results", { race: "3" }), /<h3>Japanese GP/);
  assert.match(show(c, "results", { race: "", kind: "sprint" }), /19 laps/);
  assert.equal((show(c, "results", { driver: "OKA" }).match(/<tr/g) || []).length, 2);
});

test("lap by lap: asked once, then drawn", async () => {
  const c = await make("f1-card", "before");
  show(c, "progress", { mode: "laps" });
  await settle();
  show(c, "progress");
  assert.match(c.html(), /class="ch"/);
  assert.deepEqual(json(c.hass.ws), [{ type: "f1_sensor/lap_position/session", entity_id: "sensor.f1_lap_position_progression", session_key: "race:2026:21" }]);
});

test("no spoiler: nothing of a result before the button", async () => {
  const c = await make("f1-card", "spoiler", { config: { first_tab: "results" } });
  assert.match(c.html(), /Results hidden/);
  assert.doesNotMatch(c.html(), /Moreau|Okada/);
  assert.doesNotMatch(show(c, "info"), /Moreau/);
  c.card._reveal = true;
  assert.match(show(c, "results"), /Moreau/);
  const mini = await make("f1-mini-card", "spoiler");
  assert.doesNotMatch(mini.html(), /MOR|LIN/);
});

test("no session: the pits tab says so; no entity: what to install", async () => {
  const c = await make("f1-card", "before");
  assert.match(show(c, "pits"), /No session under way/);
  const none = await make("f1-card", "before", { states: {}, entities: {} });
  assert.match(none.html(), /install the integration/);
});

test("a tab turned off or without its entity is not there; the first one can be chosen", async () => {
  const c = await make("f1-card", "before", { config: { tab_teams: false, first_tab: "weather" } });
  assert.doesNotMatch(c.html(), /data-tab="teams"/);
  assert.equal(c.card._items.tab, "weather");
});

test("photos and logos: asked from Formula 1 only when they are on, a broken one replaced", async () => {
  const photo = "https://media.formula1.com/x.png";
  const { hass } = makeHass("before");
  const list = hass.states["sensor.f1_driver_list"];
  const states = { ...hass.states, "sensor.f1_driver_list": { ...list, attributes: { drivers: list.attributes.drivers.map((d) => ({ ...d, headshot_small: photo })) } } };
  const on = await make("f1-card", "before", { states, config: { first_tab: "drivers" } });
  assert.match(on.html(), /src="https:\/\/media\.formula1\.com\/x\.png"/);
  assert.match(on.html(), /class="li"/);
  const off = await make("f1-card", "before", { states, config: { first_tab: "drivers", driver_photos: false, team_logos: false, circuit_image: false } });
  assert.doesNotMatch(off.html(), /formula1\.com/);
});

test("text from the integration is escaped", async () => {
  const { hass } = makeHass("before");
  const race = hass.states["sensor.f1_next_race"];
  const c = await make("f1-card", "before", { states: { ...hass.states, "sensor.f1_next_race": { ...race, attributes: { ...race.attributes, circuit_name: "<img src=x>", circuit_locality: '"><b>', race_name: "<i>X</i> Grand Prix" } } } });
  for (const tab of ["info", "schedule", "weather"]) assert.doesNotMatch(show(c, tab), /<img src=x>|· "><b>|<i>X/);
});

test("a hundred updates of the same states draw nothing", async () => {
  const c = await make("f1-card", "race");
  const before = c.writes();
  for (let i = 0; i < 100; i++) c.card.hass = { ...c.hass, states: { ...c.hass.states, "light.x": { state: String(i) } } };
  assert.equal(c.writes(), before);
});

test("mini card: the header alone, the lap and the first two, the favourite in the pits", async () => {
  const race = await make("f1-mini-card", "race");
  assert.doesNotMatch(race.html(), /class="nav/);
  assert.match(race.html(), /Lap 32 \/ 58 · LIN, MOR/);
  race.card._zoomed = true;
  race.card._redraw();
  assert.match(race.html(), /class="nav/);
});

test("the replay's buttons and lists call the integration's entities", async () => {
  const c = await make("f1-card", "before", { config: { tab_replay: true } });
  c.card._pick("select.replay_year", "2025");
  c.card._call("button", "press", "button.replay_play");
  c.card._call("switch", "toggle", "switch.missing");
  assert.deepEqual(json(c.hass.calls), [["select", "select_option", { entity_id: "select.f1_replay_year", option: "2025" }], ["button", "press", { entity_id: "button.f1_replay_play" }]]);
});

test("every language has every text", () => {
  const base = (k) => k.replace(/_(one|zero|two|few|many)$/, "");
  const keys = (t) => [...new Set(Object.keys(t).map(base))].sort();
  const en = keys(f1.F1_I18N.en);
  for (const [lang, table] of Object.entries(f1.F1_I18N)) assert.deepEqual(keys(table), en, lang);
  assert.equal(Object.keys(f1.F1_I18N).length, 22);
});
