# Email sign-ups, lead alerts, analytics and Search Console: setup

Everything is built and switched off until its setting exists. Settings live in the
GitHub repo under **Settings → Secrets and variables → Actions**. Variables are public
values that end up in the page; the one secret is the Buttondown API key.

| Setting | Kind | What it turns on |
|---|---|---|
| `BUTTONDOWN_USER` | variable | The Pro waitlist email form (Pro page, and after a quote is sent) |
| `CF_ANALYTICS_TOKEN` | variable | Cloudflare Web Analytics (cookieless page counts), and the privacy page line about it |
| `GOOGLE_SITE_VERIFICATION` | variable | The Search Console ownership tag |
| `BUTTONDOWN_TAGS` = `1` | variable | Tags on sign-ups, and the lead-alerts email form on Open jobs. Needs Buttondown's Tagging & segmentation add-on |
| `BUTTONDOWN_API_KEY` | secret | Lets the daily run send alert emails |
| `LEAD_ALERTS` = `on` | variable | The safety switch for sending alert emails |

After changing a setting, re-run the "Deploy Hard Hat Estimator" workflow (Actions tab → Run workflow) so the site picks it up.

## 1. Buttondown (Pro waitlist), free
1. Sign up at buttondown.com with the brand Gmail. The username you pick is in your newsletter's address, buttondown.com/<username>.
2. Settings → Subscribing: leave double opt-in on (people confirm by email).
3. Add the username as the `BUTTONDOWN_USER` variable.

The form posts straight to Buttondown in a new tab (Buttondown's rule for embedded forms), and the app then tells people to confirm by email. The Instagram DM option stays.

## 2. Cloudflare Web Analytics, free
1. Sign up at cloudflare.com, then Analytics & Logs → Web Analytics → Add a site.
2. Hostname: `grodt9866.github.io`. Pick the JavaScript snippet option (the site isn't on Cloudflare DNS).
3. Copy only the token from the snippet (`"token": "…"`) into the `CF_ANALYTICS_TOKEN` variable.

## 3. Google Search Console, free
1. search.google.com/search-console → Add property → **URL prefix** → `https://grodt9866.github.io/GRODT/`.
2. Verify with **HTML tag**. Copy only the `content="…"` value into the `GOOGLE_SITE_VERIFICATION` variable, re-run the deploy, then press Verify.
3. Sitemaps → submit `sitemap.xml`.

## 4. New-lead email alerts
How it works: the daily build compares each city's new list with the one live on the site.
Jobs that weren't there before get today's date as `seen`, and the daily run (about 6:17 a.m.
New York time) sends one email per city and trade with that day's new jobs, biggest first,
to subscribers tagged `lead-alerts` + `city-<id>` + `trade-<id>`. A code push during the
day marks new jobs `pending` instead, so the next daily run still emails them once.

Free right now, with no account: every city and trade has an Atom feed of new jobs at
`/data/leads/feeds/<city>.xml` and `/data/leads/feeds/<city>-<trade>.xml`, linked under
the alerts box on Open jobs. Any news reader or RSS-to-email app can follow them.

Email alerts need Buttondown's **Tagging & segmentation** add-on (free plan has no tags, and
without tags an alert can't be aimed at one trade and city). To switch them on:
1. Turn on the add-on in Buttondown billing.
2. Set the `BUTTONDOWN_TAGS` variable to `1` (the alert form appears and sign-ups get tags).
3. Buttondown → Settings → API → copy the key into the `BUTTONDOWN_API_KEY` secret.
4. Set the `LEAD_ALERTS` variable to `on`.

The first daily run creates any missing tags (`pro-waitlist`, `lead-alerts`, `city-…`, `trade-…`).
To check without sending: `node scripts/send-lead-alerts.mjs --dry-run` after `node scripts/lead-alerts.mjs`.
