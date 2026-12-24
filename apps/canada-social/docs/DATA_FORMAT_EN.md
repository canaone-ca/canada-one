[Русский](DATA_FORMAT.md) · [English](DATA_FORMAT_EN.md)

# data/programs.json

The file contains an array of objects. Replace it or set `url` in `config.json` to a relative JSON path under `data/`. Reload online after editing. Rebuild if using Docker.

This example uses English in both language blocks to show the required structure. Replace the values in `ru` with Russian translations before publishing.

```json
[
  {
    "id": "move",
    "topic": "housing",
    "people": [],
    "time": "plan",
    "ru": {
      "title": "Home search",
      "description": "Find a rental by neighbourhood.",
      "docs": ["Expense list"],
      "steps": ["Choose a neighbourhood", "Prepare questions"]
    },
    "en": {
      "title": "Home search",
      "description": "Find a rental by neighbourhood.",
      "docs": ["Expense list"],
      "steps": ["Choose a neighbourhood", "Prepare questions"]
    }
  }
]
```

| Field | Values |
|---|---|
| `id` | Unique slug, a–z and hyphens |
| `topic` | housing, health, benefits, seniors, access |
| `people` | Array of solo, family, older, new; empty means everyone |
| `time` | soon (urgent), plan (planning) |
| `ru`, `en` | `title`, `description`: strings; `docs`, `steps`: arrays of strings |

Matching keeps the chosen topic and either a general or matching profile. Matching urgency scores two points and a specific matching profile scores one. Higher scores appear first, with ties in file order. The directory filters by topic alone.

Keep list lengths and order identical across translations. Checkmarks use the program id and the item position across documents followed by steps. Assign a new id when changing item order or meaning.
