"""Titles, descriptions and structured data (schema.org JSON-LD) for every page.

build_pages.py writes these into each page's <head>. Change the text here, then run
    python3 tools/build_pages.py
"""
import json

SITE = 'https://fadyazmy.com'
GOOGLE_VERIFY = '7JCmOQqUWk6QtILqZVaeP1xw--6JIThMZctl33En6hA'   # Google Search Console ownership (keep it)
UPDATED = '2026-12-25'          # change when the content changes (also used in sitemap.xml)

PAGES = {
    # view: (file, path, title, description)
    'home': ('index.html', '/', 'Fady Azmy | Social Media Manager in Cairo, Egypt',
             'Fady Azmy, Social Media Manager in Cairo, Egypt. Since 2024 his short-form videos and ads have generated 45M+ views and 114M+ EGP in real estate sales.'),
    'about': ('about.html', '/about', 'About Fady Azmy | Social Media Manager in Cairo, Egypt',
              'Fady Azmy started as a content creator in 2024 and has generated 45M+ views since. Today he is a Social Media Manager in Cairo, Egypt.'),
    'skills': ('skills.html', '/skills', 'Skills | Fady Azmy, Social Media Manager',
               "Fady Azmy's skills: funnel-driven content, short-form video, CapCut, Premiere Pro, AI creative tools, paid social strategy and creative testing."),
    'experience': ('experience.html', '/experience', 'Experience | Fady Azmy, Social Media Manager',
                   "Fady Azmy's work since 2024: Social Media Manager at Golden Way Real Estate, media buyer for Orin, and content creator at two Cairo agencies."),
    'projects': ('results.html', '/results', 'Results | Fady Azmy, Social Media Manager',
                 'Results by Fady Azmy: 35M+ views for Golden Way Real Estate, a 16M+ view reel, 1.5M+ views for Afandina Cars Showroom and more.'),
    'work': ('work.html', '/work', 'Reels, Static Ads & Websites | Fady Azmy, Social Media Manager',
             'Short-form reels, real estate static ad designs and websites by Fady Azmy, Social Media Manager in Cairo, made for performance campaigns.'),
    'contact': ('contact.html', '/contact', 'Contact Fady Azmy | Social Media Manager',
                'Contact Fady Azmy in Cairo, Egypt by email, phone, LinkedIn or Instagram, or send a direct message.'),
}
NAMES = {'about': 'About', 'skills': 'Skills', 'experience': 'Experience', 'projects': 'Results', 'work': 'Work', 'contact': 'Contact'}
KEYWORDS = 'Fady Azmy, Fadi Azmy, فادي عزمي, Social Media Manager, Social Media Manager Cairo, Social Media Manager Egypt, Media Buyer, Real Estate Marketing, Meta Ads, Performance Marketing, Short-Form Video, Content Creator, Egypt'

PERSON_ID = SITE + '/#person'
WEBSITE_ID = SITE + '/#website'

PERSON = {
    '@type': 'Person', '@id': PERSON_ID,
    'name': 'Fady Azmy', 'alternateName': ['Fadi Azmy', 'فادي عزمي'],
    'url': SITE + '/',
    'image': {'@type': 'ImageObject', 'url': SITE + '/images/fady-azmy.jpg', 'caption': 'Fady Azmy, Social Media Manager in Cairo, Egypt'},
    'jobTitle': 'Social Media Manager',
    'description': 'Social Media Manager in Cairo, Egypt, working in digital marketing since 2024. His short-form videos have generated 45M+ views across platforms.',
    'email': 'mailto:fadyazmy012@gmail.com', 'telephone': '+201274337749',
    'address': {'@type': 'PostalAddress', 'addressLocality': 'Cairo', 'addressCountry': 'EG'},
    'homeLocation': {'@type': 'City', 'name': 'Cairo', 'containedInPlace': {'@type': 'Country', 'name': 'Egypt'}},
    'nationality': {'@type': 'Country', 'name': 'Egypt'},
    'knowsLanguage': [{'@type': 'Language', 'name': 'Arabic', 'alternateName': 'ar'}, {'@type': 'Language', 'name': 'English', 'alternateName': 'en'}],
    'worksFor': [
        {'@type': 'Organization', 'name': 'Golden Way Real Estate', 'address': {'@type': 'PostalAddress', 'addressLocality': 'New Cairo', 'addressCountry': 'EG'}},
        {'@type': 'Organization', 'name': 'Orin', 'description': "Men's fashion brand"},
    ],
    'hasOccupation': {'@type': 'Occupation', 'name': 'Social Media Manager', 'occupationLocation': {'@type': 'City', 'name': 'Cairo'},
                      'skills': 'Content strategy, short-form video, Meta Ads media buying, creative testing, conversion tracking, web design'},
    'knowsAbout': ['Social media management', 'Social media marketing', 'Content strategy', 'Short-form video production', 'Meta Ads',
                   'Media buying', 'Performance marketing', 'Creative testing', 'Conversion tracking', 'Real estate marketing',
                   'E-commerce', 'Web design'],
    'makesOffer': [{'@type': 'Offer', 'itemOffered': {'@type': 'Service', 'name': n, 'areaServed': {'@type': 'Country', 'name': 'Egypt'}}}
                   for n in ('Social media management', 'Short-form video content', 'Meta Ads media buying', 'Website design and development')],
    'sameAs': ['https://www.linkedin.com/in/fadiazmy/', 'https://www.instagram.com/fadiiazmy/'],
}
WEBSITE = {'@type': 'WebSite', '@id': WEBSITE_ID, 'url': SITE + '/', 'name': 'Fady Azmy',
           'description': 'Portfolio of Fady Azmy, Social Media Manager in Cairo, Egypt.', 'inLanguage': 'en', 'publisher': {'@id': PERSON_ID}}

# The websites in the Websites I Built section on /work (keep in step with tools/site-body.html)
WEBSITES = [
    {'name': 'Rymss Tech', 'url': 'https://www.rymss-tech.com/', 'inLanguage': ['en', 'ar'],
     'image': SITE + '/images/sites/rymss-tech-website-desktop.webp',
     'description': 'Bilingual English and Arabic website for an engineering company that supplies, installs and maintains '
                    'heat pumps for swimming pools and hot water across Egypt. Designed and built by Fady Azmy.'},
]

# The Questions & Answers on /about (keep identical to the text in tools/site-body.html)
FAQ = [
    ('What does Fady Azmy do?',
     "Fady Azmy is a Social Media Manager based in Cairo, Egypt, working in digital marketing since 2024. He is the Social Media Manager at Golden Way Real Estate in New Cairo (since October 2025) and the media buyer for the men's fashion brand Orin (since May 2026)."),
    ('What results has Fady Azmy delivered?',
     'His short-form videos have generated 45M+ views across platforms since 2024, including 16M+ views for the reel "A Message to My Manager". At Golden Way Real Estate he built the company\'s social media from the ground up, generating 35M+ cumulative views and creative campaigns that drove over 114M EGP in sales.'),
    ('What can Fady Azmy help a brand with?',
     'Social media content strategy, short-form video production (scripting, hooks and editing in CapCut and Premiere Pro), paid social on Meta (campaign structure, audience targeting and creative testing), conversion tracking with Meta Pixel and CAPI, and e-commerce store optimization.'),
    ('Which industries has Fady Azmy worked in?',
     'Mostly real estate, with campaigns for projects such as Vea Ilcazar, Mountain View 1.1, Marq Gardens and Alamein City Towers. He has also worked in automotive (El Qady Auto and Afandina Motors) and e-commerce fashion (Orin).'),
    ('How can I contact Fady Azmy?',
     'Email fadyazmy012@gmail.com, call +20 127 433 7749, or message him on LinkedIn. He is based in Cairo, Egypt.'),
]


def schema(view, videos=None):
    file, path, title, desc = PAGES[view]
    url = SITE + path
    page = {'@id': url + '#webpage', 'url': url, 'name': title, 'description': desc, 'inLanguage': 'en',
            'isPartOf': {'@id': WEBSITE_ID}, 'about': {'@id': PERSON_ID}, 'dateModified': UPDATED}
    graph = [PERSON, WEBSITE, page]
    if view in ('home', 'about'):
        page['@type'] = 'ProfilePage'
        page['mainEntity'] = {'@id': PERSON_ID}
    elif view == 'work':
        page['@type'] = 'CollectionPage'
    else:
        page['@type'] = 'WebPage'
    if view != 'home':
        page['breadcrumb'] = {'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE + '/'},
            {'@type': 'ListItem', 'position': 2, 'name': NAMES[view], 'item': url}]}
    if view == 'about':
        graph.append({'@type': 'FAQPage', '@id': url + '#faq', 'isPartOf': {'@id': url + '#webpage'},
                      'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in FAQ]})
    if view == 'work' and videos:
        items = [
            {'@type': 'ListItem', 'position': i + 1, 'item': {
                # CreativeWork, not VideoObject: Google needs an upload date and a video file for VideoObject, which the reels don't have here
                '@type': 'CreativeWork', 'genre': 'Short-form video', 'name': v['title'],
                'description': 'Short-form video by Fady Azmy, Social Media Manager' + (': ' + v['views'] if v.get('views') else '') + '.',
                'image': SITE + v['thumbnail'], 'url': v['instagramUrl'], 'creator': {'@id': PERSON_ID}}}
            for i, v in enumerate(videos)]
        items += [{'@type': 'ListItem', 'position': len(items) + i + 1, 'item': dict(w, **{'@type': 'WebSite', 'creator': {'@id': PERSON_ID}})}
                  for i, w in enumerate(WEBSITES)]
        page['mainEntity'] = {'@type': 'ItemList', 'itemListElement': items}
    return json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False, separators=(',', ':'))
