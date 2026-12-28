[Русский](DATA_FORMAT.md) · [English](DATA_FORMAT_EN.md)

# Data format

Edit the local UTF-8 file `data/content.json`. All translated strings have `{ "ru": "…", "en": "…" }`. IDs are stable and unique. Do not insert HTML. `strings.json` contains interface translations.

`provinces`: `id`, `name`, `helpURL`, `line` (811), `option`. `health.questions`: `id`, `title`, `hint`, `answers`; an answer has `label` and either `next` or `result`. `health.results`: emergency/telehealth/pharmacy/family/walkin with `title`, `text`, optional `phone`. `health.phrases`: `id` (unique, stable), `title`, `ru`, `en`. Verify every medical or phone change against its official page and update the README.

Stable IDs preserve locally saved items and check marks. Increment the cache version in `sw.js` after edits. Keep `type` unchanged. The application does not load remote JSON, even if a URL is placed in this file.
