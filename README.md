# Repository layout

| Folder or file | What is in it |
|---|---|
| `public/` | The website. Every page, plus `assets/`, favicons, `robots.txt` and `sitemap.xml`. Vercel serves this folder |
| `api/` | Vercel serverless functions (questions form, Intelligence Library payment and unlock). Must stay at the top level |
| `tools/` | Build scripts: `seo.py` (SEO tags, structured data, sitemap), `indexnow.py` (tells Bing what changed) and `tour/` (source of the 3D "Take a look inside" tour) |
| `vercel.json` | Tells Vercel to serve `public/` and redirects a few old page addresses |

Add new pages and images inside `public/`. File paths in the notes below, such as `assets/css/site.css`, are inside `public/`.

## Search (SEO, answer engines, AI search)

- Live domain: `https://www.ashfordcapital.org.in`. It is set once, at the top of `tools/seo.py`.
- After you change a page title or description, add a page, or edit the free notes, run `python3 tools/seo.py`.
- Pages aimed at particular searches: `executional-clarity.html` (the promise), `commit-sheet.html` (free tool; what people type stays in their browser), `bharg-joshi.html` (founder name) and `why-do-i-freeze-before-a-trade.html` (the problem traders search for). A new written piece also goes into `ARTICLES` and `NAMES` in `tools/seo.py`.
- After the change is live, run `python3 tools/indexnow.py`.
- Keep important text in the HTML itself. Many AI crawlers do not run JavaScript.
- Use the same name and line everywhere: **Ashford Capital**, and **Executional Clarity**.

---

# Ashford Capital: one-page visual brand guideline (Dec 2026)

Status: draft for your sign-off (B8). Visual identity stays frozen for 12 months from sign-off. Where this page and the live site differ, the site wins until we edit one of them.

## 1. Promise and voice
- Public line (everywhere): **We turn what traders know into what they do.**
- "Executional Clarity" is the name of the promise. From 1 January 2027 it is shown publicly, so people and search engines can find us by it. Its main page is `executional-clarity.html`.
- Voice: calm, plain Indian English, short sentences. No signals, no guarantees, no profit screenshots, no hype.
- Retired words: "institution" (as a brand word) and "Elite". Do not bring them back.
- Never use invented or placeholder testimonials. Examples are labelled "example" or "hypothetical".

## 2. Colour (single source: `assets/css/site.css`, `:root`)
| Token | Hex | Use |
|---|---|---|
| `--m` maroon | #680C20 | Brand colour, primary button fill, dark sections |
| `--c` cream | #F2EBDE | Page background, text on maroon |
| `--g` sand | #E3D8C4 | Soft panels |
| `--gd` gold-sand | #B8A98F | Accent text on dark only (5.5:1 on maroon). Never on cream (1.9:1) |
| `--x` ink | #12060a | Body text, dark panels |
Contrast rules (checked): cream text on maroon needs at least 60% opacity; maroon text on cream at least 65%; ink on cream at least 55%. Site uses 72% as the floor for soft text.

## 3. Type
- One family: Montserrat. Weights 400 body, 600 headings.
- Reading text 14px or more on phone for lead paragraphs. Compact cards and small labels: 12px is the floor. Nothing below 12px.
- Headings are sentence case. Small uppercase labels only for footer column titles.

## 4. Buttons and links (one action-colour rule)
- Primary: maroon fill, cream text, 4px corners (rectangles, not pills). Hover goes to ink.
- Secondary: outlined, same shape.
- Quiet link: underlined text with an arrow.
- One primary button per screen. Default hero action: **Find your pathway** (begin.html).
- Chips and tags are the only pill shapes.

## 5. Logo
- Mark plus "Ashford Capital" wordmark. Keep clear space equal to the mark's height on all sides. Minimum size 24px tall on screen.
- Never stretch, recolour outside maroon/cream/ink, add shadows or place on busy photos.
- The 3D logo lives only on Home and Intelligence heroes. On slow, data-saver or reduced-motion devices it is replaced by a still image (`assets/img/logo-still.png`).
- Footer motif: the small ascending-bars mark (`.bars`). Use it as a quiet sign-off, not as decoration elsewhere.

## 6. Imagery and icons
- Illustrations: the existing line-and-flat set in `assets/img/art/`. Same stroke weight, maroon/cream/ink only.
- Icons: simple outline, 1.5 to 2px stroke, no gradients.
- Photos (when added): real people only, natural light, no stock "trader at screen" shots, no screenshots of profits.
- Charts and infographics: cream or maroon background, one accent, source line always shown, no chart implies a result.

## 7. Layout on phone
- Three-up groups stay three-up on phone. Each section fits one frame where possible.
- No horizontal scroll at 390, 768 or 1440 (swept).

## 8. Before anything ships
Run the checklist in `ashford-consistency-checklist.md`.

# Ashford website: status of the Dec 2026 objectives

Companion to `website-objectives-dec-2026.md` (the objectives and their Done-when tests stay there).

## STATUS (updated 16 Dec 2026, branch `brand-gaps-dec-2026`, awaiting your PR into main)

**Done in the repo:** A1, A2, A3, A4, A5, A6, A7, A11, A12, A14, B1, B2, B4 (link only), B5 (stated facts only), B6 (drafted), B7.
**Done as documents here:** A10 `ashford-visual-brand-guideline.md`, A14 `ashford-consistency-checklist.md`, B3/B9/B10 `ashford-social-and-testing-pack.md`.

**Partly done:**
- A8: still-image fallback for the 3D logo and removal of video requests that returned 404. Images on About already carry width, height and lazy loading. Home images come from scripts and were not changed. No before/after load numbers recorded yet.
- A9: text floor is 12px (compact cards and labels), lead text 14px on phone. This is lower than the "14px" written in the objective; reading text at 14px everywhere would break the three-up phone layouts. Contrast: soft text raised to 72% opacity, palette pairs checked, gold only on dark. Keyboard focus rings and reduced-motion added. A full keyboard walk-through on a real device is still open (B10).
- A13: the Commit Sheet PDF already uses maroon, cream and the Ashford name. It has no logo mark or link back yet, and no infographic template has been made.

**Decisions taken (change if you disagree):**
- Domain: `www.ashfordcapital.org.in` for canonical, sitemap and share tags (since 1 January 2027).
- Public tagline: "We turn what traders know into what they do." "Executional Clarity" is not shown publicly.
- Newsletter: Home links to the Substack profile (`substack.com/@ashfordcapital`). The publication address is unknown.
- Buttons were already 4px-radius rectangles. The gap list wrongly called them pills; only chips are pills.

**Needs you:** confirm the "not a fit" list and "how we earn" lines on `fit.html` (derived from the brand doc); fees and cohort timing (B5); the real LinkedIn page URL and handle choice (B3); sign-off on guideline and hero button wording (B8); gut check (B9); device test (B10).

**Still for later (Part C):** founder photo, real testimonials, hero video and clips. Hero and Intelligence video tags and the reel placeholder were removed; C3 re-adds them.
The replies from the website are now shown in the REPLIES_REPO repository. In case of issues check the token, deployements settings and environment variables on vercel and names of what the function looks for.
