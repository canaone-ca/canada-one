[Русский](README.md) · [English](README_EN.md)

# Canada One mini apps

**[▶ Live demo of all nine apps](https://canaone-ca.github.io/canada-one/?lang=en)**

Each app runs independently and supports English and Russian. The apps use demo data.

## Download and run one app

1. On the repository page, open **Releases → v1.1 → Assets**. Download the ZIP named after the app folder, such as `canada-traffic` for Traffic.
2. Extract the archive. Open a terminal in the folder containing `index.html`.
3. You need Python 3 and a modern browser. Run the command in the table. On Windows, replace `python3` with `py -3`.
4. Open the local address in your browser using the port in the command. For Traffic, use `http://localhost:18744/`. Keep the terminal open.

## Choose an app

| Screen | App folder | What you can do | Run with Python 3 |
| --- | --- | --- | --- |
| [<img src="canada-traffic/docs/screenshots/en-390-now.png" width="64" alt="Current traffic">](canada-traffic/docs/screenshots/en-390-now.png) | [Traffic](canada-traffic/) | Compare travel times by car and subway. | `python3 -m http.server 18744 --bind localhost` |
| [<img src="canada-classifieds/docs/screenshots/en-390-home.png" width="64" alt="Listing search">](canada-classifieds/docs/screenshots/en-390-home.png) | [Classifieds](canada-classifieds/) | Filter listings by city and price. | `python3 -m http.server 18774 --bind localhost` |
| [<img src="canada-news/docs/screenshots/en-390-saved.png" width="64" alt="Saved articles">](canada-news/docs/screenshots/en-390-saved.png) | [News](canada-news/) | Save articles to read offline. | `python3 -m http.server 18754 --bind localhost` |
| [<img src="canada-events/docs/screenshots/en-390-detail.png" width="64" alt="Event details">](canada-events/docs/screenshots/en-390-detail.png) | [Events](canada-events/) | Pick an event and add it to your calendar. | `python3 -m http.server 18784 --bind localhost` |
| [<img src="canada-weather/docs/screenshots/en-390-week.png" width="64" alt="Weekly forecast">](canada-weather/docs/screenshots/en-390-week.png) | [Weather](canada-weather/) | Check the weekly forecast and plan what to wear. | `python3 -m http.server 18734 --bind localhost` |
| [<img src="canada-social/docs/screenshots/en-390-now.png" width="64" alt="Program finder">](canada-social/docs/screenshots/en-390-now.png) | [Find support](canada-social/) | Find a support program and print a document checklist. | `python3 -m http.server 18764 --bind localhost` |
| [<img src="canada-directory/docs/screenshots/en-390-favorites.png" width="64" alt="Saved businesses">](canada-directory/docs/screenshots/en-390-favorites.png) | [Business directory](canada-directory/) | Find services in your language and save a contact. | `python3 -m http.server 18794 --bind localhost` |
| [<img src="canada-newcomer/docs/screenshots/en-390-progress.png" width="64" alt="Checklist progress">](canada-newcomer/docs/screenshots/en-390-progress.png) | [New to Canada](canada-newcomer/) | Choose your province and check off completed tasks. | `python3 -m http.server 18804 --bind localhost` |
| [<img src="canada-health/docs/screenshots/en-390-guide.png" width="64" alt="Care options">](canada-health/docs/screenshots/en-390-guide.png) | [Health](canada-health/) | Find where to get care and prepare for a phone call. | `python3 -m http.server 18814 --bind localhost` |

## Test offline

Let the app finish loading. Disconnect from the internet and reload the tab normally. The app should reopen. Switch languages and check that the labels change. Press Ctrl+C in the terminal to stop the server.

Each app is licensed under MIT. Its folder includes instructions for Docker and testing.
