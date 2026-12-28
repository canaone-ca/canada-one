[Русский](README.md) · [English](README_EN.md)

# Canada One · Newcomer checklist

[Русский](README.md) · English

Choose Ontario, British Columbia, Alberta or Quebec. Check off steps for arrival day, week one, month one and the first three months. Health insurance and driver licensing destinations change with the province. Progress is kept separately for each province.

**Demo data.** The app runs entirely on local files. Planning examples are illustrative. Government links and health phone numbers are real official references, checked 24 December 2026. Other provinces and territories are outside this version’s coverage. Eligibility, deadlines and available care must be confirmed with the official service.



## Print and CSV

On the Checklist tab, choose a province and check off completed steps. Select **Print** for a list grouped by stage with ☑ and ☐ marks. You can also save a PDF if your browser offers that option in the print dialog.

**Download CSV** saves every step for the selected province in the current language. The four columns are stage, step, completed (yes/no) and province. The file uses UTF-8 with a BOM and comma separators. It is generated on your device and captures your progress at download time. Download a fresh copy after making changes.

## First launch

Download and unpack the app into an empty folder. Open the folder containing `index.html`. You need Python 3.9 or later; there are no packages or build steps.

**Windows:** type `powershell` in the folder address bar. Check `py -3 --version`, then run:

```powershell
py -3 -m http.server 18804 --bind localhost
```

**macOS:** open Terminal, type `cd `, drag the app folder into the window and press Enter. Check `python3 --version`.

**Linux:** open a terminal in the app folder and check `python3 --version`. If Python is missing, install Python 3 through your system’s package manager.

On macOS and Linux run:

```sh
python3 -m http.server 18804 --bind localhost
```

Open [localhost:18804](http://localhost:18804/). Choose EN or RU in the header. Leave the terminal running. Press Ctrl+C to stop the server.

## Docker

Install Docker Desktop or Docker Engine with Compose v2 and start it. Open a terminal in the app folder. Windows: replace `python3` with `py -3`.

```sh
python3 docker.py up
```

Open [localhost:18805](http://localhost:18805/). First build may download the pinned nginx image. Only the local computer can reach this port. After editing files, repeat the launch command. Stop and remove the container with:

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

License: [MIT](LICENSE), © Canada One.


## Screenshots

![New to Canada · 390](art/en-390.png)

![New to Canada · 1440](art/en-1440.png)
