[Русский](README.md) · [English](README_EN.md)

# Canada One · Health navigator

[Русский](README.md) · English

Choose one of four provinces: Ontario, British Columbia, Alberta or Quebec. A short questionnaire helps select a service: 911, a provincial advice line, a walk-in clinic, a family doctor or a pharmacy. This is not diagnosis or symptom triage. Includes help numbers and six RU/EN phrase pairs for calls.

**Demo data.** The app runs entirely on local files. Planning examples are illustrative. Government links and health phone numbers are real official references, checked 24 December 2026. Other provinces and territories are outside this version’s coverage. Eligibility, deadlines and available care must be confirmed with the official service.

**Does not replace a doctor. If life is at risk — call 911.** No answers or symptoms are recorded. The provincial line provides telephone advice and navigation; it does not promise a video appointment.



## Doctor card

Open **Call phrases**, select three examples and choose **Show doctor**. On phones, English follows Russian in each pair. Larger screens show both languages side by side. **Print** prints just the card. Use **Edit selection** and **Clear selection** to remove all choices from this browser.

Only phrase IDs are saved for the card. The card replaces bracketed prompts with labelled lines. Write the symptom and time on the printed copy. After the first online load and service worker installation, reopen the same page offline. If browser storage is blocked, selections last only until reload.

## First launch

Download and unpack the app into an empty folder. Open the folder containing `index.html`. You need Python 3.9 or later; there are no packages or build steps.

**Windows:** type `powershell` in the folder address bar. Check `py -3 --version`, then run:

```powershell
py -3 -m http.server 18814 --bind localhost
```

**macOS:** open Terminal, type `cd `, drag the app folder into the window and press Enter. Check `python3 --version`.

**Linux:** open a terminal in the app folder and check `python3 --version`. If Python is missing, install Python 3 through your system’s package manager.

On macOS and Linux run:

```sh
python3 -m http.server 18814 --bind localhost
```

Open [localhost:18814](http://localhost:18814/). Choose EN or RU in the header. Leave the terminal running. Press Ctrl+C to stop the server.

## Docker

Install Docker Desktop or Docker Engine with Compose v2 and start it. Open a terminal in the app folder. Windows: replace `python3` with `py -3`.

```sh
python3 docker.py up
```

Open [localhost:18815](http://localhost:18815/). First build may download the pinned nginx image. Only the local computer can reach this port. After editing files, repeat the launch command. Stop and remove the container with:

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

## Official phone references

Checked 24 December 2026. These are real numbers, not demo contacts.

| Number | Service | Official source |
|---|---|---|
| 911 | Emergency services | [Québec](https://www.quebec.ca/en/health/finding-a-resource/info-sante-811) |
| 811 | Ontario | [ON](https://www.ontario.ca/page/your-health) |
| 811 | British Columbia | [BC](https://helpstartshere.gov.bc.ca/resource/healthlink-bc-8-1-1) |
| 811 | Alberta | [AB](https://www.alberta.ca/emergency-numbers) |
| 811 (option 1) | Quebec | [QC](https://www.quebec.ca/en/health/finding-a-resource/info-sante-811) |

License: [MIT](LICENSE), © Canada One.


## Screenshots

![Health · 390](art/en-390.png)

![Health · 1440](art/en-1440.png)
