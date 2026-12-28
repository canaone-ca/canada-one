[Русский](README.md) · [English](README_EN.md)

# Canada One · Classifieds

[Русский](README.md) · [Canada One](https://canaone.ca/) · [Screenshots](docs/screenshots/)

Explore a small neighborhood marketplace: vehicles, housing, electronics, appliances, jobs and services. Narrow the list by city, price and category specifications. Save favorites, read a listing and try posting your own with a schema-driven form and a preview.

**Demo data.** All 36 listings are fictional. Illustrations are original SVG drawings. No real sellers, contacts or transactions. The message button only displays a sample message. New listings and favorites stay in your browser and are never published. Prices: CAD per item, month for housing, hour for jobs and session for services.



[List](docs/screenshots/en-390-list.png) · [Details](docs/screenshots/en-390-detail.png) · [Favorites](docs/screenshots/en-390-favorites.png) · [Post](docs/screenshots/en-390-post.png) · [Preview](docs/screenshots/en-390-preview.png) · [Offline](docs/screenshots/en-390-offline.png)

## Saved searches

Save classified filters under a name. Each search counts new matches since you last opened it. In All listings, choose filters, enter a name and select Save search. Open the name to restore the filters and reset the count. Use × to delete a search. Searches stay in this browser. Add a matching listing to try the counter.

## Start with Python

1. Download and unpack this application folder. Open the folder containing `index.html`. You need Python 3.9 or later; there are no packages to install.
2. Open a terminal in this folder and leave the server running.

Windows: type `powershell` in the folder address bar. Check `py -3 --version`; install Python 3 if unavailable, then reopen PowerShell.

```powershell
py -3 -m http.server 18774 --bind localhost
```

macOS: open Terminal, type `cd `, drag this folder into it and press Enter. Check `python3 --version`; install Python 3 if needed.

Linux: right-click the folder and choose Open in Terminal. Check `python3 --version`; install Python 3 through your package manager if needed.

Run on macOS and Linux:

```sh
python3 -m http.server 18774 --bind localhost
```

3. Open [localhost:18774](http://localhost:18774/). Use RU/EN in the header. Stop the server with Ctrl+C.

## Docker

Install and start Docker Desktop or Docker Engine with Compose v2. In this application folder run:

```sh
python3 docker.py up
```

On Windows use `py -3 docker.py up`. Open [localhost:18775](http://localhost:18775/). The first build may download the pinned nginx image. Only the local computer can reach this port. After edits repeat the launch command. Stop and remove the container with:

```sh
python3 docker.py down
```

On Windows use `py -3 docker.py down`.

## Customize

Edit `data/categories.json` for field schemas and `data/listings.json` for records. Read [DATA_FORMAT.md](docs/DATA_FORMAT.md) for all fields and steps to add a category. Everything runs locally without a backend, analytics or CDN. Imported code dependencies: none.

## Tests

With Node.js 22 or later, in this folder run:

```sh
node --test
```

## FAQ

**Install on a phone?** Host the folder on your own HTTPS site and choose Install app / Add to Home Screen in the browser menu. Localhost is available only on the device running the server.

**Offline?** Open once while online and wait for the service worker to activate. Reopen the same URL in the same browser offline; all screens and sample data are cached. Favorites and local listings remain available. No external service is needed.

**My changes are not visible?** Change the version in `sw.js` when distributing updates. To refresh during development, unregister the service worker in browser developer tools and reload.

**Where are my listings?** Only in localStorage for this exact origin and browser. Another port, private mode, another browser or clearing site data will not retain them. There is no account, sync, moderation or real publication. Do not enter personal information. If storage is full or disabled, an error is shown and the listing is not reported as saved.

**Why not double-click HTML?** Data and modules require an HTTP server. Follow the Python or Docker steps.

License: [MIT](LICENSE), © Canada One.


## Screenshots

![Classifieds · 390](art/en-390.png)

![Classifieds · 1440](art/en-1440.png)
