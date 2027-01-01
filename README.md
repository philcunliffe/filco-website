# philcunliffe.dev

Phil Cunliffe's personal website and digital garden. It is a static site built
with [Astro](https://astro.build) 5: the build turns Markdown notes into plain
HTML files.

Live at <https://www.philcunliffe.dev>.

## Run it on your computer

You need Node.js. The version is in `.node-version`.

```bash
npm ci             # install the exact packages in package-lock.json
npm run dev        # work on the site at http://localhost:4321
npm run build      # make the finished site in dist/
npm run preview    # look at the finished site
```

## Where things are

| Path                               | What it is                                             |
| ---------------------------------- | ------------------------------------------------------ |
| `src/pages/index.astro`            | Home page                                              |
| `src/pages/about.astro`            | About Me page                                          |
| `src/pages/garden/[...slug].astro` | Makes one page per garden note                         |
| `src/content/garden/`              | The notes, as Markdown files                           |
| `src/layouts/`, `src/components/`  | Shared page parts                                      |
| `src/styles/global.css`            | Colors, fonts and spacing                              |
| `public/`                          | Files copied to the site as they are, such as the icon |
| `wrangler.jsonc`                   | Cloudflare settings                                    |

## Put it online

See [docs/deployment.md](docs/deployment.md) for Cloudflare setup, the move off
the old home server, and how to undo it.
