# Данные / Data format

RU: В комплекте 24 выдуманных материала. JSON — массив объектов UTF-8. Тексты выводятся как обычный текст, HTML не исполняется. EN: The bundled feed contains 24 fictional stories. Supply a UTF-8 JSON array; text is escaped and HTML is not executed.

```json
[
  {
    "id": "example-1",
    "city": "toronto",
    "topic": "events",
    "date": "2026-12-24T12:00:00Z",
    "readingMinutes": 1,
    "ru": {
      "title": "Выдуманный день бумажных моделей",
      "summary": "Демонстрационная встреча для любителей конструирования.",
      "body": ["Полный выдуманный текст первого абзаца.", "Второй абзац."]
    },
    "en": {
      "title": "A fictional paper model day",
      "summary": "A demonstration gathering for model makers.",
      "body": ["Full fictional first paragraph.", "Second paragraph."]
    }
  }
]
```

| Поле / Field | Требование / Requirement |
| --- | --- |
| `id` | Уникальное стабильное значение: `a-z`, `0-9`, `-`. Unique stable slug. |
| `city` | `toronto`, `vancouver`, `calgary`, `montreal`, `ottawa`, `edmonton` |
| `topic` | `transport`, `weather`, `events`, `services` |
| `date` | Реальная календарная дата ISO UTC с секундами: `YYYY-MM-DDTHH:mm:ssZ`. Valid UTC calendar date. |
| `readingMinutes` | Целое число ≥ 1. Integer, at least 1. |
| `ru`, `en` | Обе версии обязательны, одинаковый смысл. Both translations required, equivalent content. |
| `title`, `summary` | Непустые строки. Nonempty strings. |
| `body` | Непустой массив непустых абзацев. Nonempty array of nonempty text paragraphs. |

RU: Чтобы добавить город или тему, дополните соответствующий словарь в `strings.js`. Для новой темы добавьте шесть собственных SVG `art/<topic>-0.svg` … `art/<topic>-5.svg` и список тем в `sw.js`. Обложка выбирается из локальных файлов по теме и стабильному идентификатору, внешние изображения не загружаются. Время чтения задаётся редактором. Совпадающие даты сортируются по `id`. Запрос поиска разбивается на слова, каждое должно встретиться хотя бы в одной языковой версии.

EN: Add cities and topics to the dictionaries in `strings.js`. A new topic also needs six original SVG files `art/<topic>-0.svg` through `art/<topic>-5.svg` and an entry in the `sw.js` topic list. Covers are selected from local files by topic and stable ID; no remote images are loaded. Reading time is supplied by the editor. Matching dates are ordered by `id`. Each search word must appear in either translation.

## Свой JSON-адрес / Custom JSON URL

RU: По умолчанию `config.json` содержит:

EN: The default `config.json` is:

```json
{"url":"data/news.json"}
```

RU: Замените `url` относительным путём к своему JSON на том же хостинге либо абсолютным HTTPS-адресом своего JSON-эндпоинта. Относительные пути вычисляются от страницы приложения, поэтому подпапки поддерживаются. `file` и другие протоколы запрещены. Сервер другого домена должен разрешать CORS для адреса вашего приложения. Авторизация и секреты в браузерном приложении не поддерживаются; не помещайте их в URL или файлы. Никакой адаптер живых новостей не включён.

EN: Replace `url` with a relative JSON path on your hosting or the absolute HTTPS URL of your own JSON endpoint. Relative paths resolve from the app page, so subdirectories work. `file` and other protocols are rejected. A cross-origin server must allow CORS for your app origin. Authentication and secrets are unsupported; never place them in URLs or files. No live-news adapter is included.

RU: Ответ должен быть непустым массивом в формате выше. Некорректный объект или неполный перевод отклоняет весь ответ. При сбое используется последняя корректная лента из этого браузера, затем встроенный пример; интерфейс показывает сообщение. После смены источника перезагрузите страницу при включённой сети. Последняя корректная лента сохраняется в localStorage; сохранённые статьи хранятся отдельно и не заменяются новыми версиями автоматически. Оба хранилища относятся к адресу приложения. Переключение источника не очищает старую полку. Для нового содержимого используйте уникальные `id`.

EN: Return a nonempty array matching the schema. One invalid record or incomplete translation rejects the entire response. Failures use the last valid feed in this browser, then the bundled demo, with a visible notice. Reload online after changing the source. The last valid feed is stored in localStorage; saved stories are separate snapshots and never update automatically. Both stores belong to the app origin. Changing sources does not clear the old shelf. Use unique IDs for new content.

## Офлайн / Offline

RU: Service worker заранее сохраняет оболочку, все обложки и встроенные новости. Свои данные сохраняются после успешной загрузки. Нужен первый заход с сетью и сообщение о готовности офлайн. После изменения статических файлов увеличьте версию кэша в `sw.js`. Для публичного хостинга нужен HTTPS. Политика очистки хранилища браузером может удалить локальные данные. Видимая пометка демо встроена в приложение: при переходе к настоящему изданию отредактируйте её и дисклеймеры в `strings.js` после проверки своих данных и прав на них.

EN: The service worker precaches the shell, all covers and bundled stories. Custom data is stored after a successful load. Visit online first and wait for offline readiness. Increment the cache version in `sw.js` when changing static files. Public hosting requires HTTPS. Browser eviction may remove local data. The demo badge is built into the app: before launching a real publication, edit it and the disclaimers in `strings.js` after reviewing your data and publishing rights.
