# VOLD.EXE Store

Node.js + Express storefront with Discord order notifications, payment-proof uploads, a private admin dashboard, and customer order tracking.

## Required environment variables

Set these in the hosting provider's Environment Variables (never commit real secrets):

- `DISCORD_WEBHOOK_URL`: a newly-created Discord webhook URL.
- `ADMIN_PASSWORD`: a strong, unique dashboard password.
- `SESSION_SECRET`: a long random secret (at least 32 random bytes).
- `DATA_DIR`: path to a **persistent mounted disk/volume** for order records and proof images. Example: `/var/data/vold-store` only if that path is mounted as persistent storage by your host.

The application stores orders and uploaded proof images under `DATA_DIR`. If the host's filesystem is ephemeral or the directory is not on a persistent volume, orders and images can be lost after a restart or redeploy. Do not accept real payments until persistent storage is configured and tested.

## Run

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Set the environment variables above.
4. Run `npm start`.

The app listens on `process.env.PORT` (or port 3000 locally). `/health` returns a basic health check.

## Admin and customer flow

- Admin dashboard: `/admin.html`
- Customer tracking page: `/track.html?token=...` (the unique link is shown after an order is submitted; customers should save it).
- Admins review the saved proof image, then approve or reject the order.
- Approval generates a code shown only on that order's private tracking link.
- Discord webhook notifications report new orders and decisions. A plain webhook cannot process interactive approve/reject buttons; decisions are made in the password-protected dashboard.

## Security

Keep all secrets in hosting environment variables. Never commit `.env`, webhook URLs, admin passwords, or session secrets. Rotate any webhook URL that has previously been shared publicly.
