# Status (12 Dec 2026): LIVE on Hostinger

- Site live on Hostinger since 7 Dec 2026 (DNS switched, SSL on, Node.js build from `main`, auto-deploy on push).
- Cron jobs created on Hostinger (hPanel → Advanced → Cron Jobs). Server clock is UTC:
  - `35 18 * * *` (00:05 IST) reconcile-subscriptions
  - `30 3 * * *` (09:00 IST) expiry-reminders
  - `0 3 * * 1` (Mon 08:30 IST) indexnow
  Each is a one-line `curl` that reads the secret from `$HOME/cron/.cron_secret` (one line, the app's
  CRON_SECRET), so the secret is not shown in hPanel. Output of the last run: hPanel → Cron Jobs → View output
  (`"success":true` means it worked; `Unauthorized` means the secret file is missing or wrong). Don't use `%` in a cron command: cron treats it as a newline. `scripts/hostinger-cron.sh` is not needed.
- Vercel crons removed from `vercel.json`, so Vercel no longer runs them alongside Hostinger.
- Still to do: retire the Vercel project (~20 Dec 2026).

# Moving coachhimanshu.com from Vercel to Hostinger (server1326)

Keep Vercel running until step 7 is done. Rolling back means pointing DNS at Vercel again.

## 1. Create the Node.js web app (hPanel)

Websites → Add website → Node.js web app (or Website → Node.js for coachhimanshu.com).

| Setting | Value |
|---|---|
| Source | GitHub repo `eranandgupta/Coach_H`, branch `main` (or upload a zip without `node_modules` and `.next`) |
| Framework | Next.js |
| Node.js version | 20.x |
| Package manager | npm |
| Root directory | `/` (the repo root is the app) |
| Install command | `npm ci` |
| Build command | `npm run build` (runs `prisma generate && next build`) |
| Start command | `npm run start` (`next start` reads `PORT` from Hostinger) |

If the build stops with "JavaScript heap out of memory", add the env var
`NODE_OPTIONS=--max-old-space-size=2048` and build again.

## 2. Environment variables

Copy from Vercel → Project → Settings → Environment Variables (Production). Same values,
**except DATABASE_URL** (see below).

Required:

- `DATABASE_URL`: see below
- `JWT_SECRET`: **exactly the same as on Vercel**. A different value logs every user out.
- `CRON_SECRET`
- `CASHFREE_APP_ID`, `CASHFREE_SECRET_KEY`, `CASHFREE_ENV` (`production`)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `ADMIN_ALERT_EMAIL`
- `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, `NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY`, `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT`
- `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`: same keys, or existing push subscriptions break
- `NEXT_PUBLIC_GA4_ID`, `GOOGLE_SITE_VERIFICATION` (if set on Vercel)
- `SITE_URL=https://coachhimanshu.com`: new; the public origin used for the Cashfree return link
- `NODE_ENV=production`

Not needed on Hostinger: `VERCEL_OIDC_TOKEN`, `BLOB_READ_WRITE_TOKEN`, `RAZORPAY_*`,
and leave `PRISMA_ACCELERATE_URL` unset.

`NEXT_PUBLIC_*` values are baked in at build time, so they must be set before the build runs.

### DATABASE_URL

On Vercel it ends with `connection_limit=1`, which suits many short-lived serverless
instances. On Hostinger there is one long-running process, and with one connection
every request would queue behind the others. Use:

```
mysql://USER:PASSWORD@localhost:3306/u880596008_coach?connection_limit=8&pool_timeout=20
```

Try `localhost` first, since the database is on this same server. If the app cannot
connect, use `srv1326.hstgr.io` as the host instead.

## 3. Test on the temporary URL (before touching DNS)

Hostinger gives the app a temporary/preview domain. On it, check:

- [ ] Home, blog, `/calories/...` pages load; images show
- [ ] Login works (existing account), refresh keeps you logged in
- [ ] Client dashboard, Progress Diary, admin panel
- [ ] `curl -H "Authorization: Bearer <CRON_SECRET>" https://<temp-domain>/api/cron/reconcile-subscriptions` returns `success: true`
- [ ] App logs (hPanel) show no Prisma connection errors

Login cookies are tied to the domain, so a session from coachhimanshu.com won't carry over to the
temp domain. That's expected.

## 4. Cron jobs (replace vercel.json crons)

1. File Manager: create folder `cron` in the home directory (next to `public_html`, not inside it).
2. Upload `scripts/hostinger-cron.sh` into it.
3. Create `cron/.cron_secret` containing only the CRON_SECRET value.
4. hPanel → Advanced → Cron Jobs → Custom, add three jobs:

| Job | Vercel (UTC) | IST | Command |
|---|---|---|---|
| Reconcile subscriptions | `35 18 * * *` | 00:05 daily | `sh $HOME/cron/hostinger-cron.sh reconcile-subscriptions` |
| Expiry reminders | `30 3 * * *` | 09:00 daily | `sh $HOME/cron/hostinger-cron.sh expiry-reminders` |
| IndexNow | `0 3 * * 1` | Mon 08:30 | `sh $HOME/cron/hostinger-cron.sh indexnow` |

Use the UTC schedule if the server clock is UTC, and the IST times if it is IST. To check,
look at the timestamp hPanel shows for a test run, or run `date` over SSH.
Each run appends a line to `cron/cron.log`, where `200` means it worked.

Add the cron jobs only after DNS points to Hostinger (step 6). Until then Vercel's crons
are still running, and both would fire.

## 5. Cashfree

The domain stays the same, so the webhook URL (`https://coachhimanshu.com/api/payment/webhook`)
and the whitelisted domain don't change. After the switch, make one small real payment
(or use a 100% promo code if you have one) and confirm the plan gets activated.

## 6. Switch DNS

hPanel → Domains → coachhimanshu.com → DNS:

- Remove the Vercel records (`A 76.76.21.21` and/or `CNAME cname.vercel-dns.com`)
- Point `@` and `www` to the web app (hPanel usually offers "Connect domain" on the app page, which does this)
- Enable SSL (hPanel → Security → SSL) and wait for it to be issued
- Then add the cron jobs (step 4)

## 7. After the switch

- [ ] `https://coachhimanshu.com` and `https://www.coachhimanshu.com` (redirects to non-www) both load over https
- [ ] Log in, run through the checklist in step 3 again
- [ ] Next morning: `cron/cron.log` shows `reconcile-subscriptions 200`
- [ ] Google Search Console shows no new crawl errors after a couple of days
- [ ] After 1–2 weeks with no problems: in Vercel, remove the domain and turn off the crons
      (or delete the project)

Optional: put Cloudflare (free) in front for faster loading outside India.

## Rollback

DNS back to Vercel's records (Vercel project still has the domain and env vars).
Remove the Hostinger cron jobs so they don't run alongside Vercel's.
