[Русский](DATA_FORMAT.md) · [English](DATA_FORMAT_EN.md)

# Data format

Edit the local UTF-8 file `data/content.json`. All translated strings have `{ "ru": "…", "en": "…" }`. IDs are stable and unique. Do not insert HTML. `strings.json` contains interface translations.

`items`: `id`, `stage` (day/week/month/quarter), `title`, `description`, `url`. Insurance titles substitute `{insurance}`. `provinces`: `id`, `name`, `insurance`, `healthURL`, `driveURL`; these destinations replace the health and drive step URLs. Only official government HTTPS domains are allowed.

Stable IDs preserve locally saved items and check marks. Increment the cache version in `sw.js` after edits. Keep `type` unchanged. The application does not load remote JSON, even if a URL is placed in this file.
