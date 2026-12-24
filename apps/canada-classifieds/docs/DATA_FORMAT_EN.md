[Русский](DATA_FORMAT.md) · [English](DATA_FORMAT_EN.md)

# Classifieds data format

All files are UTF-8 JSON and all sample records are fictional. Text is escaped; HTML is not accepted. Do not add contacts or personal details.

## categories.json

Array of categories: `id`, `name: {ru,en}`, `fields`. IDs use unique lowercase ASCII letters, digits and hyphens. Each field has an ID unique within its category, bilingual `label`, `type` (`number` or `select`) and `required: true`. Numeric `min` and `max` are inclusive. Select `options` have `value` and bilingual `label`; selected values must match an option.

Characteristic filters are automatic: numbers use exact values present in listings and options use the schema. Price uses a range. Every supplied form field is required; keep `required: true` for new fields.

## listings.json

Array of listings: unique `id`, schema `category`, `title: {ru,en}`, `city`, nonnegative `price` in CAD up to 100000000, `date` as YYYY-MM-DD, schema-matching `attributes`, `description: {ru:[],en:[]}`, `bullets: {ru:[],en:[]}`. Titles contain 1–120 characters and descriptions 1–5000. Reserve `local-` for browser-created records. All attribute keys must match the category schema. See the [category](../data/categories.json) and [listing](../data/listings.json) samples.

## Add a category

1. Add a category with RU/EN names and field labels.
2. Supply `art/<listing-id>.svg` per listing. The first listing in each category also illustrates the category and local posts.
3. Add fictional records matching the schema.
4. Bump the cache version in `sw.js`; SVG filenames derive automatically from IDs.
5. Run `node --test` and check filters and forms in RU/EN.

Add new cities to the `cities` map in `format.js`. The city filter discovers values from records automatically. User-entered text remains in the language entered and is shown unchanged in both interface languages; bundled demo records have both translations.

## Storage

`classifieds-favorites` is an array of saved IDs; `classifieds-listings` contains local records with `own: true`; `classifieds-language` is `ru` or `en`. Form drafts live in memory until saved and are lost on closing the page. There is no upload or real publication. Clearing site data removes local records. The form never changes files on disk.
