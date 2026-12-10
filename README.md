# TREVNILO

A mobile-first Astro website starter for browser-based online tools.

## Run locally
1. Install Node.js.
2. Run `npm install`.
3. Run `npm run dev`.
4. Build with `npm run build`.

## Cloudflare Pages
Connect this GitHub repository to Cloudflare Pages.
- Framework preset: Astro
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/`

`wrangler.jsonc` is included as an optional Cloudflare configuration file. A static Pages deployment through the dashboard does not require it.

## Included tools
- Percentage calculator
- Discount calculator
- Word and character counter
- Text case converter
- Extra-space cleaner
- Age calculator
- Date difference calculator
- Reading-time estimator
- Length converter
- Weight converter
- Temperature converter
- Salary/hourly converter
- Overtime pay estimator
- PDF merge (browser-side using pdf-lib)

## Contact form
The contact form is included as a frontend demonstration. To receive messages securely, configure a server-side email provider/API (for example, Resend) through a Cloudflare Pages Function and store its API key as a Cloudflare secret. Never put email passwords or API keys in frontend files or GitHub.
