# Deployment

**Status: prepared, not live.** The site is still served by the old home server
(Turbo) until the cutover below is done.

## The choice: Cloudflare Workers static assets

|                                        | Workers Builds + static assets (chosen) | Pages                           |
| -------------------------------------- | --------------------------------------- | ------------------------------- |
| Builds from GitHub                     | Yes                                     | Yes                             |
| Free static file requests              | Yes                                     | Yes                             |
| Cloudflare's guide for new Astro sites | Points here                             | Sends you to the Workers guide  |
| Can go live without DNS edits          | Yes, with a Worker Route                | No, it needs its own DNS record |

There is no server code. Cloudflare only serves the files in `dist/`.
Settings are in `wrangler.jsonc`.

## How it works today

1. A push to GitHub calls webhook `510373208` (name `web`, `push` events only).
2. The webhook calls an n8n workflow on the home server.
3. The workflow is believed to pull, build and copy the site to an nginx folder.
   Check the workflow itself before you retire it.
4. Cloudflare DNS is proxied, so visitors reach nginx through Cloudflare. Both
   `philcunliffe.dev` and `www.philcunliffe.dev` return the site over HTTPS.

**GitHub sends push events for every branch.** Pushing any branch calls n8n. Check
which branch the workflow builds before you push a preview branch.

## Step 1: Preview (no push, no DNS change)

From this branch:

```bash
npm ci
npm run build
npx wrangler@latest login
npx wrangler@latest deploy
```

This gives a public `filco-website.<account>.workers.dev` address. It does not
touch philcunliffe.dev. Check:

- `/`, `/about/` and a few garden notes load on desktop and phone.
- `/about` goes to `/about/`.
- `/not-a-real-page` shows "Page not found" with status 404.

## Step 2: Merge and connect GitHub

1. Merge to `main`. Leave the old webhook on, so the old server also gets the new
   version. That keeps it useful as a backup.
2. In Cloudflare, open the `filco-website` Worker, then **Settings > Builds**, and
   connect `philcunliffe/filco-website`.

   | Setting           | Value                 |
   | ----------------- | --------------------- |
   | Production branch | `main`                |
   | Build command     | `npm run build`       |
   | Deploy command    | `npx wrangler deploy` |
   | Root directory    | `/`                   |

3. Make sure one build from `main` passes, then repeat the Step 1 checks.

## Step 3: Cutover (no DNS change)

First, write down the current DNS records for `@` and `www`: type, value and proxy
setting. Leave every record alone. In particular, the `_atproto` TXT record proves
the Bluesky handle.

Add this to `wrangler.jsonc` and push to `main`:

```jsonc
"routes": [
  { "pattern": "www.philcunliffe.dev/*", "zone_name": "philcunliffe.dev" },
  { "pattern": "philcunliffe.dev/*", "zone_name": "philcunliffe.dev" }
]
```

A route puts the Worker in front of the old server. The DNS records and the HTTPS
certificate stay as they are. Then check:

```bash
curl -sI https://www.philcunliffe.dev/about/   # 200, and no x-served-by header
curl -sI https://philcunliffe.dev/about/       # 200, and no x-served-by header
curl -sI https://www.philcunliffe.dev/nope     # 404
curl -sI http://www.philcunliffe.dev/          # 301 to https
```

The old server adds `x-served-by`, so a missing header means Cloudflare answered.

## Undo the cutover

1. In Cloudflare, delete the two routes from the Worker. Traffic should go back to
   the old server, because its DNS records never changed.
2. Revert the `routes` commit too, or the next deploy will add them again.
3. Run the checks again. `x-served-by` should be back.

For a bad page rather than a bad move, use the Worker's **Deployments** page to roll
back to an earlier version.

## Step 4: Retire the old server

Wait about a week with no problems. Keep this order:

1. Turn off (do not delete) GitHub webhook `510373208` under **Settings > Webhooks**.
2. Turn off the n8n workflow.
3. Swap the routes for Worker **Custom Domains** on both names. This step does change
   DNS: an existing CNAME on a name must be removed first, so plan for a short gap.
   Until this is done, the DNS records for the old server must stay.
4. Remove the old nginx site, then delete the webhook.

To undo after this point, put back the DNS records you wrote down, then turn the
workflow and the webhook back on.

## Cloudflare docs

Checked 2026-12-31.

- [Astro on Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/astro/)
- [Workers Builds settings](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)
- [Routes](https://developers.cloudflare.com/workers/configuration/routing/routes/)
- [Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)
- [Moving from Pages to Workers](https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/)
