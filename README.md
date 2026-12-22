# toddutterback.com

My personal site: essays, short notes, an about page, and a few small tools. The sentences are the pictures: each essay is introduced by its own best line, and the one color is highlighter yellow.

## At a glance

| | |
|---|---|
| **Live at** | https://toddutterback.com |
| **Runs on** | Cloudflare Pages (static site plus two small Functions) |
| **Code** | github.com/toddutterback/todd-utterback-astro (public) |
| **Built with** | Astro 5, TypeScript, one stylesheet |
| **Data** | None stored here. Pushup sets go to a Google Sheet through an Apps Script webhook. |
| **Deploys** | Automatically on every push to `main` |
| **Status** | Live; I add essays now and then |

## What's on it

| Page | What's there |
|---|---|
| `/` | Short intro, recent essays and notes, projects |
| `/about` | About me |
| `/thoughts` | Every essay and note, newest first; each essay has its own page |
| `/notes/<slug>` | One short note |
| `/projects` | Projects |
| `/projects/moon-wifi` | "Is my WiFi faster than the Moon's?" speed test |
| `/projects/octathlon` | Fitness Octathlon scorer |
| `/pushup-counter` | Pushup counter (passcode, or try the demo) |
| `/og/<slug>.png` | Share cards for LinkedIn and elsewhere, made at build time |
| `/api/health`, `/api/pushups` | Cloudflare Pages Functions |

Unknown paths redirect home.

## Making a change

**Add an essay:** create `src/content/thoughts/<slug>.md`:

```md
---
title: The Efficiency Bargain
description: What we're trading when we trade for speed
line: "It didn't disappear. It moved."
publishedAt: 2026-04-06
---
```

`line` is the essay's best sentence, copied exactly from its text. It introduces the essay on the home page, is highlighted where it appears, and goes on the share card. If it doesn't match the text, the build stops and says so. Leave it out and the title is used instead.

**Add a note:** create `src/content/notes/<slug>.md` with only a date. It's shown whole on the home page.

```md
---
publishedAt: 2026-04-06
---

A sentence or two.
```

**Drafts:** add `draft: true` to either. Drafts show up in `npm run dev` with a "Draft" label and are left out of the live site.

**Anything else:**

```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # check it builds before pushing
git push           # Cloudflare deploys main in a minute or two
```

Check a deploy in the Cloudflare dashboard: Pages project → Deployments.

**Pushup counter settings** are Cloudflare Pages environment variables: `PUSHUP_WEBHOOK_URL` and `PUSHUP_PASSCODE`. The Apps Script checks the same passcode, so change it in both places, then redeploy. Nothing is needed for local dev: `npm run dev` uses the live Function, so a set saved there is a real one.

## Where things live

| Thing | Location |
|---|---|
| Essays | `src/content/thoughts/*.md` |
| Notes | `src/content/notes/*.md` |
| Colors, type, all shared styles | `src/styles/site.css` |
| Projects list | `src/lib/projects.ts` |
| Highlights the line in an essay | `src/lib/markLine.ts` |
| Share card template | `src/pages/og/[card].png.ts` |
| Pages Functions | `functions/api/` |

## Decisions

- **Astro, deployed as a static site.** Fast, cheap, nothing to keep running. The two Functions are the only server code.
- **Words, not pictures.** The site used to paint a Seurat-style scene for every essay. It was about a painter, and it made posting harder. Now an essay needs one good sentence. The old version is in git, up to commit `b447cfa`.
- **One color.** Yellow is only ever a background, never text, so it stays readable.
- **One typeface, self-hosted.** Everything is set in Familjen Grotesk, which comes from an npm package, so nothing loads from Google.
- **Pushups go to a Google Sheet.** The Function checks the passcode and forwards each set to an Apps Script webhook. The page itself never contains the passcode or the URL.
- **The repo is public.** No secrets are committed. Never put one in a `PUBLIC_` variable: Astro copies those into the page.
