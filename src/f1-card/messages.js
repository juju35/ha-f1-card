// ── Race control's messages and race names ───────────────────────────────────

// « GP de Bahreïn »: French needs the article, which no Intl format gives.
const F1_GP_FR = {
  "abu dhabi": "d’Abou Dhabi", australian: "d’Australie", austrian: "d’Autriche", azerbaijan: "d’Azerbaïdjan", bahrain: "de Bahreïn",
  barcelona: "de Barcelone", "barcelona-catalunya": "de Barcelone-Catalogne", belgian: "de Belgique", brazilian: "du Brésil", british: "de Grande-Bretagne",
  canadian: "du Canada", chinese: "de Chine", dutch: "des Pays-Bas", "emilia romagna": "d’Émilie-Romagne", french: "de France",
  german: "d’Allemagne", hungarian: "de Hongrie", italian: "d’Italie", japanese: "du Japon", "las vegas": "de Las Vegas", malaysian: "de Malaisie",
  "mexico city": "de Mexico", miami: "de Miami", monaco: "de Monaco", portuguese: "du Portugal", qatar: "du Qatar", "saudi arabian": "d’Arabie saoudite",
  singapore: "de Singapour", spanish: "d’Espagne", "são paulo": "de São Paulo", "sao paulo": "de São Paulo", turkish: "de Turquie", "united states": "des États-Unis",
};
// « Bahrain Grand Prix » in short: « Bahrain GP », « GP de Bahreïn ».
export const f1RaceName = (name, lang) => {
  const short = String(name ?? "").replace(/\s*Grand Prix\s*$/i, "").trim();
  if (!short || short === String(name ?? "").trim()) return short;
  if (lang === "fr") return `GP ${F1_GP_FR[short.toLowerCase()] || short}`;
  return `${short} GP`;
};

const f1Cars = (text, who) => {
  const codes = [...text.matchAll(/\(([A-Z]{3})\)/g)].map((m) => m[1]);
  return (codes.length ? codes.map(who) : [...text.matchAll(/\bCARS? (\d+)/g)].map((m) => m[1])).join(", ");
};
// The usual messages, in the card's language; the first that matches wins. `c`: the message is about a car.
const F1_MESSAGES = [
  [/VIRTUAL SAFETY CAR ENDING|VSC ENDING/, "rc_vsc_end"],
  [/VIRTUAL SAFETY CAR|VSC DEPLOYED/, "rc_vsc"],
  [/SAFETY CAR IN THIS LAP/, "rc_sc_in"],
  [/SAFETY CAR DEPLOYED/, "rc_sc"],
  [/CHEQUERED FLAG/, "rc_chequered"],
  [/BLACK AND WHITE FLAG/, "rc_black_white", "c"],
  [/(?:TIME|LAP)\b.*\bDELETED.*TRACK LIMITS/, "rc_deleted", "c"],
  [/NO FURTHER (?:ACTION|INVESTIGATION)/, "rc_no_action", "c"],
  [/(\d+) SECOND (?:TIME )?PENALTY/, "rc_seconds", "c"],
  [/DRIVE[ -]THROUGH PENALTY/, "rc_drive_through", "c"],
  [/WILL BE INVESTIGATED AFTER/, "rc_after", "c"],
  [/UNDER INVESTIGATION/, "rc_under", "c"],
  [/\bNOTED\b/, "rc_noted", "c"],
  [/BLUE FLAG/, "rc_blue", "c"],
  [/DOUBLE YELLOW/, "rc_double_yellow"],
  [/YELLOW/, "rc_yellow"],
  [/RED FLAG/, "rc_red"],
  [/GREEN LIGHT - PIT EXIT OPEN|PIT EXIT OPEN/, "rc_pit_open"],
  [/PIT EXIT CLOSED/, "rc_pit_closed"],
  [/GREEN FLAG|TRACK CLEAR|^CLEAR IN/, "rc_clear"],
  [/OVERTAKE ENABLED/, "rc_overtake_on"],
  [/OVERTAKE DISABLED/, "rc_overtake_off"],
  [/RISK OF RAIN.*?(\d+) ?%/, "rc_rain"],
];
// A message of race control for the reader: translated when it is a usual one, else as the FIA wrote it, in lower case.
export const f1Message = (text, t, who) => {
  const s = String(text ?? "").trim();
  const up = s.toUpperCase();
  for (const [re, key, car] of F1_MESSAGES) {
    const m = re.exec(up);
    if (!m) continue;
    const cars = f1Cars(up, who);
    if (car && !cars) break;
    const sector = /SECTOR (\d+)/.exec(up);
    const turn = /TURN (\d+)/.exec(up);
    const where = sector ? t("rc_sector", { n: sector[1] }) : turn ? t("rc_turn", { n: turn[1] }) : "";
    const said = t(key, { n: m[1] ?? "" });
    return [car ? `${cars} · ${said}` : said, where].filter(Boolean).join(", ");
  }
  return f1Plain(s);
};
// « CAUSING A COLLISION »: « Causing a collision »; the drivers' codes and the car numbers keep their capitals.
export const f1Plain = (s) => {
  const text = String(s ?? "").trim();
  if (text !== text.toUpperCase()) return text;
  const low = text.toLowerCase().replace(/\(([a-z]{3})\)/g, (_, c) => `(${c.toUpperCase()})`).replace(/\b(fia|drs|vsc|q[123])\b/g, (c) => c.toUpperCase());
  return low.charAt(0).toUpperCase() + low.slice(1);
};
