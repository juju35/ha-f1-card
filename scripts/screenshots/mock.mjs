// The mock season of the screenshots and the tests: invented drivers in the teams of 2026, before the first race of a
// season and during it. The clock is fixed, so that a capture only changes when the card does.
export const SCENE_NAMES = ["before", "race", "qualifying", "spoiler"];

const TEAMS = [
  ["mclaren", "McLaren", "#F47600"], ["ferrari", "Ferrari", "#ED1131"], ["mercedes", "Mercedes", "#00D7B6"], ["red_bull", "Red Bull", "#4781D7"],
  ["williams", "Williams", "#1868DB"], ["rb", "RB F1 Team", "#6C98FF"], ["aston_martin", "Aston Martin", "#229971"], ["haas", "Haas F1 Team", "#9C9FA2"],
  ["audi", "Audi", "#F50537"], ["alpine", "Alpine F1 Team", "#00A1E8"], ["cadillac", "Cadillac", "#909090"],
];
// Code, name, car, team; in the order of the championship.
const DRIVERS = [
  ["MOR", "Alex Moreau", 7, 0], ["LIN", "Sam Lindqvist", 21, 1], ["OKA", "Ken Okada", 3, 2], ["VAR", "Leo Varga", 52, 0], ["COS", "Rafa Costa", 9, 3],
  ["BAK", "Tom Bakker", 28, 1], ["HAR", "Jack Harlow", 40, 2], ["DUB", "Hugo Dubois", 13, 4], ["ROS", "Nico Rossi", 25, 5], ["KLE", "Max Klein", 60, 3],
  ["PET", "Ivo Petrov", 72, 6], ["SIL", "Teo Silva", 19, 7], ["WAL", "Ben Walsh", 34, 4], ["NIE", "Emil Nielsen", 48, 5], ["ORT", "Pau Ortega", 66, 8],
  ["GRA", "Finn Gray", 75, 9], ["SAN", "Dani Santos", 38, 6], ["BEL", "Luc Bellamy", 90, 7], ["FOR", "Kai Forster", 57, 8], ["TAN", "Ryo Tanaka", 83, 9], ["COL", "Joe Collins", 92, 10], ["ZAN", "Gio Zanetti", 46, 10],
].map(([code, name, number, team]) => ({ code, name, number: String(number), team: TEAMS[team], given: name.split(" ")[0], family: name.split(" ")[1] }));

const POINTS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
const RACES = ["Australian", "Chinese", "Japanese", "Miami", "Canadian", "Monaco", "Spanish", "Austrian", "British", "Belgian", "Hungarian", "Dutch", "Italian", "Azerbaijan", "Singapore", "United States", "Mexico City", "Brazilian", "Las Vegas", "Qatar", "Abu Dhabi"];
// The finishing order of a round: the championship's, shuffled a little and always the same way.
const orderOf = (round) => DRIVERS.map((d, i) => [d, i * 1.5 + 6 * Math.abs(Math.sin((i + 1) * 1.7 + round * 2.3))]).sort((a, b) => a[1] - b[1]).map(([d]) => d);
const gapOf = (i, round) => (i ? `+${(i * (2.1 + (round % 3)) + (i * i) / 7).toFixed(3)}` : "1:27:36.635");
const resultOf = (round, laps = 58) =>
  orderOf(round).map((d, i) => {
    const out = i > 19;
    return {
      number: d.number, grid: String(Math.max(1, i + 1 + Math.round(3 * Math.sin(i * 2 + round)))), position: String(i + 1), laps: String(out ? 31 : laps), time: out ? null : gapOf(i, round), points: String(POINTS[i] ?? 0),
      status: out ? "Retired" : i > 15 ? "Lapped" : "Finished", driver: { code: d.code, givenName: d.given, familyName: d.family }, constructor: { constructorId: d.team[0], name: d.team[1] },
    };
  });
const SEASON = RACES.map((r, i) => ({ round: String(i + 1), race_name: `${r} Grand Prix`, results: resultOf(i + 1) }));

const progression = (keyOf, nameOf) => {
  const keys = [...new Set(DRIVERS.map(keyOf))];
  return keys.map((key) => {
    let sum = 0;
    const cumulative = SEASON.map((race) => (sum += race.results.reduce((s, r) => s + (keyOf(DRIVERS.find((d) => d.code === r.driver.code)) === key ? Number(r.points) : 0), 0)));
    const wins = SEASON.filter((race) => keyOf(DRIVERS.find((d) => d.code === race.results[0].driver.code)) === key).length;
    return { key, name: nameOf(DRIVERS.find((d) => keyOf(d) === key)), cumulative, wins, points: sum };
  }).sort((a, b) => b.points - a.points);
};
const byDriver = progression((d) => d.code, (d) => d.name);
const byTeam = progression((d) => d.team[0], (d) => d.team[1]);

const NOW = Date.UTC(2026, 11, 29, 17, 20);
const START = Date.UTC(2027, 2, 14, 4, 0);
const iso = (t) => new Date(t).toISOString();
const H = 36e5;

export const pageScript = () => `(() => {
  const R = Date;
  const clock = { now: ${NOW} };
  window.__clock = clock;
  window.Date = class extends R {
    constructor(...a) { super(...(a.length ? a : [clock.now])); }
    static now() { return clock.now; }
  };
  window.__ws = async function (msg) {
    if (msg.type === "f1_sensor/lap_position/session") return { status: "available", session: this.__ws.laps };
    return null;
  };
})();`;

const TYRES = ["MEDIUM", "HARD", "SOFT"];
export const setup = (s) => {
  const states = {};
  const entities = {};
  const put = (key, state, attributes = {}) => {
    const [domain, name] = key.split(".");
    const id = `${domain}.f1_${name}`;
    states[id] = { entity_id: id, state: String(state), attributes, last_changed: iso(NOW), last_updated: iso(NOW) };
    entities[id] = { entity_id: id, platform: "f1_sensor", translation_key: name, device_id: "f1" };
  };
  const live = s.scene === "race" || s.scene === "qualifying";
  const race = s.scene === "race";
  const now = race ? START + 0.98 * H : s.scene === "qualifying" ? START - 22.6 * H : s.scene === "spoiler" ? START + 5 * H : s.days ? START - s.days * 24 * H : NOW;
  const sessions = { first_practice: START - 50.5 * H, second_practice: START - 47 * H, third_practice: START - 26.5 * H, qualifying: START - 23 * H, race: START };
  put("sensor.next_race", iso(START), {
    season: "2027", round: "1", race_name: "Australian Grand Prix", circuit_id: "albert_park", circuit_name: "Albert Park Grand Prix Circuit", circuit_locality: "Melbourne", circuit_country: "Australia",
    country_code: "AU", circuit_timezone: "Australia/Melbourne", scheduled_laps: 58, race_start_estimated: s.scene === "before", ...Object.fromEntries(Object.entries(sessions).map(([k, t]) => [`${k}_start_utc`, iso(t)])),
  });
  put("sensor.current_season", 21, { season: "2027", races: RACES.map((r, i) => ({ season: "2027", round: String(i + 1), raceName: `${r} Grand Prix`, date: iso(START + i * 13 * 24 * H).slice(0, 10), time: "14:00:00Z" })) });
  put("sensor.driver_list", 22, { drivers: DRIVERS.map((d) => ({ racing_number: d.number, tla: d.code, name: d.name, first_name: d.given, last_name: d.family, team: d.team[1], team_color: d.team[2] })) });
  put("sensor.driver_standings", 22, { season: "2026", round: "21", driver_standings: byDriver.map((x, i) => {
    const d = DRIVERS.find((y) => y.code === x.key);
    return { position: String(i + 1), points: String(x.points), wins: String(x.wins), Driver: { code: d.code, givenName: d.given, familyName: d.family, permanentNumber: d.number }, Constructors: [{ constructorId: d.team[0], name: d.team[1] }] };
  }) });
  put("sensor.constructor_standings", 11, { season: "2026", round: "21", constructor_standings: byTeam.map((x, i) => ({ position: String(i + 1), points: String(x.points), wins: String(x.wins), Constructor: { constructorId: x.key, name: x.name } })) });
  const last = SEASON.at(-1);
  put("sensor.last_race_results", last.results[0].driver.familyName, { round: last.round, race_name: last.race_name, results: last.results });
  put("sensor.season_results", 21, { races: SEASON });
  put("sensor.sprint_results", 1, { races: [{ round: "21", race_name: last.race_name, results: resultOf(33, 19).map((r, i) => ({ ...r, points: String(Math.max(0, 8 - i)) })) }] });
  const rounds = SEASON.map((r) => ({ round: r.round, race_name: r.race_name }));
  const series = (list) => ({ season: "2026", rounds, series: { labels: rounds.map((r) => `R${r.round}`), series: list.map(({ key, name, cumulative }) => ({ key, name, cumulative })) } });
  put("sensor.driver_points_progression", 21, series(byDriver));
  put("sensor.constructor_points_progression", 21, series(byTeam));
  put("sensor.lap_position_progression", 1, { sessions: [{ key: "race:2026:21", type: "race", status: "available", round: "21", race_name: last.race_name }] });
  put("sensor.weather", 21, {
    current_temperature: 21.4, current_humidity: 58, current_wind_speed: 4.1, current_wind_gusts: 7.2, current_wind_from_direction_degrees: 225, current_precipitation: 0, current_weather_code: 2,
    ...(s.scene === "before" ? {} : { race_temperature: 24, race_humidity: 52, race_wind_speed: 3.4, race_precipitation: 0.2, race_precipitation_probability: 15, race_weather_code: 1 }),
  });
  put("sensor.track_time", "14:00", {});
  put("binary_sensor.live_timing_online", live ? "on" : "off");
  put("switch.no_spoiler_mode", s.scene === "spoiler" ? "on" : "off");
  put("switch.delay_calibration", "off");
  put("number.live_delay", 32, { min: 0, max: 300, step: 1 });
  put("sensor.replay_status", "idle", {});
  put("select.replay_year", "2026", { options: ["2025", "2026"] });
  put("select.replay_session", "Abu Dhabi Grand Prix - Race", { options: ["Abu Dhabi Grand Prix - Race", "Qatar Grand Prix - Race"] });
  put("select.replay_start_reference", "Formation start", { options: ["Session live", "Formation start"] });
  for (const b of ["load", "play", "pause", "back_30", "forward_30", "stop", "refresh"]) put(`button.replay_${b}`, "unknown");
  put("sensor.f1tv_token_status", "valid");
  put("sensor.f1tv_token_expires_at", iso(NOW + 72 * H));
  put("sensor.session_status", live ? "live" : s.scene === "spoiler" ? "finalised" : "unavailable");
  put("sensor.current_session", race ? "Race" : live ? "Qualifying" : "unknown", live ? { meeting_name: "Australian Grand Prix" } : {});
  const offline = (key) => put(key, "unavailable");
  const laps = Array.from({ length: 58 }, (_, i) => i + 1);
  let map;
  if (live) {
    const order = orderOf(4);
    const compound = (i, k) => TYRES[(i + k) % 3];
    put("sensor.driver_positions", 22, {
      total_laps: race ? 58 : null, current_qualifying_part: race ? null : 2, fastest_lap: race ? { racing_number: order[2].number, tla: order[2].code, time: "1:19.842", lap: 11 } : null,
      drivers: order.map((d, i) => ({
        racing_number: d.number, tla: d.code, name: d.name, team: d.team[1], team_color: d.team[2], grid_position: String(((i + 2) % 22) + 1), current_position: String(i + 1), best_lap_time: `1:${(19.9 + i * 0.13).toFixed(3)}`,
        best_lap_time_secs: 79.9 + i * 0.13, laps: { 31: `1:${(20.6 + i * 0.1).toFixed(3)}` }, gap_to_leader: i ? `+${(i * 2.3 + 0.4).toFixed(1)}` : "", interval_to_position_ahead: i ? `+${(2.3 - (i % 4) * 0.4).toFixed(1)}` : "",
        in_pit: race && i === (s.pit ? 0 : 5), retired: race && i === 21, status: "on_track",
      })),
    });
    put("sensor.current_tyres", 22, { lap_current: 32, lap_total: race ? 58 : null, drivers: order.map((d, i) => {
      const cut = race ? 11 + ((i * 5) % 9) : 6;
      const stints = [{ compound: compound(i, 0), stint_laps: cut }, { compound: compound(i, 1), stint_laps: (race ? 31 : 12) - cut }];
      return { racing_number: d.number, tla: d.code, position: String(i + 1), compound: stints[1].compound, stint_laps: stints[1].stint_laps, stints };
    }) });
    put("sensor.pitstops", 22, { cars: Object.fromEntries(order.map((d, i) => [d.number, { tla: d.code, count: 1, stops: race ? [{ lap: 14, pit_stop_time: 2.2 + (i % 5) * 0.2, pit_lane_time: 22.4 + (i % 6) * 0.3 }] : [] }])) });
    put("sensor.tyre_statistics", "SOFT", { deltas: { SOFT: "+0.000", MEDIUM: "+0.412", HARD: "+0.897" }, compounds: Object.fromEntries(["SOFT", "MEDIUM", "HARD"].map((k, i) => [k, { best_times: [{ time: `1:${(19.842 + i * 0.44).toFixed(3)}`, tla: order[i].code }], total_laps: 120 + 90 * i, sets_used: 8 + 3 * i }])) });
    put("sensor.race_lap_count", race ? 32 : "unknown", { total_laps: race ? 58 : null });
    put("sensor.track_status", s.flag ?? "CLEAR");
    put("sensor.straight_mode", "normal_grip");
    put("binary_sensor.safety_car", "off");
    put("binary_sensor.on_track_incident", "off");
    put("binary_sensor.overtake_mode", "on");
    put("sensor.track_weather", 23, { air_temperature: 23, track_temperature: 37, humidity: 51, pressure: 1016, rainfall: 0, wind_speed: 3.8, wind_from_direction_degrees: 225 });
    put("sensor.session_rain_risk", 10);
    put("sensor.race_time_to_three_hour_limit", "2:02:10", { value_seconds: 7330 });
    put("sensor.session_time_remaining", race ? "1:01:12" : "0:08:41", { value_seconds: race ? 3672 : 521 });
    put("sensor.session_time_elapsed", "0:58:48", { value_seconds: 3528 });
    const t = (min) => iso(now - min * 6e4);
    const c = (i) => `CAR ${order[i].number} (${order[i].code})`;
    put("sensor.race_control", "x", { message: `${c(4)} TIME 1:20.911 DELETED - TRACK LIMITS AT TURN 4 LAP 31`, utc: t(1), event_id: "e1", flag: null, history: [
      { event_id: "e2", utc: t(6), message: "CLEAR IN TRACK SECTOR 6", flag: "CLEAR" }, { event_id: "e3", utc: t(8), message: "YELLOW IN TRACK SECTOR 6", flag: "YELLOW" }, { event_id: "e4", utc: t(26), message: "OVERTAKE ENABLED" },
    ] });
    put("sensor.investigations", 2, {
      penalties: [{ driver: order[7].code, penalty: "5 SECOND TIME PENALTY", reason: "SPEEDING IN THE PIT LANE", lap: 13 }], under_investigation: [{ drivers: [order[8].code, order[9].code], reason: "CAUSING A COLLISION", location: "TURN 1", lap: 24, after_race: true }],
      noted: [], no_further_action: [{ drivers: [order[1].code], reason: "LEAVING THE TRACK AND GAINING AN ADVANTAGE", lap: 19 }],
    });
    put("sensor.track_limits", 7, { by_driver: Object.fromEntries([[4, 3, true], [2, 2, false], [11, 2, false]].map(([i, deletions, warning]) => [order[i].code, { deletions, warning, penalty: null, violations: [{ turn: 4 }, { turn: i === 11 ? 9 : 4 }] }])) });
    put("sensor.team_radio", t(3), { utc: t(3), driver_tla: order[0].code, team_name: order[0].team[1], clip_url: "https://radio.example/1.mp3", history: [{ utc: t(9), driver_tla: order[3].code, team_name: order[3].team[1], clip_url: "https://radio.example/2.mp3" }] });
    put("sensor.championship_prediction_drivers", order[0].code, race ? { prediction_status: "ready", drivers: Object.fromEntries(byDriver.map((x, i) => [DRIVERS.find((d) => d.code === x.key).number, { CurrentPosition: i + 1, PredictedPosition: i === 2 ? 2 : i === 1 ? 3 : i + 1, PredictedPoints: x.points + Math.max(0, 25 - i * 3) }])) } : { prediction_status: "not_applicable" });
    // The cars, spread along the circuit (its coordinates are the feed's, in decimetres).
    const at = [[-7183, 7090], [-5830, 9667], [-2264, 11808], [480, 10550], [2855, 854], [-3646, 1195], [-1035, -1183], [1850, -4254]];
    map = { snapshot: { stale: false, session: { circuit_key: "10" }, drivers: at.map(([x, y], i) => ({ racing_number: order[i].number, x, y, status: "OnTrack", stale: false })) } };
  } else for (const k of ["driver_positions", "current_tyres", "pitstops", "race_control", "investigations", "track_weather", "race_lap_count"]) offline(`sensor.${k}`);
  put("sensor.starting_grid", live ? "confirmed" : "waiting_for_qualifying", { grid_context: "race", grid: race ? orderOf(4).slice(0, 22).map((d, i) => ({ grid_position: i + 1, tla: d.code, team_name: d.team[1], qualifying_time: `1:${(18.4 + i * 0.09).toFixed(3)}` })) : [] });
  put("sensor.fia_documents", 27, { documents: [{ document_number: 27, name: "Doc 27 - Final Starting Grid", url: "https://www.fia.com/doc27.pdf", published: iso(NOW) }] });
  const lapDrivers = resultOf(21).map((r, i) => ({ code: r.driver.code, constructor_name: r.constructor.name, finish_position: i + 1, positions: laps.map((l) => Math.max(1, Math.min(22, Math.round(i + 1 + (1 - l / 58) * 4 * Math.sin(i * 2 + l / 9))))) }));
  return {
    hass: {
      language: "en", locale: { language: "en", time_format: "24", time_zone: "server" }, config: { time_zone: "Europe/Paris", unit_system: { temperature: "°C", wind_speed: "km/h" } }, entities, devices: { f1: { primary_config_entry: "entry" } }, states,
      __ws: { laps: { drivers: lapDrivers }, now }, ...(map ? { __map: map } : {}),
    },
    config: { favorite: "LIN", ...s.config },
    open: s.open,
  };
};
