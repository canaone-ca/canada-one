[Русский](README.md) · [English](README_EN.md)

# Canada One · News

[Русский](README.md) · [Canada One](https://canaone.ca/) · [All screens](docs/screenshots/)

A small local reading companion. Choose a city and topic, search in Russian or English, open a full story and keep it on your reading shelf. Saved stories remain available offline on the same device.

**Demo data.** All 24 stories across six Canadian cities are fictional. They cover transport, weather, events and services, with no real events, people, companies, quotes or media sources. Covers are original SVG illustrations. Use this app to explore PWA features or as a starting point for a local feed.



[Mobile feed](docs/screenshots/en-390-feed.png) · [Story](docs/screenshots/en-390-article.png) · [Read later](docs/screenshots/en-390-saved.png)


## Markdown export

Open a story and press “Download as Markdown”, or open “Read later” and press “Download shelf as Markdown”. The .md file goes to your browser downloads. It contains the title, city, topic, date, summary, full text and the demo-data note. Export works offline because saved stories are kept in the browser.

## First launch

Download and extract the project archive. Open `apps/canada-news`, the folder containing `index.html`. Python 3.9 or newer is required. No package installation or build is needed. Run one command from this folder and leave the terminal open.

**Windows.** Type `powershell` in the folder address bar and press Enter. Check `py -3 --version`. If unavailable, install Python 3 and reopen PowerShell.

```powershell
py -3 -m http.server 18754 --bind localhost
```

**macOS.** Open Terminal, type `cd `, drag the application folder into the window and press Enter. Check `python3 --version`; install Python 3 for macOS if it is missing.

**Linux.** Choose “Open in Terminal” in the application folder. Check `python3 --version`; install Python 3 through your package manager if needed.

For macOS and Linux:

```sh
python3 -m http.server 18754 --bind localhost
```

Open [localhost:18754](http://localhost:18754/). Press Ctrl+C in the terminal to stop.

## Docker

Install and start Docker Desktop or Docker Engine with Compose v2. Open a terminal in the app folder. On Windows replace `python3` with `py -3`.

```sh
python3 docker.py up
```

Open [localhost:18755](http://localhost:18755/). The first build may download the nginx image specified in the Dockerfile. The port is available only on this computer. Repeat the command after changing files. To stop and remove the container:

```sh
python3 docker.py down
```

## Reading

- City and topic filters combine. Search ignores case and checks titles, summaries and full text in both languages. Every search word must appear in the story.
- Sort newest or oldest first. Dates display in UTC for consistency between devices.
- Choose “Read later” to update the menu count. Open or remove stories on the separate reading shelf. Your language choice survives reloads.
- Wait for “Ready for offline reading”. The shell, covers and bundled feed can then reopen offline. Saved stories include both full translations in localStorage, even if removed from the source. The last downloaded feed is also kept.

## Your own data

Edit `data/news.json` or set `url` in `config.json`. See [the format and custom JSON URL guide](docs/DATA_FORMAT.md). The default app uses only local demo files, with no keys, analytics or external libraries.

## FAQ

**How do I install it on a phone?** Host the static files over HTTPS, including in a subdirectory. Open the page and use “Install app” or “Add to Home Screen”. `localhost` refers to the device running the server; the local instructions do not expose your computer to a phone.

**Why does double-clicking HTML fail?** JavaScript modules and JSON need HTTP. Use the server command above.

**Is the shelf permanent?** It belongs to this browser and origin, without an account or sync. Clearing site data removes it. Private browsing and storage limits may prevent saving; the app reports failure. Each port has its own shelf.

**Can I keep an older version?** Yes: a saved story is a snapshot. To refresh it after source changes, remove it and save it again.

**What happens when the source fails?** The last downloaded feed is tried first, then the bundled demo. A notice identifies the fallback. Do not use the app for urgent alerts.

**How do I test changes?** Install Node.js 22 or newer and run:

```sh
node --test
```

No network or extra packages are required. Tests cover filters, RU/EN search, date sorting, save/remove, corrupt storage, translation completeness, JSON validation and related stories. Browser checks and clean installs are separate acceptance checks.

License: [MIT](LICENSE), © Canada One.


## Screenshots

![News · 390](art/en-390.png)

![News · 1440](art/en-1440.png)
