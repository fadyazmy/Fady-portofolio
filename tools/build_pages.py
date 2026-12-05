"""Builds the 7 pages of the site from one shared body (tools/site-body.html).

Each page keeps its own <head> (title, description, canonical, schema) and gets only
its own content, so every address has unique content for Google and AI search engines.

Edit tools/site-body.html (the full site body), then run:
    python3 tools/build_pages.py
"""
import os, re, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, 'Portfolo')
BODY = open(os.path.join(ROOT, 'tools', 'site-body.html'), encoding='utf-8').read()

HOME_ONLY = ['id="hx-stage"', 'id="hx-feature"', 'id="hx-numbers"', 'id="hx-works"', 'class="hx-ads"', 'id="hero"']
SECTIONS = ['about', 'skills', 'experience', 'projects', 'reels', 'ads', 'contact']
PAGES = {  # file -> sections it keeps (None = home)
    'index.html': None,
    'about.html': ['about'],
    'skills.html': ['skills'],
    'experience.html': ['experience'],
    'results.html': ['projects'],
    'work.html': ['reels', 'ads'],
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


ads_section = BODY[BODY.index('id="ads"'):]
ADS = re.findall(r'<img[^>]*src="([^"]+)"', ads_section[:ads_section.index('</section>')])

reels = subprocess.run(['node', os.path.join(ROOT, 'tools', 'render-reels.cjs'), os.path.join(SITE, 'js', 'script.js')],
                       check=True, capture_output=True, text=True).stdout
reels = ''.join('              ' + line + '\n' for line in reels.splitlines())

for name, keep in PAGES.items():
    path = os.path.join(SITE, name)
    head = open(path, encoding='utf-8').read().split('<body>')[0]
    body = BODY
    body = remove_element(body, 'id="intro-splash"')          # the intro splash is switched off; it only cost a 250 KB image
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
    if 'reels' in (keep or []):
        body = re.sub(r'(<div class="reel-track">\n).*?(\n\s*</div>)', lambda m: m.group(1) + reels.rstrip('\n') + m.group(2), body, count=1, flags=re.S)
    open(path, 'w', encoding='utf-8').write(head + body)
    print('built', name, len(head + body), 'bytes')
