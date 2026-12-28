# The website's own editor

Everything runs in one place: the website, its database (PostgreSQL) and its photos. No outside content service is used.

## Using it
1. Open `/admin` and sign in. The website opens inside it.
2. Click a text or a photo to change it. On a computer, drag photos, project sections, facts, questions, awards and people
   on the page to move them. Everything, the home page's sections too, can also be moved in the list beside the page. Every change is kept as a draft at once.
   Pointing at an item shows a small bar: earlier, later, add below, take out. "Undo" puts a move or a removal back.
   **A new project:** "+ Add a project" on Our Work. "Like the other projects" lays out the usual page with orange boxes to fill in; empty
   boxes are never shown to visitors. "My own design" is built from parts. "Change how this page looks" switches between the two later.
   In Our Work, drag a project to its place. A project put among the highlighted ones becomes highlighted, and the other way round.
3. Visitors see nothing until you press **Publish**. "Take back changes" and "Earlier versions" undo things. What was removed waits
   in "Removed things".
4. "Address, Google and sharing" holds the page's address, its search texts and its sharing picture. A changed address of a project, article or
   job forwards the old link by itself, in English and Arabic. The addresses of the main pages are fixed.
5. "Company details for Google and AI" holds what search engines and AI tools read about the firm.

Two roles: **Can edit** changes and publishes everything. **Administrator** also invites and removes people, downloads backups
and may put embedded code (such as a video) into an article.

A photo is kept exactly as it was uploaded. Visitors get a WebP copy of it (quality 90, at most 3840 pixels wide).

**A lost password:** an administrator makes a new sign-in link in "People who can edit". If the only administrator lost it, run
`node scripts/new-sign-in-link.mjs <email>` on the server (SSH).

## Settings of the server
| Name | What it is |
|---|---|
| `DATABASE_URL` | the PostgreSQL database, `postgresql://user:password@host:5432/name` |
| `MEDIA_DIR` | a folder for uploaded photos **outside** the folder the website is deployed to, or a new version of the site deletes them |
| `ADMIN_SETUP_KEY` | a long random text (20 characters or more), used once to make the first administrator. Remove it afterwards |
| `SITE_ORIGIN` | `https://www.dao-badran.com` (more than one: separate with commas). Changes are accepted from there only |
| `BUILD_CPUS` | `1` if the server stops the build for using too many processes |

Never write these into the repository: it is public.

## Where it runs
`main` is built by Netlify and by SiteGround. On Netlify there is no database: the website shows `content/seed.ndjson` and `/admin` says
that the editor is not switched on. What is published in `/admin` lives in the database of the server only, never in this repository.

## SiteGround, step by step
Read on SiteGround's own pages on 28 Dec 2026: every plan runs Node.js Projects (StartUp 1, GrowBig 5, GoGeek 10), PostgreSQL is made in
Site Tools, a new project starts on a free temporary address, and each push to the chosen branch is built and put online by itself.
1. Client Area > Websites > Node.js Projects > New Project. Choose GitHub, this repository, branch `main`, Node.js 22.
   Build: `npm run build`. Start: `npm start` (it listens on the `PORT` the server gives).
2. Site Tools of the new project: make a PostgreSQL database and a user with all rights to it. In the File Manager make a folder for the
   photos outside the folder of the website.
3. Deployment Options, environment variables: `DATABASE_URL`, `MEDIA_DIR`, `ADMIN_SETUP_KEY`, `BUILD_CPUS` = `1` (builds there may use about
   80 processes) and `SITE_ORIGIN` = the temporary address and `https://www.dao-badran.com`, with a comma between. Deploy again.
4. Open `/admin` on the temporary address, enter the setup key, your email and a password. The database fills itself with today's content.
   Then delete `ADMIN_SETUP_KEY`.
5. "People who can edit": invite the others. Each link works once, for 3 days; send it to that person only.
6. Try a change and a photo, publish, deploy once more, and check that both are still there.
7. Only then point the domain (`www`, no `www`, and `ar`) to it. See `docs/seo/LAUNCH.md`.

Not tried on SiteGround yet:
- the build there under its limit of processes (it is built on SiteGround, not here: photos are handled by a part that differs
  between Windows and SiteGround's Linux);
- the largest upload it lets through;
- whether it passes on each visitor's own address (`X-Forwarded-For`). If not, everyone shares one count of wrong sign-ins from one place
  (60 in 15 minutes);
- more than one copy of the site running at once (a copy that did not get the publish shows it within 10 minutes).

## Backups
"Download a backup" holds all entries, drafts, earlier versions and photos, but no passwords. `scripts/restore-backup.mjs` puts it back.
SiteGround's own daily backup covers the database and the folders.

## For the developer
- The orange boxes: `src/lib/ghost.ts`, used in `projectHtml.ts` only while `cms().guide` is on (the editor's own view).
- Forms: `src/lib/admin/schema.mjs`. Every save is checked against them in `check.ts`.
- On this computer: set `DATABASE_URL` in `.env.local`; without it the site shows `content/seed.ndjson` and `/admin` says so.
- Pages are made on their first visit and kept until the next publish. `PRERENDER=1` makes them all during the build (for checks).
