# Building the pages

Every page of the site (index, about, skills, experience, results, work, contact) is its own
HTML file with only its own content, so Google and AI search engines see unique content per address.

- `site-body.html` is the shared `<body>` of the whole site (every section). Edit content here.
- `build_pages.py` writes each page: it keeps that page's own `<head>` (title, description, canonical,
  schema) from `Portfolo/<page>.html`, takes the body from `site-body.html`, keeps only that page's
  sections, makes the page's section title its `<h1>`, and writes the Reels cards into `/work` as HTML.
- `seo.py` holds every page's title and description, the structured data (schema.org: Person, WebSite,
  ProfilePage, FAQPage, VideoObject for the reels) and the sitemap date. `build_pages.py` writes them into each
  page's `<head>` and rebuilds `sitemap.xml`. The Questions & Answers text in `seo.py` must match the one in
  `site-body.html`.
- `render-reels.cjs` turns the `portfolioVideos` list in `Portfolo/js/script.js` into card HTML.

After editing `site-body.html`, `seo.py` or the reels list, run:

    python3 tools/build_pages.py
