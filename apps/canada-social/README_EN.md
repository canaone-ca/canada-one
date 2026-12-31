[Русский](README.md) · [English](README_EN.md)

# Canada One · Find support

[Русский](README.md) · [Canada One](https://canaone.ca/) · [All screens](docs/screenshots/)

A family needs a rental near school. What should they prepare before speaking to a counsellor? Choose Housing, Family with children and I need help urgently. Open the first match, tick off documents and print the next steps. Choose Save as PDF in the print dialog to keep a copy.

**Demo data.** All 14 programs are fictional. This example is for residents exploring support options and developers building directories. Verify details with official services. This app does not accept applications.

Switch languages or use A+ for larger text. Press Tab to move, Enter to choose and Space to tick an item. Your browser saves language, text size and checkmarks. Answers reset on reload. On a shared device, clear your marks or site data when finished.



[Profile](docs/screenshots/en-390-person.png) · [Urgency](docs/screenshots/en-390-time.png) · [Matches](docs/screenshots/en-390-results.png) · [Directory](docs/screenshots/en-390-catalog.png) · [Checklist](docs/screenshots/en-390-detail.png)


## CSV and printable list

Answer the three questions or open the directory. Above the list are “Download CSV” and “Print this list”. The UTF-8 CSV opens in Excel, Numbers and Google Sheets: category, program, description, who it is for, urgency, documents, steps and how many items you checked. Printing shows the whole list with ☑ and ☐ marks; the print dialog can save a PDF. Nothing is sent anywhere — the file is created in the browser.

## First launch

1. Download and unpack the project. Open the folder containing `index.html`. You need Python 3.9 or later. No build or package installation is required.
2. Run the command for your system and leave the terminal open.

**Windows.** Type `powershell` in the folder address bar and press Enter. Check `py -3 --version`. If unavailable, install Python 3 from its official website and reopen PowerShell.

```powershell
py -3 -m http.server 18764 --bind localhost
```

**macOS.** Open Terminal, type `cd `, drag the folder into the window and press Enter. Check `python3 --version`. Install Python 3 for macOS if needed.

**Linux.** Right-click inside the folder and choose Open in Terminal. Check `python3 --version`. Install Python 3 through your package manager if needed.

Run this on macOS and Linux

```sh
python3 -m http.server 18764 --bind localhost
```

3. Visit [localhost:18764](http://localhost:18764/). Choose EN in the header. Press Ctrl+C in the terminal to stop.

## Docker

Install and start Docker Desktop or Docker Engine with Compose v2. Open a terminal in the project folder as above. On Windows replace `python3` with `py -3` in both commands.

```sh
python3 docker.py up
```

Visit [localhost:18765](http://localhost:18765/). Docker may download the nginx image on the first build. The script publishes the port on this computer only. Repeat the launch command after editing files. To remove the container, run

```sh
python3 docker.py down
```

## Bring your own data

Edit `data/programs.json` or change `url` in `config.json` to point to your own file. See [field definitions and matching rules](docs/DATA_FORMAT.md).

## FAQ

**How do I use it offline?** Wait for the first page load and service worker activation. Disconnect and reopen the same address in the same browser. You can also stop the local server to test the cached version.

**How do I install it on my phone?** Host the static files on your own HTTPS site. Open it on your phone and choose Install app or Add to Home Screen in the browser menu. Localhost works on the device running the server.

**Why is the page empty when I double-click the HTML file?** Module and data loading require HTTP. Start the server as shown above.

**How do I check changes?** Run `node --test` in the project folder with Node.js 22 or later. Tests require no network connection or extra packages.

License: [MIT](LICENSE), © Canada One.


## Screenshots

![Support · 390](art/en-390.png)

![Support · 1440](art/en-1440.png)
