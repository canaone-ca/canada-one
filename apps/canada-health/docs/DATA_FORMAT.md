[Русский](DATA_FORMAT.md) · [English](DATA_FORMAT_EN.md)

# Формат данных

Меняйте локальный UTF-8 файл `data/content.json`. Все переводы имеют вид `{ "ru": "…", "en": "…" }`. Идентификаторы стабильные и уникальные. Не вставляйте HTML. `strings.json` содержит переводы интерфейса.

`provinces`: `id`, `name`, `helpURL`, `line` (811), `option`. `health.questions`: `id`, `title`, `hint`, `answers`; ответ имеет `label` и `next` либо `result`. `health.results`: emergency/telehealth/pharmacy/family/walkin с `title`, `text`, необязательным `phone`. `health.phrases`: `id` (уникальный, постоянный), `title`, `ru`, `en`. Любое изменение медицинских сведений и номеров требует сверки с официальной страницей и обновления README.

Стабильные ID сохраняют связи с избранным и отметками. После правок увеличьте версию кэша в `sw.js`. Поле `type` не меняйте. Удалённый JSON приложение не загружает, даже если вписать его адрес в файл.
