#!/usr/bin/env python3
"""Ashford Capital: regenerate the SEO / share / icon block in every page, plus sitemap.xml and robots.txt.
Usage: python3 tools/seo.py https://your-domain.example
Safe to re-run. Change the domain here once a custom domain is live."""
import re, sys, glob, os, html
domain = (sys.argv[1] if len(sys.argv) > 1 else "https://ashford-new.vercel.app").rstrip("/")
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
SKIP = {"ashford-logo-3d-transparent.html"}
NOINDEX = {"404.html", "journey.html"}  # journey.html is an old duplicate of begin.html
SOCIAL = ["https://www.instagram.com/ashfordcapital_/", "https://substack.com/@ashfordcapital"]
IMG = domain + "/assets/img/og-share.png"
ALT = "Ashford Capital logo and the line: We turn what traders know into what they do."
pages = []
for f in sorted(glob.glob("*.html")):
    if f in SKIP: continue
    s = open(f, newline="", encoding="utf-8").read()
    nl = "\r\n" if "\r\n" in s else "\n"
    t = re.search(r"<title>(.*?)</title>", s, re.S).group(1).strip()
    d = re.search(r'<meta name="description" content="([^"]*)"', s)
    d = d.group(1) if d else ""
    url = domain + "/" + ("" if f == "index.html" else f)
    L = [
      '<!--seo-->',
      '<link rel="icon" href="favicon.ico" sizes="any">',
      '<link rel="icon" href="favicon-32.png" sizes="32x32" type="image/png">',
      '<link rel="icon" href="favicon-192.png" sizes="192x192" type="image/png">',
      '<link rel="apple-touch-icon" href="apple-touch-icon.png">',
    ]
    if f in NOINDEX:
        L.append('<meta name="robots" content="noindex">')
    else:
        L += [
          f'<link rel="canonical" href="{url}">',
          '<meta property="og:site_name" content="Ashford Capital">',
          '<meta property="og:type" content="website">',
          f'<meta property="og:title" content="{t}">',
          f'<meta property="og:description" content="{d}">',
          f'<meta property="og:url" content="{url}">',
          f'<meta property="og:image" content="{IMG}">',
          '<meta property="og:image:width" content="1200">',
          '<meta property="og:image:height" content="630">',
          f'<meta property="og:image:alt" content="{html.escape(ALT)}">',
          '<meta name="twitter:card" content="summary_large_image">',
          f'<meta name="twitter:title" content="{t}">',
          f'<meta name="twitter:description" content="{d}">',
          f'<meta name="twitter:image" content="{IMG}">',
        ]
        pages.append(f)
    if f == "index.html":
        L.append('<script type="application/ld+json">{"@context":"https://schema.org","@type":"EducationalOrganization","name":"Ashford Capital","url":"%s/","logo":"%s/favicon-512.png","description":"We turn what traders know into what they do. Live trading education for traders who know the basics but freeze when a trade goes live.","sameAs":%s}</script>' % (domain, domain, str(SOCIAL).replace("'", '"')))
    L.append('<!--/seo-->')
    block = nl.join(L)
    # strip old block, old icon links and old og/twitter/canonical/robots tags
    s = re.sub(r"<!--seo-->.*?<!--/seo-->\s*", "", s, flags=re.S)
    s = re.sub(r'[ \t]*<link rel="(?:icon|apple-touch-icon|canonical)"[^>]*>\s*', "", s)
    s = re.sub(r'[ \t]*<meta (?:property="og:[^"]*"|name="twitter:[^"]*"|name="robots")[^>]*>\s*', "", s)
    m = re.search(r'<meta name="theme-color"[^>]*>', s)
    s = s[:m.end()] + nl + block + s[m.end():]
    open(f, "w", newline="", encoding="utf-8").write(s)
open("sitemap.xml", "w", encoding="utf-8").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"  <url><loc>{domain}/{'' if p=='index.html' else p}</loc></url>\n" for p in pages) + "</urlset>\n")
open("robots.txt", "w", encoding="utf-8").write(f"User-agent: *\nAllow: /\n\nSitemap: {domain}/sitemap.xml\n")
print("updated", len(pages), "pages for", domain)
