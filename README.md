# VOLD.EXE Store

Node.js + Express storefront with Discord order notifications and payment-proof uploads.

## Run
1. Install Node.js 18+.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set `DISCORD_WEBHOOK_URL` to a newly-created Discord webhook.
4. Run `npm start`.

The app listens on `process.env.PORT` (or port 3000 locally). The `/health` endpoint returns a basic health check.

## Deploy updates
Upload the contents of this project to the connected GitHub repository and deploy the `main` branch. Keep `DISCORD_WEBHOOK_URL` in the hosting provider's Environment Variables; never commit `.env` or share the webhook publicly.

## Storefront
The storefront has separate Hack and Spoofer sections, individual product artwork, payment methods, and a purchase form. Orders and proof images are sent to the configured Discord webhook for manual review. Payment is not verified automatically.
