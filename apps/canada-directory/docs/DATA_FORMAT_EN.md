[Русский](DATA_FORMAT.md) · [English](DATA_FORMAT_EN.md)

# Data format

Edit the local UTF-8 file `data/content.json`. All translated strings have `{ "ru": "…", "en": "…" }`. IDs are stable and unique. Do not insert HTML. `strings.json` contains interface translations.

`items`: `id`, `title`, `description`, `kind`, `city`, `languages` (RU/UK/EN), `phone`, `address`, `hours`, `art`. `hours` maps 0 Sunday … 6 Saturday to `["09:00","18:00"]`. A missing day is closed; overnight shifts are not supported. `cities` includes an IANA `timezone`.

Stable IDs preserve locally saved items and check marks. Increment the cache version in `sw.js` after edits. Keep `type` unchanged. The application does not load remote JSON, even if a URL is placed in this file.
