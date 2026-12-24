# Nikhaar: agent rules, map and progress

Read this first, then open only the files your task touches.

## Rules

1. **Commit and push to `origin/main` after every change**, without waiting to be asked.
2. **No co-author.** No `Co-Authored-By` line or any other co-author or tool attribution in commits.
3. Add an entry to "Progress" below with every change, and keep "Still to do" current.
4. Keep `noindex` (the owner removed the on-page "Sample website" banner). No real business's name, prices or photos, no invented
   reviews or ratings. No online payment.
5. This repository is public: no lead data, no secrets.
6. Respect `prefers-reduced-motion`. Keep the page free of sideways scroll from 320px to 2560px.
7. Content width is at most 1550px (`wrap` in `src/index.css`).

## Goal

A frontend-only sample website for salons and beauty parlours, shown to owners in Bokaro Steel City to sell them a website.
English. No backend.

- Live: https://aman-0402.github.io/Nikhaar/
- Code: https://github.com/Aman-0402/Nikhaar
- Stack: React 19, TypeScript, Vite 8, Tailwind CSS 4, lucide-react, Lenis (smooth scroll).

## Pages

Separate HTML files, built by Vite (`build.rollupOptions.input` in `vite.config.ts`). Links between pages are normal links.

| URL | Page | Holds |
|---|---|---|
| `/` | Home | Hero with 3D object, photo strip, highlights, steps, closing band |
| `/services/` | Main | Services and bridal |
| `/about/` | About | Story, photo, FAQ |
| `/gallery/` | Gallery | Photo wall |
| `/contact/` | Contact | Hours, address, map link, WhatsApp |

To add a page: copy a `<slug>/index.html`, set `data-page`, add it to `input` in `vite.config.ts`, add it to `NAV` and `App`.

## What the site has

- Service menu in three groups with add and remove, running total and time
- Appointment form that sends on WhatsApp
- Three bridal packages
- Visit section and phone action bar

## File map

| File | What it holds |
|---|---|
| `src/site.ts` | Name, phone, address, hours, prices, "Website by" line. Start here to adapt it for a client. |
| `src/App.tsx` | All four pages (home, services, about, contact) plus the shared header, footer and phone bar. `page` decides which one renders. |
| `src/nav.ts` | `page` (read from `data-page` on the html element) and `href()` for links that work under the base path |
| `index.html`, `services/index.html`, `about/index.html`, `contact/index.html` | One real HTML file per page, each with its own title and `data-page`. All load the same script. |
| `src/logic.js` | chosen services, totals, booking message. Tested in `test/`. |
| `src/fx.tsx` | Scroll reveal, card tilt, smooth scroll, headline words, photo strip, photo placeholder |
| `src/fx.css` | Shared animations and reduced-motion switch-off |
| `src/cards.tsx` | Home service cards that turn over, and the Contact cards |
| `src/sections.tsx` | How-it-works steps, questions and closing band |
| `src/Loader.tsx`, `src/intro.css` | The opening, once per visit: a woman is made ready in four steps (cleanse, style, colour, glow) drawn in SVG and CSS, about 4.7 s, starts at once and downloads nothing (no Three.js); Skip button; `?intro` replays it |
| `src/looks.tsx` | Facts strip under the hero and the "Looks we love" photo bento (CSS `.facts`, `.looks` in `src/fx.css`) |
| `src/Hero3D.tsx`, `src/wants3d.ts` | 3D object in the hero, loaded on demand |
| `src/index.css` | Theme colours, fonts, buttons |
| `public/photos/` | bridal1-3, hair, hands, hero, s1-s6, skin, plus henna, polish, nails, mint, braid, mehendi (webp) |
| `PHOTOS.md` | Source and licence of every photo |
| `vite.config.ts` | Base path `/Nikhaar/` and the Content Security Policy added at build |
| `.github/workflows/pages.yml` | Test, type check, build and deploy on every push |

## Commands

`npm run dev` (port 5184), `npm test`, `npm run check`, `npm run build`.

If a deploy fails with "Fetching artifact metadata failed", re-run it: `gh run rerun <run id>`.

## Progress

- 2026-12-22: redesign. New instant opening (the 3D mirror and its Three.js download are gone from the loader; the hero still has its 3D mirror on wide screens), bigger type (root size 106%) and a larger hero title, a facts strip under the hero (replaces the counters), a "Looks we love" photo bento with six stand-in photos (new CC0 mehendi, bridal hand, manicure, nail and braid photos; credits in `PHOTOS.md`), photo-led service groups, mehendi on the bridal card and About, and a longer gallery.
- 2026-12-22: `recover.ts` (a build plugin) adds `recover.js` to every page: if a script or stylesheet of the site 404s after a deploy (old cached HTML), the page reloads once by itself instead of staying blank.
- Phone fix: the turning service cards on Home showed mirrored price lists on iPhone Safari; the side that is away is now hidden as well (`src/fx.css`).
- 2026-12-22: Retina and other high-density screens: the 3D canvases were drawn too big (zoomed and pushed to the bottom right, loading screen included). They now fit their boxes.
- 2026-12-21: Phone header. The row of page links that slid off the screen is gone. Below 768px one menu button opens a panel with every page, the opening hours, Call and WhatsApp (`src/PhoneMenu.tsx`, `src/menu.css`; page names, icons and hints are listed in `PhoneMenu.tsx`).
- 2026-12-20: phones get a light SVG and CSS intro instead of the 3D one, for speed.
- 2026-12-19: Page pass. Home service cards turn over to show prices (`src/cards.tsx`); step boxes have a thin full border; About gained "What a visit is like" and a closing band; Contact is three cards with an open-now line and ready-made WhatsApp questions; Gallery shows two columns on phones; long page titles now wrap on phones instead of being cut off; Services no longer repeats its heading.
- 2026-12-19: Home hero: the mirror now shows a face, with a pearl rim and a moving glint, instead of flat grey glass. On phones the words sit on a plain wash with a round framed face below them.
- 2026-12-19: 3D intro (`src/Loader.tsx`, `src/loader3d.ts`): a hand mirror turns round, the fog is wiped off to show the name, and the page opens through the glass. About 4 seconds, once per visit, with a Skip button; off with reduced motion or without WebGL2. `?intro` replays it. Phones get a flat SVG and CSS version of the same intro, so they never download Three.js.
- 2026-12-19: word strip on Home: second row words were invisible (only dots showed); they now have an outline.
- 2026-12-18: added README.md (what the site is, live link, pages).
- First version of the salon demo: features above, tests, GitHub Pages deploy.
- Added a Content Security Policy to the built page.
- Redesign: width up to 1550px, photo hero, CC0 stock photos, animated placeholders, scroll reveal,
  parallax-style motion, card tilt, photo strip, progress line, smooth scrolling.

- Section polish: sticky header, how-it-works steps, questions, closing photo band.

- Fixed sideways scrolling on phones before reveal animations ran (`overflow-x: clip` on html and body).

- Three.js hero (`src/Hero3D.tsx`): a rose-gold hand mirror with circling pearls. Only for screens 760px and wider with WebGL and no reduced-motion setting; separate ~134 KB (gzip) file so phones never download it. `src/wants3d.ts` holds the check and must not import Three.js.
- Removed the scroll progress line at the top of the page.

- Split into four real pages (Home, services, About, Contact) with a shared header, footer and phone bar.

- Added eye-catching extras on Home (`src/flair.tsx`, `src/extras.tsx`, styles at the end of `src/fx.css`): cursor glow, magnetic buttons, click burst and card spotlight (mouse devices only, off with reduced motion), shine on buttons, a word marquee, count-up numbers worked out from the site's own data (no invented claims), and a "Plan your glow" planner (occasion and time to a service plan that opens pre-selected on Services).

- Design polish from the design-taste checklist: balanced headings, no scale-from-zero animations, no repeating stripe gradients, a quicker ease-out on scroll reveals, pressed and invalid-field states, and the counted numbers redone as a left-aligned strip in the text colour (they were accent-coloured and unreadable on pale pages for the yellow and lime themes).
- 2026-12-20: Polish: removed the glow that followed the cursor; outline words in the moving band are clean now (no stray lines inside letters).
- 2026-12-20: `PLACE.phone` in `src/site.ts` is now the owner's own number (their decision), so WhatsApp messages
  and the Call buttons reach them while this is a demo. Put the client's number there for a real business.

## Still to do

- Real business name, phone number, address and prices from the client (`src/site.ts`).
- The owner's own photos in place of the stock ones.
- Accessibility: checked 2026-12-20, five pages at 320 to 2560px, no automated (axe) errors. Not checked with a screen reader or on a real phone.
- Speed on phones: the 3D intro cost 63 to 73 on Lighthouse, so phones now get the flat version.
- Speed budget and uptime monitoring are not set up.

## Copyright header

Every source file starts with the copyright notice from LICENSE (`/*! ... */` in ts, tsx, js, mjs and css; an HTML comment in html). Put the same notice at the top of every new file and never remove it. Keep `LICENSE`, the README section and the package.json author and license fields.
