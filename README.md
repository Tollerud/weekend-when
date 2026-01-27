# Weekend When

A real-time weekend countdown app with Oslo-local time logic, dynamic hero title, and Friday countdown.

## Features

- ⏰ Real-time countdown updates every second
- 🌍 Uses the visitor's browser timezone for all weekend logic
- 🎨 Dark/light mode support
- 📱 Responsive design
- 🚀 Deployed on Vercel
 - 🍻 Friday bar suggestions with nearby recommendations

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Luxon** (timezone-safe date/time handling)
- **TailwindCSS** (styling)
- **Jest** (testing)

## Friday Bar Suggestions

On Fridays from **15:00** (user’s local time) the app shows a **“Find bars nearby”** button that opens a modal with nearby bar suggestions. This uses the [Geoapify Places API](https://www.geoapify.com/places-api) and the browser’s geolocation API:

- No location is requested until the button is clicked.
- Up to **5 bars** are shown initially, with a **“Show more”** option to expand to the full list (up to 20 API results).
- The feature is localized for all supported languages.

### Configuration

Add the following environment variable (for example in Vercel project settings):

```bash
NEXT_PUBLIC_GEOAPIFY_API_KEY=your_geoapify_api_key_here
```

### Testing

To test the bar suggestions without waiting for Friday, use the testing route:

- Visit `/testing` in the app.
- The **Find bars** button and modal are always available there (subject to geolocation permission and a valid API key).

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run tests
npm test

# Build for production
npm run build
```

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
