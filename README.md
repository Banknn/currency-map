# World currency map

Pick a currency and see what it is worth in every other country, on a map you can zoom and tap. The site is in English (the default) and Thai, follows the browser's light or dark theme, and works on phones.

**Live site:** https://banknn.github.io/currency-map/

It is a static Angular app. There is no backend: the browser gets daily rates straight from the [Frankfurter](https://frankfurter.dev) API and draws the map itself.

![The world map with the Thai baht selected and a list of what 10,000 baht is worth in other currencies](docs/images/overview.png)

![Japan selected in the dark theme, with the rate, a converter, local time, the central bank and a one-year chart](docs/images/country-dark.png)

<p>
  <img src="docs/images/mobile-overview.png" width="300" alt="The overview on a phone: search on top, then the map, then the list of rates">
  <img src="docs/images/mobile-country.png" width="300" alt="France on a phone, with the other euro countries in a darker blue">
</p>

## What it does

- Converts an amount between 153 currencies, starting from any of them.
- Covers 236 countries and territories. Each page shows the rate both ways, local time, capital, central bank, and everywhere else that uses the same currency.
- Finds a country by its Thai name, English name, currency name or currency code, whichever language the site is in.
- Draws a one-year chart, loaded only when you open it.
- Keeps working when the API doesn't: it falls back to the last saved rates and says so. With nothing saved, the map and country details still work and there is a retry button.
- Has a form for reporting problems, sent through Web3Forms with hCaptcha.

## Who did what

I set the requirements, reviewed the work and made the decisions. The code was written with Claude, Anthropic's AI assistant. The original brief is in [`PROMPT.md`](PROMPT.md) (in Thai), and the approved design is in [`demo/`](demo).

## Built with

|       |                                                                                    |
| ----- | ---------------------------------------------------------------------------------- |
| App   | Angular 22 (standalone components, signals, no Zone.js), TypeScript in strict mode |
| Map   | SVG, with d3-geo for the projection, d3-zoom for pan and zoom, and topojson-client |
| Chart | Plain SVG, no chart library                                                        |
| Tests | Vitest, ESLint with Angular's template accessibility rules, Prettier               |
| Font  | Anuphan, served with the site                                                      |

## Decisions worth explaining

**No backend.** Frankfurter needs no key and allows requests from any origin, so a server would only add something to maintain. Each base currency is cached in the browser for an hour. The API is used in one file, [`rates.service.ts`](src/app/core/rates.service.ts), so changing provider stays a small job.

**A country is selected, not a currency.** Many countries share one, so choosing France has to zoom to France while still showing the whole euro area. Shared currencies, countries using someone else's money (Ecuador) and countries with two currencies (Panama) all follow from that.

**Each currency keeps its own date.** Rates don't all update on the same day. The app compares each one with its own previous rate, and says "since yesterday" only when that is true.

**Units people can read.** One yen is about 0.21 baht, so the page shows baht per 100 yen. The unit is 1, 100 or 1,000 depending on the rate, which also handles the Vietnamese dong and Iranian rial.

**Zooming doesn't redraw the map.** Country shapes are calculated once per map size. Zooming changes a single `transform` on the group that holds them, and only the labels and dots are repositioned.

**Country data is built, not typed in.** A script combines CLDR, Wikidata and time zone data into one JSON file. Every manual choice sits in [`overrides.mjs`](scripts/overrides.mjs) with its reason, and missing data is left out of the page instead of guessed.

**The map is never the only way in.** Every country can be reached from the search box with a keyboard or screen reader.

## Run it

You need Node.js 24 (developed on 24.18).

```bash
npm install
npm start
```

Then open http://localhost:4200. hCaptcha doesn't work on `localhost`, so to try the report form run `npm start -- --host 127.0.0.1` and open http://127.0.0.1:4200.

| Command              | What it does                                          |
| -------------------- | ----------------------------------------------------- |
| `npm test`           | Runs the unit tests                                   |
| `npm run lint`       | Checks the code and templates                         |
| `npm run build`      | Builds the site into `dist/currency-map/browser`      |
| `npm run data:build` | Rebuilds the country data from the saved sources      |
| `npm run data:fetch` | Downloads fresh sources from Wikidata and Frankfurter |

If you fork this, put your own Web3Forms key in [`site.ts`](src/app/site.ts). With the key left empty, the form is switched off.

Every push to `main` runs lint, tests and a build in GitHub Actions. The site is deployed to GitHub Pages only if all three pass.

## Where things are

```
src/app/core       rates, country data, search, translations, app state
src/app/features   one folder per part of the page: map, panels, chart, dialogs
src/app/shared     pieces used in more than one place
scripts            builds the country data and the licence list
docs               how it works, data review and phone checklist (in Thai)
```

## Data and licences

The code is under the [MIT licence](LICENSE). That doesn't cover the data, map and font, which keep the licences of their sources:

- Exchange rates: [Frankfurter](https://frankfurter.dev). They are mid-market reference rates, not what a bank or exchange counter will offer.
- Map: [Natural Earth](https://www.naturalearthdata.com) (public domain), through world-atlas. Borders are shown as they appear in the dataset and don't reflect a position on any territory.
- Font: [Anuphan](https://github.com/cadsondemak/Anuphan) (OFL 1.1).
- Country data: Unicode CLDR, [Wikidata](https://www.wikidata.org) (CC0), i18n-iso-countries and countries-and-timezones.

Full licence texts are in [`public/licences.txt`](public/licences.txt).
