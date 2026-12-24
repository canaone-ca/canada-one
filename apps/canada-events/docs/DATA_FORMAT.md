[Русский](DATA_FORMAT.md) · [English](DATA_FORMAT_EN.md)

# Формат данных

Меняйте локальный UTF-8 файл `data/content.json`. Все переводы имеют вид `{ "ru": "…", "en": "…" }`. Идентификаторы стабильные и уникальные. Не вставляйте HTML. `strings.json` содержит переводы интерфейса.

`items`: `id`, `title`, `description`, `kind`, `city`, `offsetDays` (целое число дней от сегодня), `time` (HH:mm), `durationMinutes`, `price` (CAD, 0 бесплатно), `venue`, `address`, `art`. `cities`: IANA `timezone`. `kinds`: категории.

Стабильные ID сохраняют связи с избранным и отметками. После правок увеличьте версию кэша в `sw.js`. Поле `type` не меняйте. Удалённый JSON приложение не загружает, даже если вписать его адрес в файл.
