[Русский](AGENTS.md) · [English](AGENTS_EN.md)

# Canada One contributor guide

The ru and en folders contain matching guides. Keep their chapter numbers, navigation and screenshots in sync. The images folder contains illustrations and the downloads folder contains printable editions. The apps folder holds independent static demos.

## Run a demo

Open a terminal in the chosen app folder. Run the Python command in the table and open the indicated port on the same computer. Press Ctrl+C to stop.

| Folder | Python command | Docker port |
|---|---|---|
| canada-weather | python3 -m http.server 18734 --bind localhost | 18735 |
| canada-traffic | python3 -m http.server 18744 --bind localhost | 18745 |
| canada-news | python3 -m http.server 18754 --bind localhost | 18755 |
| canada-social | python3 -m http.server 18764 --bind localhost | 18765 |
| canada-classifieds | python3 -m http.server 18774 --bind localhost | 18775 |
| canada-events | python3 -m http.server 18784 --bind localhost | 18785 |
| canada-directory | python3 -m http.server 18794 --bind localhost | 18795 |
| canada-newcomer | python3 -m http.server 18804 --bind localhost | 18805 |
| canada-health | python3 -m http.server 18814 --bind localhost | 18815 |

For Docker, run `python3 docker.py up` in the same folder and use the Docker port. Run `python3 docker.py down` when finished.

## Check a change

- Run `node --test` inside each changed app. Test both languages, keyboard controls, offline reload and narrow and wide layouts.
- Keep each app self-contained. Use relative paths and local assets. Update the service worker cache when changing cached files.
- Keep the demo label visible. Use fictional records. Do not copy real listings, personal details, credentials or private configuration.
- Do not add trackers, remote requests, hosted scripts, build steps or dependencies on neighbouring apps.
- Preserve the MIT licence in each app. Guide text uses CC BY 4.0. Check the trademark notice before reusing branding or images.
