[Русский](README.md) · [English](README_EN.md)

# Canada One · Traffic

[Русский](README.md) · [Canada One](https://canaone.ca/) · [All screens](docs/screenshots/)

Would you change trains to save seven minutes? Pick Sail and Lyre on the map. The direct train takes 30 minutes including walking. Changing at Maple cuts the trip to 23 minutes. Set an arrival deadline and compare when you would have to leave by metro or by car.

Looking for a home near work or school? Select your station and the number of commuting days per week. Compare rent and fares per month with daily round-trip times. Sort by total cost, time, rent or fares.

**Demo data.** All 22 stations, three lines, roads, homes and prices are fictional. Use the example to explore route planning and build your own interactive network. Costs are in Canadian dollars. The model assumes continuous train service with no waiting time.



[Trip](docs/screenshots/en-390-trip.png) · [Rent and commute](docs/screenshots/en-390-rent.png) · [Help](docs/screenshots/en-390-help.png)

## Share a trip

Share a trip calculation. The link restores your stations and time. The text includes travel times and costs for each option. Choose a departure or arrival time and open Share. Copy the link or text. The link restores the calculation in the same language with the same data. A local address works only on your own device.

## First launch

1. Download and unpack the project. Open the folder containing `index.html`. You need Python 3.9 or later. No build or package installation is required.
2. Run the command for your system and leave the terminal open.

**Windows.** Type `powershell` in the folder address bar and press Enter. Check `py -3 --version`. If unavailable, install Python 3 from its official website and reopen PowerShell.

```powershell
py -3 -m http.server 18744 --bind localhost
```

**macOS.** Open Terminal, type `cd `, drag the folder into the window and press Enter. Check `python3 --version`. Install Python 3 for macOS if needed.

**Linux.** Right-click inside the folder and choose Open in Terminal. Check `python3 --version`. Install Python 3 through your package manager if needed.

Run this on macOS and Linux

```sh
python3 -m http.server 18744 --bind localhost
```

3. Visit [localhost:18744](http://localhost:18744/). Choose EN in the header. Press Ctrl+C in the terminal to stop.

## Docker

Install and start Docker Desktop or Docker Engine with Compose v2. Open a terminal in the project folder as above. On Windows replace `python3` with `py -3` in both commands.

```sh
python3 docker.py up
```

Visit [localhost:18745](http://localhost:18745/). Docker may download the nginx image on the first build. The script publishes the port on this computer only. Repeat the launch command after editing files. To remove the container, run

```sh
python3 docker.py down
```

## Bring your own data

Edit the four JSON files under `data`. See [field definitions and formulas](docs/DATA_FORMAT.md) for a sample station. Reload with the server running to check changes. Choose a station by tapping the map, using Tab and Enter, or opening the lists under Trip.

## FAQ

**How do I use it offline?** Wait for the first page load and service worker activation. Disconnect and reopen the same address in the same browser. You can also stop the local server to test the cached version.

**How do I install it on my phone?** Host the static files on your own HTTPS site. Open it on your phone and choose Install app or Add to Home Screen in the browser menu. Localhost works on the device running the server.

**Why is the page empty when I double-click the HTML file?** Module and data loading require HTTP. Start the server as shown above.

**How do I check changes?** Run `node --test` in the project folder with Node.js 22 or later. Tests require no network connection or extra packages.

License: [MIT](LICENSE), © Canada One.


## Screenshots

![Traffic · 390](art/en-390.png)

![Traffic · 1440](art/en-1440.png)
