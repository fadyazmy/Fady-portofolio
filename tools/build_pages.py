"""Builds the 7 pages of the site from one shared body (tools/site-body.html).

Each page keeps its own <head>, with the title, description, canonical and schema from
tools/seo.py written into it, and gets only
its own content, so every address has unique content for Google and AI search engines.

Edit tools/site-body.html (the full site body), then run:
    python3 tools/build_pages.py
"""
import html, json, os, re, subprocess
import seo

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, 'Portfolo')
BODY = open(os.path.join(ROOT, 'tools', 'site-body.html'), encoding='utf-8').read()

HOME_ONLY = ['id="hx-stage"', 'id="hx-feature"', 'id="hx-numbers"', 'id="hx-works"', 'class="hx-ads"', 'class="hx-sites"', 'id="hero"']
SECTIONS = ['about', 'skills', 'experience', 'projects', 'reels', 'ads', 'sites', 'contact']
PAGES = {  # file -> sections it keeps (None = home)
    'index.html': None,
    'about.html': ['about'],
    'skills.html': ['skills'],
    'experience.html': ['experience'],
    'results.html': ['projects'],
    'work.html': ['reels', 'ads', 'sites'],
    'contact.html': ['contact'],
}
EXTRA = {'ads': ['id="ad-lightbox"']}  # parts that belong to a section but live outside it


def remove_element(html, marker):
    """Removes the element whose opening tag contains marker (and a comment line right above it)."""
    m = re.search(r'<(\w+)\b[^>]*' + re.escape(marker) + r'[^>]*>', html)
    if not m:
        raise SystemExit('not found: ' + marker)
    tag, start = m.group(1), m.start()
    depth, pos = 0, start
    pat = re.compile(r'<(/?)' + tag + r'\b[^>]*?(/?)>')
    for t in pat.finditer(html, start):
        if t.group(2):
            continue
        depth += -1 if t.group(1) else 1
        if depth == 0:
            pos = t.end()
            break
    line_start = html.rfind('\n', 0, start) + 1
    prev = html[:line_start].rstrip(' ')
    cm = re.search(r'\n[ \t]*<!--(?:(?!-->).)*-->[ \t]*\n$', prev, re.S)
    if cm:
        line_start = cm.start() + 1
    return html[:line_start] + html[pos:].lstrip(' ').lstrip('\n')


def promote_title(html, section):
    """Makes the section's main title the page's <h1>."""
    m = re.search(r'<section\b[^>]*id="' + section + '"', html)
    h = re.search(r'<h2( class="section-title[^"]*"[^>]*)>(.*?)</h2>', html[m.end():], re.S)
    a, b = m.end() + h.start(), m.end() + h.end()
    return html[:a] + '<h1' + h.group(1) + '>' + h.group(2) + '</h1>' + html[b:]


def featured_site():
    """The website card shown on home: the one marked data-featured in the Websites section, else the first.
    Home keeps it short (screens, name, type, Visit button). The full text stays in the Websites section on /work."""
    sec = BODY[BODY.index('id="sites"'):]
    sec = sec[:sec.index('</section>')]
    cards = re.findall(r'[ \t]*<article class="site-card"[^>]*>.*?</article>', sec, re.S)
    card = next((c for c in cards if 'data-featured' in c.split('>', 1)[0]), cards[0])
    card = re.sub(r'<article class="site-card"[^>]*>', '<article class="site-card">', card).strip()
    # home shows only the screens, the name, the type and the Visit button; the number, text and tags stay on /work
    card = re.sub(r'\s*<span class="site-num">.*?</span>', '', card, flags=re.S)
    card = re.sub(r'\s*<p class="site-desc">.*?</p>', '', card, flags=re.S)
    card = re.sub(r'\s*<ul class="site-tags".*?</ul>', '', card, flags=re.S)
    return card


FEATURED_SITE = featured_site()
ads_section = BODY[BODY.index('id="ads"'):]
ADS = re.findall(r'<img[^>]*src="([^"]+)"', ads_section[:ads_section.index('</section>')])

VIDEOS = json.loads(subprocess.run(['node', os.path.join(ROOT, 'tools', 'render-reels.cjs'), os.path.join(SITE, 'js', 'script.js'), '--json'],
                                   check=True, capture_output=True, text=True).stdout)
VIEW = {v[0]: k for k, v in seo.PAGES.items()}
ONLY_ON = {'/js/exp.js': 'experience', '/js/ct.js': 'contact'}   # page scripts that do nothing elsewhere
META_JS = json.dumps({k: {'path': v[1], 'title': v[2], 'desc': v[3], 'canonical': seo.SITE + v[1]} for k, v in seo.PAGES.items()})


def set_head(head, view):
    file, path, title, desc = seo.PAGES[view]
    url, t, d = seo.SITE + path, html.escape(title), html.escape(desc)
    def sub(pattern, repl):
        nonlocal head
        head, n = re.subn(pattern, lambda m: repl, head, count=1)
        assert n == 1, (file, pattern)
    sub(r'<title>.*?</title>', '<title>' + t + '</title>')
    sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="' + d + '">')
    sub(r'<meta name="keywords" content="[^"]*">', '<meta name="keywords" content="' + seo.KEYWORDS + '">')
    sub(r'<link rel="canonical" href="[^"]*">', '<link rel="canonical" href="' + url + '">')
    sub(r'<meta property="og:url" content="[^"]*">', '<meta property="og:url" content="' + url + '">')
    sub(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="' + t + '">')
    sub(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="' + d + '">')
    sub(r'<meta name="twitter:title" content="[^"]*">', '<meta name="twitter:title" content="' + t + '">')
    sub(r'<meta name="twitter:description" content="[^"]*">', '<meta name="twitter:description" content="' + d + '">')
    if 'google-site-verification' not in head:   # Google Search Console ownership check (code in tools/seo.py)
        head = head.replace('<meta name="robots"', '<meta name="google-site-verification" content="">\n  <meta name="robots"', 1)
    sub(r'<meta name="google-site-verification" content="[^"]*">', '<meta name="google-site-verification" content="' + seo.GOOGLE_VERIFY + '">')
    if 'application/ld+json' not in head:   # pages that had no schema yet: add it after the Apple touch icon
        head = head.replace('<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n', '<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n<script type="application/ld+json"></script>\n', 1)
    sub(r'<script type="application/ld\+json">.*?</script>', '<script type="application/ld+json">' + seo.schema(view, VIDEOS).replace('</', '<\\/') + '</script>')
    sub(r'var META = \{.*?\};\n', 'var META = ' + META_JS + ';\n')
    return head


reels = subprocess.run(['node', os.path.join(ROOT, 'tools', 'render-reels.cjs'), os.path.join(SITE, 'js', 'script.js')],
                       check=True, capture_output=True, text=True).stdout
reels = ''.join('              ' + line + '\n' for line in reels.splitlines())

for name, keep in PAGES.items():
    path = os.path.join(SITE, name)
    head = set_head(open(path, encoding='utf-8').read().split('<body>')[0], VIEW[name])
    body = BODY
    drop = list(HOME_ONLY) if keep else []
    for s in SECTIONS:
        if keep is None or s not in keep:
            drop += ['id="' + s + '"'] + EXTRA.get(s, [])
    for marker in drop:
        body = remove_element(body, marker)
    if keep:
        body = promote_title(body, keep[0])
    else:  # home: the ads strip shows the static ads, which now live only on /work
        body = body.replace('<div class="hx-ads-run" id="hx-ads-run">', '<div class="hx-ads-run" id="hx-ads-run" data-ads="' + ' '.join(ADS) + '">')
        body = body.replace('<div class="hx-sites-feature" id="hx-sites-feature"></div>',
                            '<div class="hx-sites-feature" id="hx-sites-feature">\n          ' + FEATURED_SITE + '\n        </div>')
    if 'reels' in (keep or []):
        body = re.sub(r'(<div class="reel-track">\n).*?(\n\s*</div>)', lambda m: m.group(1) + reels.rstrip('\n') + m.group(2), body, count=1, flags=re.S)
    for src, only in ONLY_ON.items():
        if VIEW[name] != only:
            body = re.sub(r'[ \t]*<script src="' + re.escape(src) + r'"></script>\n', '', body)
    open(path, 'w', encoding='utf-8').write(head + body)
    print('built', name, len(head + body), 'bytes')

# 404 page: the site's bar, menu and footer around a short "page not found" message (not indexed)
NOT_FOUND = '''    <section class="section notfound-section" id="notfound">
      <div class="container">
        <div class="section-header" data-reveal>
          <span class="section-eyebrow">Error 404</span>
          <h1 class="section-title">Page not found</h1>
          <p class="section-subtitle">This page doesn't exist or has moved.</p>
          <div class="section-rule"></div>
        </div>
        <div class="notfound-actions">
          <a href="/" class="btn btn-primary">Back to Home</a>
          <a href="/work" class="btn btn-secondary">View My Work</a>
        </div>
      </div>
    </section>
'''
head = open(os.path.join(SITE, 'index.html'), encoding='utf-8').read().split('<body>')[0]
head = re.sub(r'<title>.*?</title>', '<title>Page not found | Fady Azmy</title>', head, count=1)
head = re.sub(r'<meta name="robots" content="[^"]*">', '<meta name="robots" content="noindex, follow">', head, count=1)
for pat in (r'<link rel="canonical"[^>]*>\n', r'<script type="application/ld\+json">.*?</script>\n'):
    head = re.sub(pat, '', head, count=1, flags=re.S)
head, n = re.subn(r"if \(window\.FA_ROUTE\.viewFromLocation\(\)\) return;\n\s*document\.documentElement\.classList\.add\('site-locked'\);",
                  "document.documentElement.setAttribute('data-view', 'notfound');   // 404: no landing gate, only the message", head, count=1)
assert n == 1
body = BODY
for marker in HOME_ONLY + ['id="' + x + '"' for x in SECTIONS] + EXTRA['ads']:
    body = remove_element(body, marker)
body = re.sub(r'[ \t]*<script src="/js/(exp|ct)\.js"></script>\n', '', body)
footer = body.index('  </main>')
body = body[:footer] + NOT_FOUND + body[footer:]
open(os.path.join(SITE, '404.html'), 'w', encoding='utf-8').write(head + body)
print('built 404.html')

# sitemap: every page, with the date in tools/seo.py and the images it shows (helps Google Images)
def page_images(file):
    page = open(os.path.join(SITE, file), encoding='utf-8').read().split('<body>', 1)[1]
    seen = []
    for src in re.findall(r'<img[^>]*?\ssrc="(/images/[^"]+)"', page):
        if src not in seen and '-480.' not in src:
            seen.append(src)
    return seen


urls = ''
for v in seo.PAGES.values():
    imgs = ''.join('    <image:image>\n      <image:loc>%s%s</image:loc>\n    </image:image>\n' % (seo.SITE, src) for src in page_images(v[0]))
    urls += '  <url>\n    <loc>%s%s</loc>\n    <lastmod>%s</lastmod>\n%s  </url>\n' % (seo.SITE, v[1], seo.UPDATED, imgs)
open(os.path.join(SITE, 'sitemap.xml'), 'w', encoding='utf-8').write(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
    'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + urls + '</urlset>\n')
print('built sitemap.xml')
