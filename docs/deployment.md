# Deployment

The site is a static Astro garden. Cloudflare Pages builds from the
`philcunliffe/filco-website` GitHub repository. No server process, Worker
script, or separate deployment API token is needed.

## Build settings

- Repository: `philcunliffe/filco-website`
- Production branch: `main` (automatic deployments enabled)
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: repository root
- Node version: `.node-version`

A push to the production branch automatically builds and deploys. Pull
requests can be tested in Pages preview deployments. The initial deployment
is available at <https://filco-website.pages.dev>. The initial preview and the post-merge build both succeeded. Before publishing from another computer, pull the latest main branch with `git pull --ff-only`.

## Verify before switching domains

Check the Pages deployment matches the intended Git commit. Visit home,
About, representative garden notes, and the Weft privacy/terms pages. A
nonexistent page should return 404; notes with `publish: false` must not be
generated. Keep the old origin running until the deployed site is verified.

In the Pages project, add the existing `www.philcunliffe.dev` and
`philcunliffe.dev` custom domains from the same Cloudflare account. Save the
previous DNS records first, and do not modify unrelated DNS records,
including the Bluesky `_atproto` TXT record. Verify both HTTPS names serve
the correct Pages deployment before retiring the old GitHub push webhook.

## Rollback

Pages deployments retain previous versions: roll back in the Deployments
dashboard if a build is faulty. If the domain cutover fails, restore the
saved original DNS records and old origin. The old webhook and server may
be kept temporarily as a rollback path; disable only the website's webhook
after the new deployment and domain have been verified. Do not remove the
server or unrelated workflows.

## References

- [Cloudflare Pages Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/)
- [Build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/)
- [Custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/)
