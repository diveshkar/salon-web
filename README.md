# Salon LUSH website

Next.js 16 (App Router, TypeScript), Neon Postgres, Cloudflare Workers through the
[OpenNext adapter](https://opennext.js.org/cloudflare). Images uploaded in the admin are stored in
Postgres, so no R2 bucket is needed.
The public site is `/`, the owner's panel is `/admin`.

## Run on your computer

Needs Node 22 or newer. No Neon or Cloudflare account is needed for this.

```powershell
npm ci
```

```powershell
Copy-Item .env.example .env.local
```

In `.env.local` set `DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5433/postgres`,
`ADMIN_EMAIL`, and the `ADMIN_PASSWORD_HASH` line printed by:

```powershell
npm run admin:hash
```

Start the local database and leave it running:

```powershell
npm run db:local
```

In a second terminal:

```powershell
npm run db:migrate
```

```powershell
npm run dev
```

To try the real Cloudflare runtime, copy the same values to `.dev.vars`, then run
`npm run preview`.

## Demo data

`npm run db:seed-demo` publishes the starting content plus **sample** prices, durations and
opening hours, with a notice saying so. It refuses to overwrite existing content unless you add
`-- --force`. Before launch, enter the real values in the admin and clear **Demo notice**.

## Checks

```powershell
npm run lint
```

```powershell
npm run typecheck
```

```powershell
npm test
```

```powershell
npm run build
```

## Deploy

OpenNext warns that Windows builds are not fully supported. The build worked on Windows here,
but deploy from WSL or CI if it misbehaves.

1. Create a project at [neon.tech](https://neon.tech) and copy the connection string
   (it ends with `?sslmode=require`).
2. Create the tables, once and after any new migration:

   ```powershell
   $env:DATABASE_URL = "<neon connection string>"; npm run db:migrate; Remove-Item Env:DATABASE_URL
   ```

   `.env.local` does not override a value already set in the shell.
3. Sign in to Cloudflare:

   ```powershell
   npx wrangler login
   ```

4. Make the production password hash (use a new password, not your local one):

   ```powershell
   npm run admin:hash
   ```

5. Deploy, then add the three secrets. Each command asks for the value:

   ```powershell
   npm run deploy
   ```

   ```powershell
   npx wrangler secret put DATABASE_URL
   ```

   ```powershell
   npx wrangler secret put ADMIN_EMAIL
   ```

   ```powershell
   npx wrangler secret put ADMIN_PASSWORD_HASH
   ```

6. Add your domain in the Cloudflare dashboard under the Worker's **Settings, Domains & Routes**.

Uploaded images are served by the site at `/media/...`.

### Hyperdrive (optional)

Cloudflare recommends Hyperdrive for pooling database connections. Create it with Neon's
**direct** (not pooled) connection string, then uncomment the `hyperdrive` entry in
`wrangler.jsonc` with the id it prints:

```powershell
npx wrangler hyperdrive create salon-db --connection-string="<neon direct connection string>"
```

## Using the admin

- **Save draft** keeps changes private. **Preview** shows the draft, and can show it as on a
  future date to check scheduled offers. **Publish** makes it live.
- Offers never stack: the guest gets the single best one. Start and end dates both count,
  in the salon's time zone.
- A service without a price shows "Price on request". A discount still shows as a badge.
- New services and categories start hidden.

## Things to know

- Removing an image from the content does not delete it from the `media` table. Neon's free
  storage is limited; if the salon uploads many photos, move them to Cloudflare R2.
- Every published version is kept in the `content_history` table. There is no restore button.
- There is one owner account and no password reset page. To change the password, make a new
  hash and set the secret again. Existing sessions end after 12 hours; to end them now, run
  `DELETE FROM admin_sessions;` in Neon.

## Confirm with the salon before launch

- Prices and durations for every service (all empty now).
- Opening hours (empty; the site asks visitors to call).
- Whether these are really offered, since they are not on the printed card or flyers:
  hair straightening, deep skincare treatment, gel polish, the three groom packages, event
  makeup, party hair setting and the four tattoo items.
- Start and end dates for the Christmas offers. They are set to run with no end date,
  so switch them off or set a date.
- Which keratin and facial services each discount covers.
- That 076 268 0200 receives WhatsApp.
- The exact map pin. The link is a name search. The card spells the area "Issadeen Town",
  the flyer "Isadeen Town".
- Booking policies (deposits, age limits, cancellations). Sample ones in the old project
  were left out.
- Team members other than Chamindu Priyanath, and any real guest reviews. The old sample
  names and reviews were left out, and the new site has no reviews section.
- Real photos of the salon and its work, and a logo file.
