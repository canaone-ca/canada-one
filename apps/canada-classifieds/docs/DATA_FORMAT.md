# Формат данных / Data format

UTF-8 JSON. Все данные демонстрационные / All data is fictional.

## categories.json

Массив категорий / Array of categories:

```json
{
  "id": "electronics",
  "name": {"ru": "Электроника", "en": "Electronics"},
  "fields": [
    {"id": "diagonal", "label": {"ru": "Диагональ, дюймы", "en": "Screen size, inches"}, "type": "number", "required": true, "min": 1, "max": 100},
    {"id": "resolution", "label": {"ru": "Разрешение", "en": "Resolution"}, "type": "select", "required": true, "options": [
      {"value": "fhd", "label": {"ru": "Full HD", "en": "Full HD"}}
    ]}
  ]
}
```

`id`: уникальная строка из латинских букв, цифр и дефиса / unique lowercase ASCII letters, digits and hyphens. Field IDs are unique inside a category. `type`: `number` or `select`. Numeric min/max are inclusive. Select values must match an option. Every provided form field is required; set `required: true` for new fields to keep the same UX.

Фильтры характеристик строятся автоматически: числа — список точных значений из объявлений, варианты — из схемы. Цена фильтруется диапазоном. / Characteristic filters are generated automatically: numbers use exact values present in listings, select fields use schema options. Price uses a range.

## listings.json

Массив / Array of:

```json
{
  "id": "demo-monitor",
  "category": "electronics",
  "title": {"ru": "Монитор", "en": "Monitor"},
  "city": "Toronto",
  "price": 150,
  "date": "2026-12-15",
  "attributes": {"diagonal": 24, "resolution": "fhd"},
  "description": {"ru": ["Первый абзац.", "Второй абзац."], "en": ["First paragraph.", "Second paragraph."]},
  "bullets": {"ru": ["Характеристика"], "en": ["A feature"]}
}
```

Prices: non-negative CAD numbers, up to 100000000. Dates: ISO YYYY-MM-DD. ID unique across all records; reserve `local-` for browser-created records. All attribute keys must match the category schema. Titles: 1–120 characters; descriptions: 1–5000 characters. Text is escaped on display; HTML is not accepted. No contacts or personal data.

## Добавить категорию / Add a category

1. Добавьте объект в categories.json с RU/EN и полями / Add a category object with bilingual names and field labels.
2. Для каждого объявления подготовьте рисунок `art/<listing-id>.svg`. Первое объявление категории даёт обложку категории и локальных записей. / Supply an illustration per listing. The first in each category also illustrates the category and local posts.
3. Добавьте выдуманные объявления по новой схеме / Add fictional records matching the schema.
4. Смените версию кеша в sw.js. Файлы SVG определяются по ID объявлений автоматически. / Bump the cache version in sw.js. Illustration filenames are derived from listing IDs.
5. Запустите `node --test`, проверьте фильтр и форму RU/EN / Run tests and inspect filters and form in both languages.

For a new city, add it to the cities map in format.js. The listing filter discovers cities from records automatically. Browser-created descriptions/titles remain in the language entered and are shown unchanged in both UI languages.

## Хранение / Storage

`classifieds-favorites`: array of listing IDs. `classifieds-listings`: array of local listing records with `own: true`. `classifieds-language`: `ru` or `en`. The form is held in memory until saved; closing the page loses an unsaved draft. There is no upload or real publication. Clearing site data removes local records. Files on disk are never changed by posting.
