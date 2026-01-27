# Weekend When

A real-time weekend countdown app with Oslo-local time logic, dynamic hero title, and Friday countdown.

## Features

- ⏰ Real-time countdown updates every second
- 🌍 Uses the visitor's browser timezone for all weekend logic
- 🎨 Dark/light mode support
- 📱 Responsive design
- 🚀 Deployed on Vercel

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Luxon** (timezone-safe date/time handling)
- **TailwindCSS** (styling)
- **Jest** (testing)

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
