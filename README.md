# Portfolio Blog

A blog built from the [MUI Material "Blog" template](https://mui.com/material-ui/getting-started/templates/blog/) (v9.6.0). You write posts in **Sanity Studio**, and the site reads them from a local **SQLite** database.

## How the pieces fit together

```
 You write here               Copied into                 Visitors see
┌───────────────────┐  sync  ┌────────────────────┐ read ┌──────────────────────┐
│ Sanity Studio     │ ─────▶ │ SQLite             │ ───▶ │ Next.js website      │
│ localhost:3000/   │        │ data/blog.db       │      │ (MUI blog template)  │
│ studio            │        │                    │      │                      │
└───────────────────┘        └────────────────────┘      └──────────────────────┘
```

- **Sanity** is the content editor (the CMS). Your posts, images, categories, tags and authors live in Sanity's cloud. Its editing app, Sanity Studio, runs inside this site at `/studio`.
- **SQLite** is a single database file (`data/blog.db`). The website only reads from this file, so pages stay fast and keep working even if Sanity can't be reached.
- **The sync** copies everything that's *published* in Sanity into SQLite. It runs:
  - automatically before `npm run dev` and `npm run build`,
  - automatically **while `npm run dev` is running**: publish in the Studio, wait a second, then reload the page,
  - whenever you publish in the Studio, if you set up the webhook (below),
  - whenever you run `npm run sync`.

Until you connect Sanity, SQLite holds the template's demo posts, so the site works right away.

## Getting started

You need [Node.js](https://nodejs.org) 20.9 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000.

## Pages

| URL | What it is |
| --- | --- |
| `/` | Blog home: a card grid (two rows of 2, then a row of 3), then a "Related work" list. Posts are in chronological order, oldest first |
| `/blog/your-post-slug` | **Post page**: the same category/search/RSS bar as the home page, then the masthead (category, title, summary, cover image), the article, its tags, and "Related work" suggestions |
| `/category/design` | The home layout filtered to one category (the category chips link here) |
| `/tag/ux` | The home layout filtered to one tag (tag chips on post pages link here) |
| `/search?q=…` | Search results. Searching from a post page lands here; on listing pages the search filters as you type |
| `/rss.xml` | RSS feed (not linked on the page, but feed readers can still find it) |
| `/studio` | Sanity Studio, where you write posts |

**Featured posts:** posts with **Featured** switched on in Sanity fill the card grid at the top first. The grid is then topped up in date order (oldest first), and everything else goes under "Related work". To reorder posts, change their **Published at** date.

## Connecting Sanity

1. **Create a Sanity project.** In this folder, run:

   ```bash
   npx sanity@latest init --env .env.local
   ```

   Log in or sign up, choose **Create new project**, and use the `production` dataset. This writes your project ID into `.env.local`. If it offers to add files or install packages, say no: everything is already set up.

2. **Allow the Studio to talk to Sanity.** Go to [sanity.io/manage](https://www.sanity.io/manage) → your project → **API** → **CORS origins**, and add `http://localhost:3000` with **Allow credentials** ticked. Later, add your live site's address the same way.

3. **Optional: start with the demo posts.** On the same **API** page, create a token with **Editor** permissions and paste it into `.env.local`:

   ```
   SANITY_API_WRITE_TOKEN=sk...
   ```

   Then copy the demo posts, with their images, into Sanity:

   ```bash
   npm run sanity:import-demo
   ```

4. **Restart `npm run dev`** and open http://localhost:3000/studio. Edit or write a post and click **Publish**, then run:

   ```bash
   npm run sync
   ```

   While `npm run dev` is running, it syncs on its own within a second or two of publishing (you'll see `✓ [sanity] Synced…` in the terminal), so you only need to reload the page. Drafts don't sync until you click **Publish**.

> If Sanity has **no** published posts yet, the sync keeps the demo posts instead of emptying your site. Run `npm run sync -- --force` to sync anyway.

See `.env.example` for every setting.

### Publish without running a command (webhook)

Once the site is online, Sanity can tell it to sync every time you publish:

1. Put a long random string in your server's environment as `SANITY_WEBHOOK_SECRET`.
2. In [sanity.io/manage](https://www.sanity.io/manage) → **API** → **Webhooks** → **Create webhook**:
   - **URL:** `https://your-site.com/api/sync`
   - **Dataset:** `production`
   - **Trigger on:** Create, Update, Delete
   - **HTTP method:** POST
   - **Secret:** the same string as `SANITY_WEBHOOK_SECRET`

Your site then updates within a few seconds of each publish.

## Videos

An optional field on each post in the Studio:

- **YouTube video**: paste a YouTube link. The post page then shows the video's thumbnail with a play button in place of the cover image, and the video plays right there when clicked. If the post has no cover image, its card uses the video thumbnail too.

To put more videos inside a post, click **+** in the body editor and choose **YouTube video**.

## Buttons linking to your work

To add buttons anywhere in a post, such as "View live site" or "See the full case study", click **+** in the body editor and choose **Buttons**. Add as many buttons as you like to one row: they're shown two per row (one per row on phones). Each button needs a label and a link. Links to other sites open in a new tab; links to pages on this site (starting with `/`) don't.

Images can link to your work too. The **Cover image** and every image inside a post body have an optional **Link** field (click the image in the Studio to see it). When it's filled in, clicking the image on the post page opens that address, with the same new-tab rule as the buttons.

## Work experience, education and résumé PDF

The **Work experience**, **Objective**, **Education** and **Summary of qualifications** sections at the bottom of the home page, and the **Download Résumé** button, come from the **Résumé** document in the Studio:

1. Open http://localhost:3000/studio and click **Résumé**, the first item in the content list.
2. The first time, it's pre-filled with the text already on the site. Edit, add or drag jobs to reorder them. Work experience is shown in two columns, filled left to right, row by row.
3. Upload your PDF in **Résumé PDF**. The button shows its size automatically, e.g. "Download Résumé (274 kB PDF)".
   Or, to use a PDF hosted elsewhere, paste its address in **Résumé PDF link** instead. The link wins if both are filled in; it opens the PDF in a new tab, and the button reads "Download Résumé (PDF)".
4. Click **Publish**.

Until the Résumé document is published, the site shows the built-in text from `src/lib/profile-defaults.ts`, without a download button.

## Search engines and analytics

- **Title, description and keywords** are set in `src/lib/site.ts` (`title`, `seoDescription`, `keywords`, `jobTitles`, `alternateNames`, `location`). The home page also tells search engines who you are with structured data built from those fields.
- **Sitemap and robots.txt** are generated at `/sitemap.xml` and `/robots.txt`, listing every post, category and tag. Submit `https://<your-domain>/sitemap.xml` in Google Search Console.
- **Google Analytics 4** uses the `gaId` in `src/lib/site.ts`. It loads only on the live site, not while you run `npm run dev`, and never in the Studio. Set `gaId` to `''` to turn it off.
- **Your domain** for links in previews and search results comes from Vercel automatically. To use a different one, set `NEXT_PUBLIC_SITE_URL`.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Run the site locally at http://localhost:3000 |
| `npm run build` | Sync, then build the site for production |
| `npm start` | Run the production build |
| `npm run sync` | Copy published content from Sanity into SQLite |
| `npm run db:seed` | Reset SQLite to the demo posts |
| `npm run sanity:import-demo` | Copy the demo posts into Sanity |

## Where things are

```
src/
  app/                     Pages (Next.js "App Router": one folder per URL)
    (site)/                Everything that uses the blog design
      page.tsx             Home
      blog/[slug]/         Post page
      category/[slug]/     Category page
      tag/[slug]/          Tag page
      search/              Search page
    rss.xml/               RSS feed
    api/sync/              Webhook Sanity calls on publish
    studio/                Sanity Studio
  blog/                    The MUI template's blog components (now data-driven)
    components/            MainContent, Latest, Footer, FilterBar, …
    post/                  PostMasthead and PostBody (the post page)
  shared-theme/            The MUI template's theme, unchanged
  lib/
    site.ts                Name, tagline, page title, search keywords, analytics ID and URL: edit these
    db.ts                  SQLite tables, reading and writing
    sync.ts                Sanity → SQLite sync
    seed-data.ts           Demo posts
  sanity/schemaTypes/      Fields you see in the Studio (post, category, tag, author)
scripts/                   The command-line scripts above
sanity.config.ts           Studio settings
```

**Common edits:**
- **Name, tagline, page title, search keywords, analytics ID and URL:** `src/lib/site.ts`
- **Footer links and newsletter box:** `src/blog/components/Footer.tsx`
- **Colors and fonts:** `src/shared-theme/themePrimitives.ts`
- **Light mode only:** the site always uses the light color scheme. The dark scheme is still defined in `src/shared-theme/themePrimitives.ts` if you ever want it back.
- **A new field in the Studio** (e.g. "subtitle"): add it in `src/sanity/schemaTypes/post.ts`, add it to the query in `src/lib/sync.ts`, add a column in `src/lib/db.ts`, then show it in a component.

## Hosting

The site writes to the SQLite file when it syncs, so it needs a host with a **persistent disk**: a small VPS, [Render](https://render.com) or [Railway](https://railway.app) with a volume, or [Fly.io](https://fly.io). Point `SQLITE_PATH` at the disk.

### Vercel

On Vercel the database is built into each deploy: the build copies your content from Sanity into SQLite, and the live site only reads it. Publishing in Sanity starts a new deploy, and the change is live once that finishes (about a minute).

One-time setup:

1. **Sanity settings.** In Vercel → your project → **Settings → Environment Variables**, add `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET` with the values from your `.env.local`. Without them the build stops with an error, so your live site is never replaced by the demo posts.
2. **Deploy Hook.** In Vercel → **Settings → Git → Deploy Hooks**, create a hook (any name) for the branch your live site deploys from, and copy its URL.
3. **Sanity webhook.** In [sanity.io/manage](https://www.sanity.io/manage) → your project → **API → Webhooks → Create webhook**:
   - **URL:** the Deploy Hook URL from step 2
   - **Dataset:** `production`
   - **Trigger on:** Create, Update, Delete
   - **HTTP method:** POST
   - Leave **drafts** off, so only publishing starts a deploy.

The `/api/sync` webhook described above is for hosts with a disk; on Vercel it answers with an error explaining to use the Deploy Hook instead. If Sanity can't be reached during a build, that deploy fails and the previous one stays live.

### Old petebunke.com addresses (assets.petebunke.com)

Your files and old pages live on your cPanel hosting at `assets.petebunke.com`. Any address this site doesn't have itself is fetched from there, while the address bar keeps showing petebunke.com. So `petebunke.com/assets/intel-digital-readiness.pdf` and `petebunke.com/ucremail/` keep working after the domain moves to Vercel.

- The site's own pages always come first; only addresses that would otherwise be "not found" go to the assets server.
- Folders get a trailing slash (`/ucremail` becomes `/ucremail/`), because old pages load their images and CSS relative to the folder.
- The rule is in `next.config.ts` (files) and `src/proxy.ts` (folders). To use a different assets server, change the address in both.
- To take an old page down, delete it from the assets folder; its address then shows "not found".

## Notes

- Built on Next.js 16 with Cache Components. Pages are prebuilt and cached; a sync through `/api/sync` refreshes them, and they also refresh on their own at least hourly.
- Posts only show once their **Published at** date has passed, and only after the next sync.
- The template lists `markdown-to-jsx` as a dependency, but the blog template doesn't use it. Post bodies use Sanity's rich text instead, so it isn't installed.

## Site icon (favicon)

The "PB" icon comes in every size browsers and phones ask for:

| File | Used for |
| --- | --- |
| `src/app/favicon.ico` | Browser tabs in older browsers (16, 32 and 48px in one file) |
| `src/app/icon.svg` | Browser tabs in modern browsers (sharp at any size) |
| `src/app/apple-icon.png` | iPhone/iPad home screen (180px, square; iOS rounds the corners) |
| `public/icon-192.png`, `public/icon-512.png` | Android home screen, installing the site as an app |
| `public/icon-maskable-512.png` | Android, when it crops icons into circles or other shapes |
| `src/app/manifest.ts` | Lists the Android icons (served as `/manifest.webmanifest`) |

Next.js adds the `<link>` tags to every page automatically. To change the icon, replace these files with new ones of the same names and sizes.
