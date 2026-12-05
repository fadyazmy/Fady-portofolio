"""Titles, descriptions and structured data (schema.org JSON-LD) for every page.

build_pages.py writes these into each page's <head>. Change the text here, then run
    python3 tools/build_pages.py
"""
import json

SITE = 'https://fadyazmy.com'
UPDATED = '2026-12-05'          # change when the content changes (also used in sitemap.xml)

PAGES = {
    # view: (file, path, title, description)
    'home': ('index.html', '/', 'Fady Azmy | Social Media Manager in Cairo, Egypt',
             'Fady Azmy is a Social Media Manager in Cairo, Egypt. Since 2024 his short-form videos and ad creatives have generated 45M+ views and helped drive 114M+ EGP in real estate sales.'),
    'about': ('about.html', '/about', 'About Fady Azmy | Social Media Manager in Cairo, Egypt',
              'Fady Azmy started as a content creator in 2024 and has generated 45 million+ views since. Today he is a Social Media Manager in Cairo, Egypt, working across content, media buying and e-commerce.'),
    'skills': ('skills.html', '/skills', 'Skills | Fady Azmy, Social Media Manager',
               "Fady Azmy's skills: funnel-driven content, short-form video production, CapCut, Premiere Pro and AI creative tools, paid social strategy, campaign structuring and creative testing."),
    'experience': ('experience.html', '/experience', 'Experience | Fady Azmy, Social Media Manager',
                   "Fady Azmy's work history since 2024: Social Media Manager at Golden Way Real Estate, media buyer for the men's fashion brand Orin, and content creator at Digital Growth Agency and Crocodile Agency in Cairo."),
    'projects': ('results.html', '/results', 'Results | Fady Azmy, Social Media Manager',
                 'Results by Fady Azmy, including short-form content that generated 1.5M+ views for Afandina Cars Showroom, and work for El Qady Auto and real estate developers.'),
    'work': ('work.html', '/work', 'Reels & Static Ads | Fady Azmy, Social Media Manager',
             'Short-form reels and real estate static ad designs by Fady Azmy, Social Media Manager in Cairo, created for performance campaigns.'),
    'contact': ('contact.html', '/contact', 'Contact Fady Azmy | Social Media Manager',
                'Contact Fady Azmy in Cairo, Egypt by email, phone, LinkedIn or Instagram, or send a direct message.'),
}
NAMES = {'about': 'About', 'skills': 'Skills', 'experience': 'Experience', 'projects': 'Results', 'work': 'Reels & Ads', 'contact': 'Contact'}
KEYWORDS = 'Fady Azmy, Social Media Manager, Social Media Manager Cairo, Real Estate Marketing, Meta Ads, Performance Marketing, Short-Form Video, Content Creator, Egypt'

PERSON_ID = SITE + '/#person'
WEBSITE_ID = SITE + '/#website'

PERSON = {
    '@type': 'Person', '@id': PERSON_ID,
    'name': 'Fady Azmy', 'alternateName': 'Fadi Azmy',
    'url': SITE + '/', 'image': SITE + '/images/fady-azmy.jpg',
    'jobTitle': 'Social Media Manager',
    'description': 'Social Media Manager in Cairo, Egypt, working in digital marketing since 2024. His short-form videos have generated 45M+ views across platforms.',
    'email': 'mailto:fadyazmy012@gmail.com', 'telephone': '+201274337749',
    'address': {'@type': 'PostalAddress', 'addressLocality': 'Cairo', 'addressCountry': 'EG'},
    'worksFor': [
        {'@type': 'Organization', 'name': 'Golden Way Real Estate', 'address': {'@type': 'PostalAddress', 'addressLocality': 'New Cairo', 'addressCountry': 'EG'}},
        {'@type': 'Organization', 'name': 'Orin', 'description': "Men's fashion brand"},
    ],
    'hasOccupation': {'@type': 'Occupation', 'name': 'Social Media Manager', 'occupationLocation': {'@type': 'City', 'name': 'Cairo'}},
    'knowsAbout': ['Social media management', 'Content strategy', 'Short-form video production', 'Meta Ads', 'Performance marketing',
                   'Creative testing', 'Conversion tracking', 'Real estate marketing', 'E-commerce'],
    'sameAs': ['https://www.linkedin.com/in/fadiazmy/', 'https://www.instagram.com/fadiiazmy/'],
}
WEBSITE = {'@type': 'WebSite', '@id': WEBSITE_ID, 'url': SITE + '/', 'name': 'Fady Azmy',
           'description': 'Portfolio of Fady Azmy, Social Media Manager in Cairo, Egypt.', 'inLanguage': 'en', 'publisher': {'@id': PERSON_ID}}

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
        page['mainEntity'] = {'@type': 'ItemList', 'itemListElement': [
            {'@type': 'ListItem', 'position': i + 1, 'item': {
                '@type': 'VideoObject', 'name': v['title'],
                'description': 'Short-form video by Fady Azmy, Social Media Manager' + (': ' + v['views'] if v.get('views') else '') + '.',
                'thumbnailUrl': SITE + v['thumbnail'], 'url': v['instagramUrl'], 'creator': {'@id': PERSON_ID}}}
            for i, v in enumerate(videos)]}
    return json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False, separators=(',', ':'))
