# ha-f1-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-f1-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-f1-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-f1-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-f1-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-f1-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-f1-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-f1-card)](https://github.com/juju35/ha-f1-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-f1-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/images/icon.svg" alt="F1 Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-f1-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

An illustrated Lovelace card for **Formula 1**, on top of the [F1 Sensor](https://github.com/Nicxe/f1_sensor) integration: the next race and its circuit, the live timing with the cars on the track, the results, the standings, the weather and the stops, in one card with tabs.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-f1-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [F1](#screenshots) | `custom:f1-card` | Everything in tabs: *Live* during a session, *Overview*, *Schedule*, *Last race*, *Teams*, *Drivers*, *Progress*, *Weather*, *Pit stops*, and two optional ones, *Race control* and *Replay* |
| [F1 mini](#f1-mini) | `custom:f1-mini-card` | The header alone: the countdown, then the lap and the first two during a race, with a zoom to the full card |

| Before the race | During the race |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-info.png" alt="Overview" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-live.png" alt="Live" width="400"> |

## Features

- **Overview**: the countdown, the circuit with its sectors, corners, speed trap and the overtake and straight mode points, the time over there, the session under way, the last winner and the championship leader
- **Live**: the lap, the leaderboard (gap, interval, tyres and their age), your favourite driver, the flags, the safety car, the last word of race control and the **cars moving on the circuit**; it opens by itself during a session
- **Schedule**: every session in your time and in the circuit's, the starting grid, the season's calendar
- **Last race**: the podium and the full classification with the places gained; the sprint and the other races of the season are one tap away
- **Teams** and **Drivers**: the standings, and the points each driver would have if the race ended now, when the integration gives them
- **Progress**: the points round by round, of the drivers or the teams, or the positions lap by lap; the figures as a table too
- **Weather**: at the circuit now, at the start, and the rain risk
- **Pit stops**: each driver's sets of tyres over the distance, the stops and their times, the pace of each compound
- **Race control** (optional): messages, investigations and penalties, track limits, team radio to listen to, FIA documents
- **Replay** (optional): watch a session again, the delay behind the TV, the no spoiler mode, the F1TV access
- **No spoilers**: with the integration's mode on, nothing of a result shows until you ask for it
- **Two layouts**: icon tabs on a narrow card, named tabs and two columns from 760 px on
- **Illustrated header**: the circuit of the next race; the five start lights come on one by one over the last five days; during a session the cars move on it and its line takes the flag's colour. A chequered flag flies behind it, in the colour of the track's flag during a session. By day and by night
- **Mini card**: the header alone; its zoom button opens the full card in place
- Visual editor for both cards, light and dark themes, 22 languages, no external dependency

## Supported integrations

| Integration | What the cards show |
|---|---|
| [F1 Sensor](https://github.com/Nicxe/f1_sensor) (custom) | Everything. The live data that Formula 1 keeps for its subscribers (cars on the track, stops, team radio, projected points) need F1TV access in the integration, or its replay |

## Prerequisites

- Home Assistant 2024.8 or later
- The [F1 Sensor](https://github.com/Nicxe/f1_sensor) integration, set up. A tab shows once its entities are on and have data

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-f1-card&category=plugin)

Then click **Install** and restart Home Assistant.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-f1-card` — Type: **Dashboard**
3. Open **F1 Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers the dashboard resource for you: `/local/community/ha-f1-card/ha-f1-card.js`.

### Manual

1. Download `ha-f1-card.js` and the `ha-f1-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-f1-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → Resources** → Add resource:
   - URL: `/local/ha-f1-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

Every option is in the visual editor. The card finds the integration's entities by itself, renamed or not. In YAML:

```yaml
# Everything, as it comes
type: custom:f1-card

# Your driver, two more tabs, no image from Formula 1's site
type: custom:f1-card
favorite: LEC
tab_control: true
tab_replay: true
driver_photos: false
team_logos: false
circuit_image: false

# At a glance on a phone dashboard
type: custom:f1-mini-card
```

The full card is as wide as its section allows: on a wide dashboard, give it the full width in the *Layout* tab of the card's editor.

| Option | Type | Default | Description |
|---|---|---|---|
| `favorite` | string | the integration's | Both: your driver's three letters, highlighted everywhere |
| `first_tab` | string | `auto` | Both: the tab shown first: `live`, `info`, `schedule`, `results`, `teams`, `drivers`, `progress`, `weather`, `pits`, `control` or `replay`. During a session the live tab always comes first |
| `tab_live`, `tab_info`, `tab_schedule`, `tab_results`, `tab_teams`, `tab_drivers`, `tab_progress`, `tab_weather`, `tab_pits` | boolean | `true` | Both: show the tab; one without data is hidden anyway |
| `tab_control` | boolean | `false` | Both: the *Race control* tab |
| `tab_replay` | boolean | `false` | Both: the *Replay* tab |
| `driver_photos` | boolean | `true` | Both: the drivers' photos, loaded from Formula 1's site (`false`: a helmet in the team's colour) |
| `team_logos` | boolean | `true` | Both: the teams' logos, loaded from Formula 1's site (`false`: the team's three letters) |
| `circuit_image` | boolean | `true` | Both: Formula 1's own map for the circuits whose corners the integration does not have, such as Bahrain (`false`: the outline alone) |
| `title` | string | `Formula 1` | Both: the card's title |
| `show_title` | boolean | `true` | Both: show the title |
| `show_subtitle` | boolean | `true` | Both: the line under the title |
| `navigation_path` | string | | Both: a tap on the header opens this dashboard path |
| `illustration` | boolean | `true` | Both: the illustrated header (`false`: the classic header) |
| `illustration_theme` | string | `auto` | Both: `auto` (night with a dark theme, day with a light one), `day` or `night` |
| `animations` | boolean | `true` | Both: the cars glide from one position to the next. `false` stops everything that moves in this card, its transitions too |
| `device` | string | the first one | Both, with several entries of the integration: a device of the one to show |
| `zoom` | boolean | `true` | Mini card: the zoom button |
| `language` | string | Home Assistant's | Advanced: one of the [languages](#translations) |

## Screenshots

The drivers and the results are invented; helmets and letters stand for the photos and the logos the card loads.

| Overview | Live | Schedule |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-info.png" alt="Overview" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-live.png" alt="Live" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-schedule.png" alt="Schedule" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-info-dark.png" alt="Overview, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-live-dark.png" alt="Live, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-schedule-dark.png" alt="Schedule, dark" width="400"> |

| Last race | Teams | Drivers |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-results.png" alt="Last race" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-teams.png" alt="Teams" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-drivers.png" alt="Drivers" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-results-dark.png" alt="Last race, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-teams-dark.png" alt="Teams, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-drivers-dark.png" alt="Drivers, dark" width="400"> |

| Progress | Weather | Pit stops |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-progress.png" alt="Progress" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-weather.png" alt="Weather" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-pits.png" alt="Pit stops" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-progress-dark.png" alt="Progress, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-weather-dark.png" alt="Weather, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-pits-dark.png" alt="Pit stops, dark" width="400"> |

| Race control | Replay | No spoilers |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-control.png" alt="Race control" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-replay.png" alt="Replay" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-spoiler.png" alt="No spoilers" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-control-dark.png" alt="Race control, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-replay-dark.png" alt="Replay, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-spoiler-dark.png" alt="No spoilers, dark" width="400"> |

### On a wide card

| Overview | Live |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-wide-info.png" alt="Overview" width="480"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-wide-live.png" alt="Live" width="480"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-wide-info-dark.png" alt="Overview, dark" width="480"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-wide-live-dark.png" alt="Live, dark" width="480"> |

| Last race | Progress |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-wide-results.png" alt="Last race" width="480"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-wide-progress.png" alt="Progress" width="480"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-wide-results-dark.png" alt="Last race, dark" width="480"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-wide-progress-dark.png" alt="Progress, dark" width="480"> |

### F1 mini

| Before the race | The last five days |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-mini-before.png" alt="Before the race" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-mini-lights.png" alt="The last five days" width="320"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-mini-before-dark.png" alt="Before the race, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-mini-lights-dark.png" alt="The last five days, dark" width="320"> |

| During the race | Yellow flag | The favourite driver in the pits |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-mini-race.png" alt="During the race" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-mini-flag.png" alt="Yellow flag" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-mini-pits.png" alt="The favourite driver in the pits" width="320"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-mini-race-dark.png" alt="During the race, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-mini-flag-dark.png" alt="Yellow flag, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-mini-pits-dark.png" alt="The favourite driver in the pits, dark" width="320"> |

### Animations

**Cars on the circuit**: in the live tab each car glides from one position to the next, once a second, in its team's colour; your favourite driver's is larger. With `animations: false`, or when the system asks for reduced motion, they jump from one to the next.

| Cars on the circuit |
|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-cars.gif" alt="Cars on the circuit" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-f1-card/main/screenshots/f1-cars-dark.gif" alt="Cars on the circuit, dark" width="400"> |

## How it works

- **Entities**: found in the registry by the integration and their translation key, so that renaming one changes nothing. A tab whose entities are off or empty is hidden
- **Cars on the circuit**: the integration's own stream (`f1_sensor/track_map/subscribe`), once a second, only during a session and while the header or the live tab shows them. The header has the first six and your favourite driver
- **Lap by lap**: asked from the integration when you open it (`f1_sensor/lap_position/session`)
- **Circuits**: the outlines, corners and activation points come from F1 Sensor (MIT License, © 2025 Niklas V). *Overtake* and *Straight* mark where the overtake and straight modes of 2026 open
- **Photos and logos**: they belong to Formula 1 and its teams and are not part of this project. Your browser loads them from Formula 1's site, at the addresses the integration gives; turned off, nothing is asked from it
- **Header**: drawn by the card from the circuit's outline, nothing is loaded for it. With the no spoiler mode on, it has no cars
- **Race control**: the usual messages are translated, the others stay in English as the FIA wrote them

This project is not affiliated with Formula 1, the FIA or any team.

## Development

```bash
npm install
npm run build        # stamps the version of package.json into dist/ha-f1-card.js
npm run check        # builds and checks the bundle (run in CI)
npm test             # unit tests
npm run screenshots  # renders the cards with a mock season into screenshots/ (and the GIFs, needs ffmpeg)
```

The source is split into ES modules: the base of the card under `src/shared/`, the card itself under `src/f1-card/`. `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs them from. The screenshots are rendered by the **Screenshots** workflow on each pull request and committed to its branch by the screenshots bot.

### Releasing

1. Bump `version` in `package.json` and run `npm install` so that `package-lock.json` follows
2. Add a `## <version> - <date>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-f1-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog sections as notes, and attaches `ha-f1-card.js` and its translation files

The addresses of the team logos follow the F1 Sensor integration: the **Team logos** workflow compares them every Monday and, when they changed, publishes a patch release by itself.

## Translations

The card's texts follow the language of Home Assistant. Currently supported:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-f1-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
