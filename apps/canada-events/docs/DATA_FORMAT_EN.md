[Русский](DATA_FORMAT.md) · [English](DATA_FORMAT_EN.md)

# Data format

Edit the local UTF-8 file `data/content.json`. All translated strings have `{ "ru": "…", "en": "…" }`. IDs are stable and unique. Do not insert HTML. `strings.json` contains interface translations.

`items`: `id`, `title`, `description`, `kind`, `city`, `offsetDays` (integer days from today), `time` (HH:mm), `durationMinutes`, `price` (CAD; 0 means free), `venue`, `address`, `art`. `cities`: IANA `timezone`. `kinds`: categories.

Stable IDs preserve locally saved items and check marks. Increment the cache version in `sw.js` after edits. Keep `type` unchanged. The application does not load remote JSON, even if a URL is placed in this file.
