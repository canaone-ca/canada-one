[Русский](DATA_FORMAT.md) · [English](DATA_FORMAT_EN.md)

# News data format

`data/news.json` is a nonempty UTF-8 array with 24 fictional stories. Text is escaped; HTML is not executed.

| Field | Requirement |
|---|---|
| `id` | Unique stable slug using `a-z`, `0-9`, `-` |
| `city` | `toronto`, `vancouver`, `calgary`, `montreal`, `ottawa`, `edmonton` |
| `topic` | `transport`, `weather`, `events`, `services` |
| `date` | Valid UTC calendar date: `YYYY-MM-DDTHH:mm:ssZ` |
| `readingMinutes` | Integer ≥ 1, supplied by the editor |
| `ru`, `en` | Required objects with equivalent meaning |
| `title`, `summary` | Nonempty strings in each language object |
| `body` | Nonempty array of nonempty paragraphs in each language object |

Add cities and topics to `strings.js`. A new topic requires six original `art/<topic>-0.svg` through `art/<topic>-5.svg` files and an entry in the `sw.js` topic list. Covers use the topic and stable ID, with no remote images. Equal dates sort by ID. Every search word must appear in at least one translation.

## Custom source

The default `config.json` is `{"url":"data/news.json"}`. Use a path relative to the page or your absolute HTTPS endpoint. Subdirectories work; `file` and other protocols are rejected. A cross-origin server must allow CORS for the app origin. Authentication and secrets are unsupported; never place them in URLs or files. No live-news adapter is included.

An invalid record or incomplete translation rejects the entire response. Failures use the last valid browser feed, then the bundled sample, with a visible notice. Reload online after changing sources. The feed is stored in localStorage; saved stories are separate snapshots and never update automatically. Storage belongs to the app origin. Changing sources does not clear the old shelf; use new IDs for new content.

## Offline

The shell, covers and sample feed are precached; custom data is stored after a successful load. Visit online first and wait for offline readiness. Public hosting requires HTTPS. Browser eviction may remove local data. Bump the cache version in `sw.js` after static changes. Before real publication, review your data and publishing rights and edit the demo badge and disclaimers in `strings.js`.
