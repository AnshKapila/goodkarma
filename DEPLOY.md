# Deploying Good Karma on Hostinger

```
begoodweargood.com        → Next.js storefront (Hostinger Node.js app, this repo's web/ folder)
shop.begoodweargood.com   → WordPress + WooCommerce (backend only: admin, products, orders)
```

Shoppers only ever see begoodweargood.com. The storefront talks to WooCommerce
server-to-server; API keys never reach the browser.

---

## 1. Create the Node.js app (storefront)

hPanel labels change from time to time; look for the closest match.

1. **hPanel → Websites → Add website → Node.js app.**
2. Choose **Upload website files** and upload `deploy/goodkarma-web.zip`.
   - Rebuild the zip after code changes (see *Updating the site* below).
   - *Alternative:* **Import Git repository**. Only use it if the settings let you
     set the **root directory to `web`** (the app isn't at the repo root) and the
     connected GitHub account has access to the repo.
3. **Build settings** (Next.js is usually auto-detected):

   | Setting          | Value            |
   |------------------|------------------|
   | Framework        | Next.js          |
   | Node.js version  | 22.x (20.x also works; nothing older) |
   | Root directory   | `./` (zip upload) or `web` (Git import) |
   | Package manager  | npm              |
   | Build command    | `npm run build`  |
   | Start command    | `npm start`      |
   | Output directory | `.next`          |

4. **Environment variables**: add all four (copy the values from `web/.env.local`
   on the dev machine, never commit them):

   | Name                 | Value |
   |----------------------|-------|
   | `WC_URL`             | `https://shop.begoodweargood.com` |
   | `WC_CONSUMER_KEY`    | `ck_…` |
   | `WC_CONSUMER_SECRET` | `cs_…` |
   | `REVALIDATE_SECRET`  | the long random string |

   Hostinger sets `PORT` itself, so don't add it. `next start` reads it automatically.
5. **Domain**: pick **begoodweargood.com**. It's currently a parked domain, so the
   app takes it over. Add **www.begoodweargood.com** too if offered.
6. **Deploy** and watch the build log. It should end with
   `✓ Generating static pages (20/20)`.
7. **SSL**: hPanel → Security → SSL → make sure begoodweargood.com and www have an
   active certificate. The cart cookie is `Secure` in production, so the cart
   only works over https.

### Smoke test after deploy
- [ ] https://begoodweargood.com loads and *The Collection* shows real products in ₹
- [ ] /products lists products; a product page opens
- [ ] Add to Bag → the bag drawer opens and the header count updates
- [ ] Reload the page: the bag still has the item
- [ ] Checkout → place a COD order (use your own email) → the confirmation page shows
- [ ] The order appears in WooCommerce → Orders as *Processing*. Delete or cancel it after testing
- [ ] /account/register → create an account → you land on /account
- [ ] Sign out, sign back in; a wrong password shows "Incorrect email or password."
- [ ] /account/forgot → the reset email arrives → the link opens /account/reset and the new password works
- [ ] Signed in, place an order → it's listed on /account and checkout is pre-filled next time

---

## 2. Lock down the WordPress front end

Upload `wordpress/mu-plugins/goodkarma-headless.php` to the **shop** site's
`public_html/wp-content/mu-plugins/` folder (hPanel → the shop.begoodweargood.com
website → File Manager; create `mu-plugins` if it doesn't exist).

It loads automatically (Must-Use plugins have no on/off switch) and:
- sends visitors of shop.begoodweargood.com to the matching storefront page
  (product → `/products/<slug>`, category → `/products?category=<slug>`, everything else → home)
- leaves wp-admin, wp-login, `/wp-json` (the APIs the storefront uses) and payment
  callbacks alone; logged-in staff can still preview the WP front end
- marks the backend `noindex` and blocks it in robots.txt
- makes "View product" and "My account" links in wp-admin and emails point at the storefront
- provides the **customer account API** the storefront uses for sign-in, sign-up and
  password resets (`/wp-json/goodkarma/v1/…`). Without it, /account says
  *Accounts are not available right now*. Re-upload the file whenever it changes
  (check the version in the file header).

Check: open https://shop.begoodweargood.com in a private window. It should land on
begoodweargood.com. https://shop.begoodweargood.com/wp-admin should still log you in.

---

## 3. WooCommerce settings

- **Settings → General**: store address in India; selling/shipping location India.
- **Settings → Shipping**: a zone for India with a Flat rate (or Free shipping).
  Make sure physical products are **not** ticked *Virtual*, or no shipping is charged.
- **Settings → Payments**: Cash on delivery enabled (already done).
- **Products**: use variable products with **Color** and **Size** attributes for
  apparel. Colour names matching `web/src/lib/swatches.ts` (Undyed, Madder Rose,
  Marigold, Pomegranate) get round swatches; any other attribute shows as buttons.
- **Products → Categories**: create Daily Comfort, New Mothers, Fertility & Wellness,
  Little Ones. They appear automatically as filter pills on /products.

### Webhooks (instant product updates)
**Settings → Advanced → Webhooks → Add webhook**, three times:

| Name             | Topic           |
|------------------|-----------------|
| Storefront sync 1 | Product created |
| Storefront sync 2 | Product updated |
| Storefront sync 3 | Product deleted |

For each: Status **Active**, Delivery URL `https://begoodweargood.com/api/revalidate`,
Secret = the same `REVALIDATE_SECRET` value, API version **WP REST API Integration v3**.

Without webhooks, product changes still appear within an hour. With them, they show up
on the next page view. If Hostinger's CDN is on for begoodweargood.com, the home page
may be cached at the CDN for up to an hour. Use hPanel → CDN → *Flush cache* after
big catalogue changes.

---

## 4. Customer accounts

Shoppers sign up and sign in on begoodweargood.com/account with email + password.
Guest checkout still works; signed-in customers get pre-filled checkout and an
order history.

How it works:
- Accounts are ordinary WooCommerce customers (WooCommerce → Customers, Users).
- The storefront checks passwords through the mu-plugin, using the same REST API key.
  That key must have **Read/Write** permission.
- Sign-in sessions are WordPress session tokens (30 days), kept in an httpOnly
  cookie. Users → Edit user → **Log Out Everywhere Else** also signs a customer out
  of the storefront. Changing or resetting a password signs out every other device.
- **Login protection:** 5 wrong passwords for one account, or 20 from one IP,
  lock sign-in for 15 minutes. Sign-ups are limited to 5 per IP per hour; reset
  emails to 3 per account per hour. A password reset clears the account's lock.
- Staff accounts (anyone who can edit posts) can't sign in on the storefront.
  They use wp-admin.
- Guest orders placed before someone signs up are **not** linked to their new
  account. Emails aren't verified, so linking by email would let anyone see another
  person's orders by signing up with their address.

Emails: the reset email and WooCommerce's *New account* email are sent by
WordPress from shop.begoodweargood.com. If they land in spam or don't arrive, set up
SMTP (Hostinger email + an SMTP plugin such as *WP Mail SMTP*). Turn the welcome email
on/off at WooCommerce → Settings → Emails → *New account*.

---

## Updating the site

### Automatic (GitHub Actions → Hostinger API)

Every push to the **`deploy`** branch runs the *Deploy storefront* GitHub Action
(`.github/workflows/deploy.yml`). It runs on GitHub, so no one's computer has to be on:

1. **check**: typecheck and build. If this fails nothing is uploaded and the live
   site is untouched.
2. **deploy**: zips `web/` (tracked files only, so no `node_modules` or `.env`),
   uploads it to the existing Node.js app through the Hostinger API, starts a
   Hostinger build and waits for it. It then waits until
   `https://begoodweargood.com/version.txt` shows the new commit, so a green ✓ means
   the new version is actually serving. About 5–8 minutes in total.

This is the same as *Upload website files → Redeploy* in hPanel, so the app, its
domain and its environment variables stay as they are.

Work happens on `main`. To release:

```bash
git checkout main && git pull
git push origin main:deploy        # ship what's on main
```

Or, without a terminal: on GitHub open a pull request from `main` into `deploy` and
merge it. To redeploy the same code: GitHub → Actions → *Deploy storefront* →
**Run workflow** → branch `deploy`.

Watch it on GitHub → **Actions** (each run has a summary line). If the Hostinger
build fails, the run prints the end of Hostinger's build log, and the previous
version keeps serving. To roll back, revert the bad commit on `main` and push to
`deploy` again.

**Setup (once):**

1. **Hostinger API token.** The Hostinger account *owner* logs in (not through
   collaborator access) → hPanel → Profile → **API** → *New token*. Name it
   `github-deploy` and give it an expiry (e.g. 1 year; renew it before then). The
   token has the creator's access to the whole Hostinger account, so treat it like
   a password: paste it only into the GitHub secret below.
2. **GitHub secret.** The repo owner opens GitHub → repo **Settings → Secrets and
   variables → Actions → New repository secret**, sets Name `HOSTINGER_API_TOKEN`,
   pastes the token as the Value, and saves. Collaborators can't add secrets on a personal repo.
3. Push to `deploy` (or *Run workflow*) and watch the run.

Anyone with write access to the repo can change workflows, and so could use the
token. Only give write access to people you'd trust with the hosting account.

### Manual (zip upload)

From the repo root, after checking it builds (`cd web && npm ci && npm run build`):

```bash
python3 scripts/package-web.py
```

Upload `deploy/goodkarma-web.zip` to the Node.js app and redeploy. The zip skips
`node_modules`, `.next` and every `.env` file except `.env.example`.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| Products page says "New pieces are on their way" | Env vars missing/wrong, or no published products |
| Bag empties on every reload | Site not on https (cookie is `Secure`) |
| "Something went wrong" at checkout | Check the Node.js app's runtime logs; WooCommerce may be unreachable or a required field is missing |
| Product changes don't show | Webhook not active / secret mismatch (WooCommerce → Webhooks shows delivery logs), or CDN cache |
| `TurbopackInternalError … node process exited before we could connect to it` | Hostinger's build sandbox doesn't allow Turbopack's helper processes. The `build` script uses `next build --webpack` for this reason. Keep that flag |
| /account pages say *Accounts are not available right now* | The mu-plugin is missing or older than 1.1.0, or the REST API key is read-only. The Node.js app's runtime log shows the exact code (`rest_no_route` = plugin missing, `gk_forbidden` = key) |
| Customer says they're locked out | They tried a wrong password 5 times; it clears after 15 minutes, or at once if they reset their password |
| Deploy run fails with *Add the HOSTINGER_API_TOKEN repository secret* | The secret is missing or misnamed (setup step 2) |
| Deploy run fails with *401* or *can't see the begoodweargood.com website* | The token expired, was deleted, or was made on a different Hostinger account. Create a new one (setup step 1) and update the secret |
| Deploy run times out waiting for the site to serve the new commit | The Hostinger build finished but the app didn't restart on the new version. Check hPanel → the Node.js app → Deployments / runtime logs, and redeploy from there if needed |
| Build fails with out-of-memory | Retry the deploy; if it persists, build locally and contact Hostinger about Node.js build limits |
