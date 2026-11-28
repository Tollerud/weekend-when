# Er det helg? (Weekend When)

A live countdown to the weekend, little Saturday and the next public holiday, with
Friday-afternoon confetti and a bar finder for when it's finally time.

Live at **[helg.tollerud.no](https://helg.tollerud.no)** (Norwegian) and
**[weekend.tollerud.no](https://weekend.tollerud.no)** (English).

<p>
  <img src="docs/screenshot-desktop.png" alt="Desktop: Hold ut! with a 01:39:49 countdown to little Saturday and the week strip" width="68%" />
  <img src="docs/screenshot-phone.png" alt="Phone: Friday afternoon, 17 minutes to the weekend" width="28%" />
</p>

## Features

- **Countdown clock** to the weekend, which starts on Friday at a time you choose (12:00 to 17:00, 16:00 by default).
- **Lillelørdag** on Wednesdays, and the next **public holiday** when it comes before the weekend.
- **Week strip** showing how far you are through the week, with the weekend and holidays marked.
- **Six languages:** Norwegian, English, Swedish, Danish, Finnish and Icelandic.
- **Nordic public holidays** from [Nager.Date](https://date.nager.at/) (no API key).
- **Friday bar finder** (from 12:00) using your location, Google Places with a Geoapify fallback.
- **Picture-in-picture** mini window on Friday so the countdown stays on top.
- **Confetti** during the first hour of the weekend. Hold the bottles for a surprise.
- Light and dark theme, following your system until you pick one.

All times use the visitor's own browser time zone.

## Getting started

You need Node.js 24 (the version Vercel and CI use).

```bash
npm install
cp .env.example .env.local   # optional, only for the bar finder
npm run dev                  # http://localhost:3000
```

| Command         | What it does                     |
| --------------- | -------------------------------- |
| `npm run dev`   | Development server               |
| `npm test`      | Jest unit tests                  |
| `npm run lint`  | ESLint                           |
| `npm run build` | Production build                 |

Visit `/testing` to try the bar finder and the picture-in-picture window without waiting for Friday.

## Configuration

Both variables are optional and only used by the bar finder. See [.env.example](.env.example).

| Variable                            | Used for                                     |
| ----------------------------------- | -------------------------------------------- |
| `NEXT_PUBLIC_GOOGLE_PLACES_API_KEY` | Google Places API (New), `places:searchNearby` |
| `NEXT_PUBLIC_GEOAPIFY_API_KEY`      | Geoapify Places, used when Google returns 429 |

They are `NEXT_PUBLIC_` variables, so they end up in the browser. Restrict each key to your own
domains in the provider's console.

## How it works

- `src/services/timeEngine.ts` turns "now" into the hero title, the message and the countdown. It is pure and tested in `src/services/__tests__/`.
- `GET /api/holidays?country=NO&locale=local` proxies Nager.Date for this year and next and caches the result.
- `src/proxy.ts` sends `weekend.tollerud.no` to `/en` and keeps `helg.tollerud.no` on Norwegian.
- Translations live in `src/locales/`. Add a key to `no.ts` first, since its shape is the `Translations` type.

## Tech

Next.js (App Router), React, TypeScript, Tailwind CSS 4, Luxon, Jest. The UI is built on the
Tollerud Theme (shadcn/ui components and tokens), copied into `src/components/ui`,
`src/components/shared` and `src/app/globals.css`. Deployed on Vercel.

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). To report a
security problem, see [SECURITY.md](SECURITY.md).

## License and brand

The code is released under the [MIT License](LICENSE).

The MIT license covers the code only. The **Tollerud name, the Tollerud monogram (the "T" logo)
and the domains `tollerud.no`, `helg.tollerud.no` and `weekend.tollerud.no` are not licensed**.
If you run your own copy, please replace the logo in `src/components/shared/logo.tsx`
and `src/app/icon.svg`, the Open Graph image in `public/og-image.png`, the domains in
`src/app/layout.tsx` and `src/proxy.ts`, and the Buy Me a Coffee link in
`src/components/SupportBeerWidget.tsx`.

The fonts are licensed separately under the SIL Open Font License: Hanken Grotesk and JetBrains Mono
(through `next/font`) and Departure Mono by Helena Zhang (`src/app/fonts/departure-mono.css`).
