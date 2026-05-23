# Weekend When

A real-time weekend countdown app with Oslo-local time logic, dynamic hero title, and Friday countdown. 

## Features

- ⏰ Real-time countdown updates every second
- 🌍 Uses the visitor's browser timezone for all weekend logic
- 🎨 Dark/light mode support
- 📱 Responsive design
- 🚀 Deployed on Vercel
- 🍻 Friday bar suggestions with nearby recommendations
- 📆 Public holidays (optional countdown copy) via [Nager.Date](https://date.nager.at/)

## Public holidays

The app can show **“til …”** lines tied to **public holidays** for Norway, Sweden, Denmark, Finland, or Iceland. Data comes from the free **[Nager.Date](https://date.nager.at/)** API (no API key).

### How it works in this repo

- **Server route:** `GET /api/holidays` — Next.js proxies Nager’s `GET /api/v3/PublicHolidays/{year}/{countryCode}` for `year` and `year + 1`, merges the results, and caches responses (long `revalidate` window).
- **Query parameters:** `country` (ISO-3166 alpha-2: `NO`, `SE`, `DK`, `FI`, `IS`), `year` (optional; defaults to current UTC year), `locale` — `local` uses each holiday’s `localName`, `en` uses English `name` for labels.
- **Client:** The UI loads holiday maps through that route; users can pick a **holiday region** (📆) independently of UI language. Holiday **flag emojis** for national days use the selected country.

There is **no** Calendarific or other paid holiday key required for this feature.

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Luxon** (timezone-safe date/time handling)
- **TailwindCSS** (styling)
- **Jest** (testing)
- **ESLint** (linting)

## Friday Bar Finder

On Fridays from **12:00** (noon, user’s local time) the app shows a **“Find bars nearby”** button that opens a modal with nearby bar suggestions. The feature uses the browser’s geolocation API and two place APIs:

- **Primary:** [Google Places API (New)](https://developers.google.com/maps/documentation/places/web-service/overview) — `places:searchNearby` for bars, pubs, wine bars, night clubs, karaoke, and bowling alleys within 1 km.
- **Fallback:** If Google returns 429 (quota exceeded), the app automatically falls back to the [Geoapify Places API](https://www.geoapify.com/places-api) when a Geoapify API key is configured.

### Bar finder behaviour

- No location is requested until the user clicks the button.
- **Location caching:** Results are reused if the user hasn’t moved more than **250 m** since the last fetch, to avoid unnecessary API calls when reopening the modal.
- Up to **20** places are fetched; **5** are shown initially with a **“Show more”** option to expand.
- Place types map to emojis (e.g. wine bar → 🍷, night club → 💃, karaoke → 🎤, bar/pub → 🍺).
- The feature is localized for all supported languages.

### Configuration

**Required (primary API):**

```bash
NEXT_PUBLIC_GOOGLE_PLACES_API_KEY=your_google_places_api_key_here
```

**Optional (fallback when Google quota is exceeded):**

```bash
NEXT_PUBLIC_GEOAPIFY_API_KEY=your_geoapify_api_key_here
```

Add these in your environment (e.g. Vercel project settings or `.env.local`).

### Testing the bar finder

To try the bar finder without waiting for Friday:

- Visit **`/testing`** in the app.
- The **Find bars** button and modal are always available there (subject to geolocation permission and a valid Google Places API key).

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run lint
npm run lint

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Build for production
npm run build
```

## Tests

The project uses **Jest** with React Testing Library. Unit tests live next to the code they cover (e.g. `src/services/__tests__/timeEngine.test.ts`). Run the full suite with `npm test` or use `npm run test:watch` during development.

## CI (Lint and Test)

A GitHub Actions workflow runs on every **push** and **pull request** to `main`:

| Job   | Command        | Description                    |
|-------|----------------|--------------------------------|
| Lint  | `npm run lint` | ESLint over the codebase      |
| Test  | `npm test -- --ci` | Jest in CI mode (single run) |

The workflow uses a reusable action (`.github/actions/setup-node`) that sets up Node.js 20 and runs `npm ci`. Both jobs must pass for the workflow to succeed.

## Deployment

This app is designed to be deployed on Vercel:

1. Push your repository to GitHub
2. Import the project into Vercel
3. Framework preset: Next.js
4. Click Deploy

Vercel will automatically:
- Build the application
- CDN cache static assets
- Serve globally
- Enable HTTPS

## Time Logic

All time calculations are based on the **user's browser timezone** via Luxon.  
If the browser timezone cannot be resolved for any reason, the app gracefully falls back to the environment default (`DateTime.now()`).

## License

MIT
