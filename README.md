# Beacon Deals — Black Friday & Cyber Monday deal finder

[![Black Friday deal finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/Joppy26/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/Joppy26/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

An entry for the [Black Friday deal finder bounty](https://make.fun/bounty/black-friday-deal-finder-01).

Beacon Deals is a static site that lists 46 hand-checked Black Friday and
Cyber Monday deals from Amazon, Best Buy, Walmart, and Target. Every deal
shows the product, the store, a link to the product at that store, the sale
price, the usual price, the discount, when the price was checked, and the
source it was read in — plus an honest signal (new low, strong deal, or
routine sale) with the evidence behind it. The board has search, filters by
category, store, discount, and signal, and sorting with best deals first. A
deal page compares the same product across stores when more than one store
lists it.

## How the deals were checked

Prices were read on 27 Nov 2026 in the build session from Mashable's Black
Friday 2026 guide (updated 26 Nov 2026), Mashable's Black Friday ads
roundup, Best Buy's Black Friday release of 17 Nov 2026, and Benzinga's
Black Friday tech-deals report of 27 Nov 2026. Each card names its source
and check time. No price was invented: a deal appears only if a source
showed it.

## Run it

Serve `app/` with any static server and open `index.html`. For example,
with Node 22:

```sh
node --run serve 2>/dev/null || python3 -m http.server 8080 --directory app
```

Then open <http://localhost:8080>.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.

## Layout

- `app/index.html` — the page shell
- `app/style.css` — the whole look (no web fonts, no images)
- `app/data.js` — the 46 checked deals
- `app/views.js` — card and deal-page HTML
- `app/filters.js` — filtering and sorting
- `app/main.js` — the board, routes, and controls
- `screenshots/` — renders of the site in a browser
- `main.ts` — the hand-in program
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged
