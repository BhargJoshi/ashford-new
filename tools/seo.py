#!/usr/bin/env python3
"""Ashford Capital: regenerate the search / share / icon block in every page, the free notes
fallback on Intelligence, sitemap.xml and robots.txt.

Usage: python3 tools/seo.py            (uses the live domain below)
       python3 tools/seo.py https://another-domain.example
Safe to re-run. Run it after changing a page title or description, adding a page,
or editing the free notes in assets/data/library.json."""
import datetime, glob, html, json, os, re, subprocess, sys

DOMAIN = "https://www.ashfordcapital.org.in"
domain = (sys.argv[1] if len(sys.argv) > 1 else DOMAIN).rstrip("/")
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public"))

NOINDEX = {"404.html"}
SOCIAL = ["https://www.instagram.com/ashfordcapital_/", "https://substack.com/@ashfordcapital",
          "https://www.linkedin.com/company/ashfordcapital/"]
IMG = domain + "/assets/img/og-share.png"
ALT = "Ashford Capital logo and the line: We turn what traders know into what they do."
NAMES = {"about.html": "About", "begin.html": "Find your pathway", "bharg-joshi.html": "Bharg Joshi",
         "commit-sheet.html": "Commit Sheet", "contact.html": "Contact",
         "disclaimer.html": "Educational Disclaimer", "executional-clarity.html": "Executional Clarity",
         "fit.html": "Is Ashford right for you?", "intelligence.html": "Intelligence",
         "method.html": "Method", "paper.html": "Ashford Paper 01", "pathways.html": "Pathways",
         "privacy.html": "Privacy Policy", "risk.html": "Risk Disclosure",
         "take-a-look-inside.html": "Take a Look Inside", "terms.html": "Terms of Use",
         "why-do-i-freeze-before-a-trade.html": "Why do I freeze before a trade?"}
PAGE_TYPE = {"about.html": "AboutPage", "bharg-joshi.html": "ProfilePage", "contact.html": "ContactPage", "intelligence.html": "CollectionPage"}
# Written pieces. Change the second date when the text changes in a real way.
ARTICLES = {"executional-clarity.html": {"published": "2027-01-01", "modified": "2027-01-01", "author": "founder"},
            "paper.html": {"published": "2026-12-16", "modified": "2027-01-01", "author": "org"},
            "why-do-i-freeze-before-a-trade.html": {"published": "2027-01-02", "modified": "2027-01-02", "author": "founder"}}

ORG_ID, SITE_ID, FOUNDER_ID = domain + "/#org", domain + "/#website", domain + "/bharg-joshi.html#bharg-joshi"


def plain(s):
    """Visible text of an HTML fragment."""
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", s))).strip()


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def structured_data(f, page, url, title, desc):
    org = {"@type": "EducationalOrganization", "@id": ORG_ID, "name": "Ashford Capital",
           "alternateName": "Ashford", "url": domain + "/",
           "logo": {"@type": "ImageObject", "url": domain + "/assets/icons/favicon-512.png", "width": 512, "height": 512},
           "image": IMG, "slogan": "We turn what traders know into what they do.",
           "description": "Ashford Capital is a trading education and mentorship brand in India for traders who know the basics but freeze when a trade goes live. Its promise is Executional Clarity.",
           "disambiguatingDescription": "A trading education brand. It is not a broker, and it does not manage money, sell investments or give investment advice.",
           "founder": {"@id": FOUNDER_ID}, "areaServed": {"@type": "Country", "name": "India"},
           "knowsAbout": ["Executional Clarity", "Trade execution", "Decision review", "Trading psychology", "Risk management", "Market analysis"],
           "sameAs": SOCIAL}
    founder = {"@type": "Person", "@id": FOUNDER_ID, "name": "Bharg Joshi", "jobTitle": "Founder",
               "worksFor": {"@id": ORG_ID}, "url": domain + "/bharg-joshi.html",
               "image": domain + "/assets/img/founder.jpg",
               "description": "Founder of Ashford Capital, a trading education brand in India, and builder of the method it teaches.",
               "knowsAbout": ["Executional Clarity", "Commit Sheet", "Decision Review", "Trade execution"]}
    site = {"@type": "WebSite", "@id": SITE_ID, "url": domain + "/", "name": "Ashford Capital",
            "alternateName": "Ashford", "inLanguage": "en-IN", "publisher": {"@id": ORG_ID}}
    webpage = {"@type": PAGE_TYPE.get(f, "WebPage"), "@id": url + "#webpage", "url": url, "name": title,
               "description": desc, "inLanguage": "en-IN", "isPartOf": {"@id": SITE_ID}}
    graph = [org, founder, site, webpage]
    if f in ("index.html", "about.html"):
        webpage["about"] = {"@id": ORG_ID}
    if f == "bharg-joshi.html":
        webpage["mainEntity"] = {"@id": FOUNDER_ID}
    if f == "commit-sheet.html":
        graph.append({"@type": "WebApplication", "@id": url + "#app", "name": "Ashford Commit Sheet", "url": url,
                      "description": desc, "applicationCategory": "FinanceApplication", "operatingSystem": "Any",
                      "isAccessibleForFree": True, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "INR"},
                      "publisher": {"@id": ORG_ID}})
    if f != "index.html":
        webpage["breadcrumb"] = {"@id": url + "#breadcrumb"}
        graph.append({"@type": "BreadcrumbList", "@id": url + "#breadcrumb", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Ashford Capital", "item": domain + "/"},
            {"@type": "ListItem", "position": 2, "name": NAMES.get(f, title), "item": url}]})
    if f in ARTICLES:
        a = ARTICLES[f]
        h1 = re.search(r"<h1[^>]*>(.*?)</h1>", page, re.S)
        art = {"@type": "Article", "@id": url + "#article", "headline": plain(h1.group(1)), "description": desc,
               "image": IMG, "inLanguage": "en-IN", "mainEntityOfPage": {"@id": url + "#webpage"},
               "author": {"@id": FOUNDER_ID if a["author"] == "founder" else ORG_ID}, "publisher": {"@id": ORG_ID},
               "datePublished": a["published"], "dateModified": a["modified"]}
        src = re.search(r'<div class="src">(.*?)</div>', page, re.S)
        if src:
            art["citation"] = re.findall(r'href="(https?://[^"]+)"', src.group(1))
        graph.append(art)
    # Definitions and questions are read from the page itself, so they always match what people see.
    terms = [{"@type": "DefinedTerm", "@id": url + "#term-" + slug(name), "name": name, "description": plain(body)}
             for name, body in re.findall(r'<p[^>]*\sdata-term="([^"]+)"[^>]*>(.*?)</p>', page, re.S)]
    if terms:
        graph.append({"@type": "DefinedTermSet", "@id": url + "#terms", "name": "Ashford Capital terms",
                      "hasDefinedTerm": terms})
    qa = []
    for block in re.findall(r'<div class="faq">(.*?)</div>', page, re.S):
        for q, a in re.findall(r"<h[23][^>]*>(.*?)</h[23]>\s*<p[^>]*>(.*?)</p>", block, re.S):
            qa.append({"@type": "Question", "name": plain(q), "acceptedAnswer": {"@type": "Answer", "text": plain(a)}})
    if qa:
        graph.append({"@type": "FAQPage", "@id": url + "#faq", "mainEntity": qa})
    data = json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, separators=(",", ":"))
    return '<script type="application/ld+json">%s</script>' % data.replace("</", "<\\/")


def free_notes(nl):
    """Static copy of the free notes, in the same markup the page script builds, so that
    search and AI crawlers that do not run JavaScript can read them."""
    e = lambda s: html.escape(str(s), quote=True)
    data = json.load(open("assets/data/library.json", encoding="utf-8"))
    si, sec = next((i, s) for i, s in enumerate(data["sections"]) if s["id"] == "notes")
    rows = []
    for i, it in enumerate(sec["items"][:sec["free"]]):
        meta = " · ".join(x for x in (it.get("tag"), it.get("read")) if x)
        tx = ('<span class="tx"><b class="t">%s</b>%s<span class="mt u">%s</span></span>'
              % (e(it["title"]), '<span class="sm">%s</span>' % e(it["summary"]) if it.get("summary") else "", e(meta)))
        n = "%02d" % (i + 1)
        if it.get("href"):
            rows.append('<li><a class="row" href="%s"><span class="n">%s</span>%s<span class="ic" aria-hidden="true">→</span></a></li>' % (e(it["href"]), n, tx))
        elif it.get("body"):
            body = "".join("<ul>%s</ul>" % "".join("<li>%s</li>" % e(x) for x in part) if isinstance(part, list) else "<p>%s</p>" % e(part) for part in it["body"])
            rows.append('<li class="it"><h3 style="font:inherit"><button class="row" type="button" data-s="%d" data-i="%d" aria-expanded="false" aria-controls="pn-notes-%d"><span class="n">%s</span>%s<span class="ic" aria-hidden="true">+</span></button></h3><div class="pn" id="pn-notes-%d" role="region"><div><div class="bd2">%s</div></div></div></li>' % (si, i, i, n, tx, i, body))
    return '<!--lib:notes--><ol class="rows rows--b">%s</ol><!--/lib:notes-->' % "".join(rows)


def lastmod(f):
    """Date of the last real change, from git. Left out if git is not available."""
    try:
        run = lambda *a: subprocess.run(["git", *a], capture_output=True, text=True, check=True).stdout.strip()
        return datetime.date.today().isoformat() if run("status", "--porcelain", "--", f) else run("log", "-1", "--format=%cs", "--", f)
    except Exception:
        return ""


pages = []
for f in sorted(glob.glob("*.html")):
    if re.fullmatch(r"google[0-9a-f]+\.html", f):  # Search Console ownership file, not a page
        continue
    s = open(f, newline="", encoding="utf-8").read()
    nl = "\r\n" if "\r\n" in s else "\n"
    t = re.search(r"<title>(.*?)</title>", s, re.S).group(1).strip()
    d = re.search(r'<meta name="description" content="([^"]*)"', s)
    d = d.group(1) if d else ""
    url = domain + "/" + ("" if f == "index.html" else f)
    L = [
        '<!--seo-->',
        '<link rel="icon" href="favicon.ico" sizes="any">',
        '<link rel="icon" href="assets/icons/favicon-32.png" sizes="32x32" type="image/png">',
        '<link rel="icon" href="assets/icons/favicon-192.png" sizes="192x192" type="image/png">',
        '<link rel="apple-touch-icon" href="apple-touch-icon.png">',
    ]
    if f in NOINDEX:
        L.append('<meta name="robots" content="noindex">')
    else:
        og_type = "article" if f in ARTICLES else "website"
        L += [
            '<meta name="robots" content="max-snippet:-1, max-image-preview:large">',
            f'<link rel="canonical" href="{url}">',
            '<meta property="og:site_name" content="Ashford Capital">',
            '<meta property="og:locale" content="en_IN">',
            f'<meta property="og:type" content="{og_type}">',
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
            structured_data(f, s, url, plain(t), plain(d)),
        ]
        pages.append(f)
    L.append('<!--/seo-->')
    block = nl.join(L)
    # strip old block, old icon links and old og/twitter/canonical/robots tags
    s = re.sub(r"<!--seo-->.*?<!--/seo-->\s*", "", s, flags=re.S)
    s = re.sub(r'[ \t]*<link rel="(?:icon|apple-touch-icon|canonical)"[^>]*>\s*', "", s)
    s = re.sub(r'[ \t]*<meta (?:property="og:[^"]*"|name="twitter:[^"]*"|name="robots")[^>]*>\s*', "", s)
    m = re.search(r'<meta name="theme-color"[^>]*>', s)
    s = s[:m.end()] + nl + block + nl + s[m.end():].lstrip("\r\n")
    if f == "intelligence.html":
        s, n = re.subn(r"<!--lib:notes-->.*?<!--/lib:notes-->", lambda _: free_notes(nl), s, flags=re.S)
        if not n:
            print("warning: intelligence.html has no <!--lib:notes--> markers; free notes not refreshed")
    open(f, "w", newline="", encoding="utf-8").write(s)

urls = []
for p in pages:
    loc = domain + "/" + ("" if p == "index.html" else p)
    d = lastmod(p)
    urls.append(f"  <url><loc>{loc}</loc>" + (f"<lastmod>{d}</lastmod>" if d else "") + "</url>\n")
open("sitemap.xml", "w", encoding="utf-8").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(urls) + "</urlset>\n")
open("robots.txt", "w", encoding="utf-8").write(f"User-agent: *\nAllow: /\n\nSitemap: {domain}/sitemap.xml\n")
print("updated", len(pages), "pages for", domain)
