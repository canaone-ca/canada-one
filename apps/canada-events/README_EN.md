[Русский](README.md) · [English](README_EN.md)

# Canada One · Events

[Русский](README.md) · English

Choose a city, date range and event type. Open a card, save an event or download an .ics file for your calendar. Twelve fictional events across six cities.

**Demo data.** The app runs entirely on local files. All events, businesses, prices, phone numbers and addresses are fictional. Do not book or call using sample listings.

## Export saved events

Select **Save** on a few cards and open **Saved**. Choose **Download all to calendar (.ics)** to import a single file into your calendar. Each event uses its city's time zone. Choose **CSV** for a spreadsheet with dates, local times, venues, addresses and prices in Canadian dollars. Select UTF-8 and comma separation when opening it.

Both files include every saved event, even when filters hide some cards. The buttons are disabled until you save an event. Files are created on your device in the current interface language. Demo dates depend on the day of export. Downloads do not update automatically.

## First launch

Download and unpack the app into an empty folder. Open the folder containing `index.html`. You need Python 3.9 or later; there are no packages or build steps.

**Windows:** type `powershell` in the folder address bar. Check `py -3 --version`, then run:

```powershell
py -3 -m http.server 18784 --bind localhost
```

**macOS:** open Terminal, type `cd `, drag the app folder into the window and press Enter. Check `python3 --version`.

**Linux:** open a terminal in the app folder and check `python3 --version`. If Python is missing, install Python 3 through your system’s package manager.

On macOS and Linux run:

```sh
python3 -m http.server 18784 --bind localhost
```

Open [localhost:18784](http://localhost:18784/). Choose EN or RU in the header. Leave the terminal running. Press Ctrl+C to stop the server.

## Docker

Install Docker Desktop or Docker Engine with Compose v2 and start it. Open a terminal in the app folder. Windows: replace `python3` with `py -3`.

```sh
python3 docker.py up
```

Open [localhost:18785](http://localhost:18785/). First build may download the pinned nginx image. Only the local computer can reach this port. After editing files, repeat the launch command. Stop and remove the container with:

```sh
python3 docker.py down
```

## Your data

Edit `data/content.json`; see [data format](docs/DATA_FORMAT_EN.md). Keep both translations. The app deliberately accepts local JSON only. Government links are plain hyperlinks; they are never fetched in code. Changing cached files requires updating the cache version in `sw.js` and reloading online.

## Offline and installation

After the first successful load, wait for the service worker to activate, then reload once. You can disconnect and reopen the same address in the same browser. Government websites need internet. To install on a phone, host the static folder on HTTPS and use Install app or Add to Home Screen. Localhost is secure only on the device running the server. Choose a language before installing; the manifest title follows RU/EN. Existing installed names may require reinstallation to change.

## Tests

Node.js 22 or later. No dependencies or network required.

```sh
node --test
```

## FAQ

**Blank page after double-click?** Use the HTTP server above; modules cannot load from a file URL.

**Where is my progress or saved list?** Only in this browser’s local storage, separately for this app. A different browser or port has a separate store. Private mode may block storage; the app then warns and keeps state in memory.

**How do I reset?** Use the reset button for filters or checklist progress. Browser site-data settings clear all preferences.

**Does this send my data anywhere?** No analytics, accounts, API requests, external images or fonts. Only local application files are loaded. External official links open only when clicked.

**Which dates and time zones are used?** Demo dates move with the device date. Today uses the device day. Weekend means the nearest Saturday/Sunday, or remaining Sunday. Month is the current calendar month. Event time is local to the event city and exported with that IANA zone in .ics.

License: [MIT](LICENSE), © Canada One.


## Screenshots

![Events · 390](art/en-390.png)

![Events · 1440](art/en-1440.png)
