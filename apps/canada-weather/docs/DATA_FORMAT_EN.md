[Русский](DATA_FORMAT.md) · [English](DATA_FORMAT_EN.md)

# Weather data

[Full sample](../data/weather.json). Paths in `config.json` resolve from the application folder: `{"url":"./data/weather.json"}`. Replace the sample or set your JSON address. Cross-origin hosting requires HTTPS and CORS. Reload online and wait for data after a change. Keep secrets out of static files.

| Field | Requirement |
|---|---|
| `date` | Local date YYYY-MM-DD |
| `hour` | Local hour 0–23 |
| `cities` | All six city keys from the sample |
| `cities.*.wind` | Integer 0–300 km/h |
| `cities.*.humidity` | Integer 0–100% |
| `cities.*.hourly` | 24 consecutive entries starting at the current hour |
| `hourly[].temp` | Integer −70 to 60 °C |
| `hourly[].pop` | Integer 0–100% |
| `cities.*.week` | Seven consecutive days starting today |
| `week[].pop` | Optional integer 0–100 %, daily chance of precipitation. A missing value displays a dash for the probability and difference. |
| `week[].low`, `week[].high` | Integers in the same temperature range; low ≤ high |
| `sky` | Required on every hour and day: `clear`, `cloud`, `rain`, `snow` |

The first temperature must fall within the first day's range. Alerts derive from the first hour and wind speed. All cities use the same local clock reading. Numbers and condition codes are language-neutral: labels, including city names, come from the RU/EN dictionary. Add new labels in both languages. Bump the cache version in `sw.js` after shell changes.

Each `cities.*` object also has `ru` and `en` strings for city names in the selector. Numeric forecast records and `sky` codes are shared by both languages.
