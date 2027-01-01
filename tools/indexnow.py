#!/usr/bin/env python3
"""Tell Bing (and other IndexNow search engines) that pages changed. Google does not use IndexNow.

Run after the change is live on the website:
  python3 tools/indexnow.py                               sends every page in the sitemap
  python3 tools/indexnow.py executional-clarity.html      sends only the pages you name
"""
import json, pathlib, re, sys, urllib.parse, urllib.request

PUBLIC = pathlib.Path(__file__).resolve().parent.parent / "public"
urls = re.findall(r"<loc>(.*?)</loc>", (PUBLIC / "sitemap.xml").read_text(encoding="utf-8"))
host = urllib.parse.urlparse(urls[0]).netloc
if sys.argv[1:]:
    urls = [f"https://{host}/{p.lstrip('/')}" for p in sys.argv[1:]]
key_file = next(p for p in PUBLIC.glob("*.txt") if re.fullmatch(r"[0-9a-f]{32}", p.stem))
body = json.dumps({"host": host, "key": key_file.stem, "keyLocation": f"https://{host}/{key_file.name}", "urlList": urls}).encode()
request = urllib.request.Request("https://api.indexnow.org/indexnow", data=body, headers={"Content-Type": "application/json; charset=utf-8"})
with urllib.request.urlopen(request, timeout=30) as response:
    print(response.status, "sent", len(urls), "addresses")
