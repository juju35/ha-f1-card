# Changelog

## 1.1.2 - 2027-01-01

### Fixes
- **`animations: false`** stops everything that moves in the card: its transitions too, and what still moved outside the illustrated header. Its states and its buttons stay.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.1.1 - 2026-12-29

### Fixes
- **Every circuit readable in the header**, on a phone too: each one fills its place by its own shape, with a thinner road, or turned a little, where its stretches ran into each other (Baku, Budapest, Jeddah, Monaco, Suzuka, Shanghai, Zandvoort…).

## 1.1.0 - 2026-12-29

### Features
- **New header**, simpler: the circuit of the next race instead of the starting grid, no longer the drawing of the dashboard header.
- **Start lights**: they come on one by one over the last five days before the race.
- **During a session**, the header's circuit takes the colour of the flag and the first six cars and your favourite driver's move on it, on the mini card too; a sign marks the pits.
- **A flag flying behind the circuit**: chequered, then in the colour of the track's flag during a session.

### Performance
- The header is drawn by the card: nothing is loaded from jsDelivr any more.

## 1.0.0 - 2026-12-29

### Features
- **F1 Card** (`custom:f1-card`): Formula 1 in tabs, from the [F1 Sensor](https://github.com/Nicxe/f1_sensor) integration: the next race and its circuit, the schedule, the last race, the standings, the points round by round, the weather, the stops and the tyres.
- **Live tab** during a session: the laps, the leaderboard, your favourite driver, the flags and the **cars moving on the circuit**.
- **Race control** and **Replay** tabs, off by default: messages, penalties, track limits, team radio, FIA documents; a session watched again, the delay behind the TV, no spoilers.
- **Circuits drawn** with their sectors, corners, speed trap and the overtake and straight mode points of 2026.
- **No spoiler mode** respected: nothing of a result shows until you ask for it.
- **Two layouts**: icon tabs on a narrow card, named tabs and two columns on a wide one.
- **Illustrated header**: the starting grid, two cars racing, a pit stop, by day and by night.
- **F1 Mini Card** (`custom:f1-mini-card`): the countdown or the race at a glance, with a zoom to the full card.
- Visual editor for both cards, light and dark themes, 22 languages.
