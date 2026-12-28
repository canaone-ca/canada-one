[Русский](README.md) · [English](README_EN.md)

# Canada One · Weather

[Русский](README.md) · [Canada One](https://canaone.ca/) · [All screens](docs/screenshots/)

What should you wear for a Toronto morning? When will the rain let up in Vancouver? Choose a city, compare the next 24 hours and seven days, then check alerts and clothing tips. Switch between English and Russian, Celsius and Fahrenheit. Your browser remembers your choices.

**Demo data.** All weather for Toronto, Calgary, Vancouver, Montreal, Ottawa and Edmonton is fictional. Use the project to explore progressive web apps or build your own forecast viewer. Check official forecasts for real trips.



[Hourly](docs/screenshots/en-390-hourly.png) · [Week](docs/screenshots/en-390-week.png) · [Alerts](docs/screenshots/en-390-alerts.png) · [What to wear](docs/screenshots/en-390-wear.png)

## Compare a week

Choose Toronto, open Compare and select Calgary as the second city. On day one Toronto has a high of −2 °C and a 90% chance of precipitation. Calgary has a high of −11 °C and a 10% chance. Calgary is 9 degrees colder with an 80 percentage point lower chance of precipitation. All seven days are fictional.

The table subtracts the first city’s displayed values from the second’s. In °F it subtracts rounded highs. Your browser remembers both cities in localStorage. Select the second city in the top menu to swap them.

## First launch

1. Download and unpack the project. Open the folder containing `index.html`. You need Python 3.9 or later. No build or package installation is required.
2. Run the command for your system and leave the terminal open.

**Windows.** Type `powershell` in the folder address bar and press Enter. Check `py -3 --version`. If unavailable, install Python 3 from its official website and reopen PowerShell.

```powershell
py -3 -m http.server 18734 --bind localhost
```

**macOS.** Open Terminal, type `cd `, drag the folder into the window and press Enter. Check `python3 --version`. Install Python 3 for macOS if needed.

**Linux.** Right-click inside the folder and choose Open in Terminal. Check `python3 --version`. Install Python 3 through your package manager if needed.

Run this on macOS and Linux

```sh
python3 -m http.server 18734 --bind localhost
```

3. Visit [localhost:18734](http://localhost:18734/). Choose EN in the header. Press Ctrl+C in the terminal to stop.

## Docker

Install and start Docker Desktop or Docker Engine with Compose v2. Open a terminal in the project folder as above. On Windows replace `python3` with `py -3` in both commands.

```sh
python3 docker.py up
```

Visit [localhost:18735](http://localhost:18735/). Docker may download the nginx image on the first build. The script publishes the port on this computer only. Repeat the launch command after editing files. To remove the container, run

```sh
python3 docker.py down
```

## Bring your own data

Edit `data/weather.json` or set `url` in `config.json` to your own JSON address. See [field definitions and an example](docs/DATA_FORMAT.md). To use live forecasts, provide your own adapter that serves the same JSON format. This package includes a local sample only.

## FAQ

**How do I use it offline?** Wait for the first page load and service worker activation. Disconnect and reopen the same address in the same browser. You can also stop the local server to test the cached version.

**How do I install it on my phone?** Host the static files on your own HTTPS site. Open it on your phone and choose Install app or Add to Home Screen in the browser menu. Localhost works on the device running the server.

**Why is the page empty when I double-click the HTML file?** Module and data loading require HTTP. Start the server as shown above.

**How do I check changes?** Run `node --test` in the project folder with Node.js 22 or later. Tests require no network connection or extra packages.

License: [MIT](LICENSE), © Canada One.


## Screenshots

![Weather · 390](art/en-390.png)

![Weather · 1440](art/en-1440.png)
