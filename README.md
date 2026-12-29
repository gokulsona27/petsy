# petsy

A static boutique pet shop and grooming salon website built with React, TypeScript, Vite, and Tailwind CSS.

## Features

- Warm pastel editorial storefront with custom studio photography
- Filterable grooming service menu for dogs, cats, and puppies
- Interactive 3-step online grooming appointment booking with live price and duration estimates
- Double-booking protection and `.ics` calendar invite downloads
- **My Bookings** drawer to view, reschedule, or cancel appointments (saved in `localStorage`)
- Boutique shop with category filters and a shopping bag for in-studio pickup or local delivery reservations

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Publishing with GitHub Pages

1. Push this repository to GitHub on the `main` branch.
2. In your repository, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. The included workflow (`.github/workflows/deploy.yml`) will automatically build and publish your site on every push to `main`.

No environment variables or API keys are required—the entire app runs statically in the browser.
