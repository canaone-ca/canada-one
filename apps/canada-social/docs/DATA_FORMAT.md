# data/programs.json

В файле находится массив объектов. Для своего каталога замените файл или задайте в `config.json` относительный путь к JSON в папке `data/`. После изменения обновите страницу с сетью. Для Docker повторите сборку.

The file contains an array of objects. Replace it or set `url` in `config.json` to a relative JSON path under `data/`. Reload online after editing. Rebuild if using Docker.

```json
[
  {
    "id": "move",
    "topic": "housing",
    "people": [],
    "time": "plan",
    "ru": {
      "title": "Поиск жилья",
      "description": "Подбор квартиры по району.",
      "docs": ["Список расходов"],
      "steps": ["Выбрать район", "Составить вопросы"]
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

| Поле / Field | Значения / Values |
| --- | --- |
| id | Уникальное имя / unique slug, a–z and hyphens |
| topic | housing, health, benefits, seniors, access |
| people | Массив / array of solo, family, older, new. [] = для всех / everyone |
| time | soon (срочно / urgent), plan (заранее / planning) |
| ru, en | title, description — строки / strings. docs, steps — массивы строк / arrays of strings |

Подбор оставляет выбранную тему и общий либо совпадающий профиль. Совпадение срочности даёт два балла, конкретного профиля — один. Сначала идут варианты с большим числом баллов, при равенстве сохраняется порядок файла. В каталоге действует только фильтр темы.

Matching keeps the chosen topic and either a general or matching profile. Matching urgency scores two points and a specific matching profile scores one. Higher scores appear first, with ties in file order. The directory filters by topic alone.

Сохраняйте одинаковые порядок и длину списков в переводах. Отметки привязаны к id и позиции пункта в общем списке документов и шагов. При изменении порядка или смысла пунктов задайте программе новый id.

Keep list lengths and order identical across translations. Checkmarks use the program id and the item position across documents followed by steps. Assign a new id when changing item order or meaning.
