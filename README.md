# Knock Knock

<img src="src/img/icon-192x192.png" alt="Knock Knock" width="96">

[English](README.md) · [Русский](docs/README.ru.md) · [Español](docs/README.es.md)

![JavaScript vanilla](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black)
![Graphics SVG](https://img.shields.io/badge/Graphics-SVG-FFB13B?logo=svg&logoColor=black)
[![Check](https://github.com/d9911/dverifalko/actions/workflows/check.yml/badge.svg)](https://github.com/d9911/dverifalko/actions/workflows/check.yml)
[![Release](https://img.shields.io/github/v/release/d9911/dverifalko)](https://github.com/d9911/dverifalko/releases)

**What will your door look like from the street and from the room?** Build it, knock and see who opens. 🚪

![A door is knocked on, opens, and the house changes its colours](docs/demo.gif)

## Features

- Shows both sides of the door at once; the handle is mirrored in the room.
- Has three door styles: panels, planks and glass.
- Changes the colour of the door, the frame and the handle, the size from 50 × 100 to 300 × 300 cm and the side of opening.
- Draws every extra: a second lock, a handle set, a peephole, a doorbell and hinges.
- Counts the price at once and shows what it is made of. The prices are for practice.
- Keeps the whole door in the link, so it can be shared or saved in bookmarks.
- Makes a **PDF** in the browser: the door from both sides, all the choices, the total, the dealer price and a link back to the door.
- Hands the PDF to Telegram or another app where the browser can share files; sends a link, copies the description and prints it everywhere. Nothing is sent without you: the site has no server and no keys.
- Remembers up to 12 doors in this browser, so any of them can be opened again.
- Opens after a knock or a ring. Six residents live behind the door; meet them all.
- Has day and night, three languages, a phone layout and keyboard control.

## Screenshots

| Day | Night |
| --- | --- |
| ![Day](docs/day.png) | ![Night](docs/night.png) |

| Phone | PDF |
| --- | --- |
| <img src="docs/phone.png" alt="Phone" width="260"> | <img src="docs/pdf.png" alt="PDF" width="400"> |

Every colour of the door has its own street and room:

![Six doors from both sides](docs/houses.png)

## Price

`5000 + (width + 2 × 30 + 10 + 2 × 20) + (height + 20 + 2 × 30) × 1.2 + style + extras`, rounded to a whole rouble. Planks add 1200 ₽, glass adds 2500 ₽. The dealer price in the PDF is 85% of the total. The standard door of 60 × 200 cm: 5000 + 170 + 336 = 5506 ₽. The rules are in [door.js](src/features/configurator/domain/door.js).

## Run locally

This is a static site made of ES modules, so it needs an HTTP server. With Node.js 22 or later:

```bash
npm run dev     # Wrangler with the production headers
npm run check   # syntax and local file references
npm test        # tests of the price and of the link
```

Without Node.js, run `python3 -m http.server 8000` and open [http://localhost:8000](http://localhost:8000).

## Structure

```text
src/
  app/                      entry point that connects the features, global styles
  features/configurator/    options, price and link of the door: domain → ui
  features/door-scene/      drawing of the street and the room, residents, colours of the houses
  features/guests/          the residents you have met
  features/order/           price by parts, PDF buttons, Telegram, copying, printing
  features/pdf/             the PDF page and the file
  features/saved/           saved doors
  features/knock/           sounds of a knock and a bell
  features/language/        translations: Russian, English, Spanish
  features/theme/           day and night
  features/design-prompt/   description of the design
  shared/                   storage of the browser
  fonts/                    fonts (SIL OFL 1.1)
  img/                      icons
```

Features do not import each other; `src/app/main.js` connects them. `docs/archive/` keeps the first version of 2023; it is not published.

## Publishing

- **Cloudflare** is the main address, [doors.d9911.org](https://doors.d9911.org/). `wrangler.jsonc` holds the settings and the hostname, `.assetsignore` lists what is published. There is no build step; the deploy command is `npx wrangler deploy`.
- **GitHub Pages** is an optional second address. Choose *Settings → Pages → Source → GitHub Actions*, and `pages.yml` will publish every push.
- **Releases** appear by themselves: a tag such as `v1.0.0` runs the checks and publishes the notes from [CHANGELOG.md](docs/CHANGELOG.md) with an archive of the site.

## Author

Denis Gutsuliak ([d9911.org](https://d9911.org/)), 2023–2026.

## License

Code: [Apache License 2.0](LICENSE). Fonts: SIL Open Font License 1.1, texts in [src/fonts](src/fonts).
