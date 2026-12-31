# Checkout and email

The edge functions live in `supabase/functions/<name>/index.ts`, with shared code in `supabase/functions/_shared/`. A merge to `main` deploys each one that changed, and `supabase/config.toml` holds its `verify_jwt`. Their folder names are URLs that pg_cron, Stripe, Resend and sent mail already call, so never rename them.

## Prices and orders

- The browser never decides a price. `create-checkout` checks every line against its own price map and refuses an unknown product or a price that doesn't match.
- Promo codes are read and spent with the service role, so the browser can't mint one or mark one unused.
- One code sits on one payable checkout at a time. Opening a checkout with a code expires any older one opened with it, and is refused if one was already paid or its payment is still settling. A payment that failed frees the code (`_shared/services/checkout/PromoHoldService.ts`).
- Stripe's notice never reaches this project: the `stripe-webhook` endpoint listens to connected accounts, and these checkouts are the platform's. So the site asks Stripe itself, on two paths that share `_shared/services/checkout/CheckoutService.ts`:
  - The success page posts the session to `checkout-complete` (`_shared/services/checkout/CheckoutCompleteService.ts`) as soon as the buyer lands back. It checks with Stripe that the session is paid, writes the order dated when they paid, spends the promo code and sends the confirmation.
  - For a buyer who never lands back, `email-sweep` looks up every open checkout every 30 seconds and does the same.
- Both paths are keyed on the session, so an order is written and confirmed once, whichever gets there first. If `checkout-complete` can't be reached, the page writes the order from the cart it kept for that session (`src/services/checkout/PendingPurchaseService.js`).
- Checkouts stay open one hour, not Stripe's default day, so a reminder can still go out the same afternoon.
- To recover paid sales from before checkouts were tracked, call `email-sweep` with `{"recoverSessions": ["cs_live_…"], "dryRun": true}` to see the rows, then again without `dryRun` to write them. It only takes paid sessions that returned to this site.

## Sweeps and confirmations

- `pg_cron` posts to `email-sweep` on two clocks. Every 30 seconds: settle open checkouts with Stripe and confirm new orders. Every 15 minutes: the same, plus any cart reminders, cart offers and come-back emails that are due.
- Each send writes `email_log` first, and its unique `(kind, ref)` stops the next sweep from sending it twice. Failed sends are retried by later sweeps, three times at most.
- A send still claimed after ten minutes was cut off midway, or its receipt may have gone out without being logged. The sweep hands a receipt or reminder back for another try. An email with a discount code counts as given up instead, because a retry would mint a second code. The sweep's answer counts both under `cutOff`.
- Every try of one `email_log` row goes out under one `Idempotency-Key`, the row's id. Resend keeps a key for 24 hours and doesn't mail it twice.
- Only a clear refusal from Resend withdraws a new discount code. When the mail may have gone out, the code keeps working: the sweep asks again at once and then raises it, and a visitor who signs up again is sent the same code.
- Every order gets one confirmation, usually from `checkout-complete`. The sweep confirms any order from the last day that has none, at any hour and even if the buyer unsubscribed, because it is a receipt, not marketing.
- Confirmations stay off until the function's `ORDER_CONFIRMATIONS` secret is `on`. A test that names an account and an inbox (`onlyUserId` with `deliverTo`) runs either way, and so does `orderId`, which confirms one order at any age. `dryRun` reports what a sweep would save and send, and writes nothing.
- Discount codes are minted in `_shared/services/checkout/PromoCodeService.ts`. Templates are in `_shared/utils/emails/MailTemplateUtility.ts`, sending in `_shared/services/emails/MailService.ts`, order rows in `_shared/utils/orders/OrderUtility.ts`.

## Sign-up offer

- The dialog asks a new visitor for their email two seconds after the page settles, on public pages only, and loads as its own chunk. Closing it snoozes it for two weeks in that browser; signing up ends it.
- `email-offer` mails a single-use 10% code good for 30 days. One inbox gets one code ever: the send is claimed in `email_log` under the inbox, with the `+tag` and Gmail's dots dropped. Each network gets five sign-ups an hour.
- The address goes in `email_subscribers`, linked to the account with the same address if there is one. With no account yet, the code is bound to the address, and the first account with that address to put it on its cart claims it (`claim_offer_code`). After that `create-checkout` prices it like any other code.
- `{"email": "…", "dryRun": true}` checks an address and renders the email without reading, writing or sending anything.

## Unsubscribe and inbound mail

- Unsubscribing takes a per-account or per-sign-up token from the one-click header or the `/unsubscribe` page, and leaving either list leaves both.
- A `GET` to `email-unsubscribe` only redirects. Mail scanners follow links, so acting on `GET` would unsubscribe people who never asked.
- The domain's MX points at Resend, and `email-inbound` forwards everything to the track's Gmail with the sender on Reply-To. Mail from the domain's own addresses is never forwarded, so nothing loops.
