// Written by scripts/update-team-logos.mjs, every week in CI: do not edit by hand.
// The addresses and the names come from the F1 Sensor integration (https://github.com/Nicxe/f1_sensor), under the MIT
// License, Copyright (c) 2025 Niklas V. The images stay on Formula 1's server: none is stored here.
export const F1_TEAM_LOGOS = {
  Alpine:
    "https://media.formula1.com/image/upload/c_lfill,w_48/q_auto/v1740000000/common/f1/2025/alpine/2025alpinelogowhite.webp",
  "Aston Martin":
    "https://media.formula1.com/image/upload/c_lfill,w_48/q_auto/v1740000000/common/f1/2025/astonmartin/2025astonmartinlogowhite.webp",
  Audi:
    "https://media.formula1.com/image/upload/c_lfill,w_48/q_auto/v1740000000/common/f1/2026/audi/2026audilogowhite.webp",
  Cadillac:
    "https://media.formula1.com/image/upload/c_lfill,w_48/q_auto/v1740000000/common/f1/2026/cadillac/2026cadillaclogowhite.webp",
  Ferrari:
    "https://media.formula1.com/image/upload/c_lfill,w_48/q_auto/v1740000000/common/f1/2025/ferrari/2025ferrarilogolight.webp",
  Haas:
    "https://media.formula1.com/image/upload/c_lfill,w_48/q_auto/v1740000000/common/f1/2025/haas/2025haaslogowhite.webp",
  "Kick Sauber":
    "https://media.formula1.com/image/upload/c_fit,h_64/q_auto/v1740000000/common/f1/2025/kicksauber/2025kicksauberlogowhite.webp",
  McLaren:
    "https://media.formula1.com/image/upload/c_lfill,w_48/q_auto/v1740000000/common/f1/2025/mclaren/2025mclarenlogowhite.webp",
  Mercedes:
    "https://media.formula1.com/image/upload/c_lfill,w_48/q_auto/v1740000000/common/f1/2025/mercedes/2025mercedeslogowhite.webp",
  "Racing Bulls":
    "https://media.formula1.com/image/upload/c_lfill,w_48/q_auto/v1740000000/common/f1/2025/racingbulls/2025racingbullslogowhite.webp",
  "Red Bull Racing":
    "https://media.formula1.com/image/upload/c_lfill,w_48/q_auto/v1740000000/common/f1/2025/redbullracing/2025redbullracinglogowhite.webp",
  Williams:
    "https://media.formula1.com/image/upload/c_lfill,w_48/q_auto/v1740000000/common/f1/2025/williams/2025williamslogowhite.webp",
};

// The names a team goes by in the results, the standings and the live timing, in lower case.
export const F1_TEAM_ALIASES = {
  "alfa romeo": "Kick Sauber",
  "alfa romeo f1 team": "Kick Sauber",
  alphatauri: "Racing Bulls",
  alpine: "Alpine",
  "alpine f1 team": "Alpine",
  "aston martin": "Aston Martin",
  "aston martin aramco": "Aston Martin",
  "aston martin aramco f1 team": "Aston Martin",
  astonmartin: "Aston Martin",
  audi: "Audi",
  "bwt alpine f1 team": "Alpine",
  cadillac: "Cadillac",
  "cadillac f1": "Cadillac",
  "cadillac f1 team": "Cadillac",
  "cadillac ferrari": "Cadillac",
  "cadillac formula 1 team": "Cadillac",
  ferrari: "Ferrari",
  "force india": "Aston Martin",
  "general motors cadillac": "Cadillac",
  haas: "Haas",
  "haas f1 team": "Haas",
  "kick sauber": "Kick Sauber",
  mclaren: "McLaren",
  "mclaren f1 team": "McLaren",
  mercedes: "Mercedes",
  "mercedes amg": "Mercedes",
  "mercedes amg petronas": "Mercedes",
  "mercedes amg petronas f1 team": "Mercedes",
  "mercedes-amg": "Mercedes",
  "mercedes-amg petronas": "Mercedes",
  "mercedes-amg petronas f1 team": "Mercedes",
  "oracle red bull racing": "Red Bull Racing",
  "racing bulls": "Racing Bulls",
  "racing point": "Aston Martin",
  rb: "Racing Bulls",
  "rb f1 team": "Racing Bulls",
  "red bull": "Red Bull Racing",
  "red bull racing": "Red Bull Racing",
  "red bull racing honda": "Red Bull Racing",
  "red bull racing honda rbpt": "Red Bull Racing",
  renault: "Alpine",
  "renault f1 team": "Alpine",
  sauber: "Kick Sauber",
  "scuderia alphatauri": "Racing Bulls",
  "scuderia ferrari": "Ferrari",
  "scuderia ferrari hp": "Ferrari",
  stake: "Kick Sauber",
  "stake f1 team": "Kick Sauber",
  "stake f1 team kick sauber": "Kick Sauber",
  "toro rosso": "Racing Bulls",
  "visa cash app rb": "Racing Bulls",
  "visa cash app rb f1 team": "Racing Bulls",
  williams: "Williams",
  "williams racing": "Williams",
};

// The teams whose coloured logo is black: the white one on a dark theme.
export const F1_TEAM_WHITE_LOGOS = ["Aston Martin", "Audi", "Cadillac", "Mercedes"];
