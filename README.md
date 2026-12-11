# NORDMEX — Smart Tools. Simple Solutions.

## Build
Install Node.js 20+, then run:
```bash
npm install
npm run build
```

## Deploy
Configure the Cloudflare Worker secrets described in `DEPLOY_GUIDE_ANDROID.md`, then run `npm run deploy`.

The Worker name remains `revstack-b2b`. The static site is generated into `dist/`.
