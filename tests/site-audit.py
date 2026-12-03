"""Audit published routes. Run with Python and Beautiful Soup installed."""
from pathlib import Path
import json, re, sys
from urllib.parse import urlsplit, unquote
from xml.etree import ElementTree as ET
from bs4 import BeautifulSoup
root=Path(__file__).resolve().parents[1]
urls=[e.text for e in ET.parse(root/'sitemap.xml').getroot().findall('.//{*}loc')]
titles=set(); descriptions=set(); results=[]; failures=[]
for url in urls:
    f=root/urlsplit(url).path.strip('/')
    if f.is_dir(): f=f/'index.html'
    b=BeautifulSoup(f.read_text(encoding='utf8'),'html.parser')
    def meta(sel):
        e=b.select_one(sel)
        return e.get('content','').strip() if e else ''
    title=b.title.get_text(strip=True) if b.title else ''
    desc=meta('meta[name="description"]')
    checks={'unique title':bool(title and title not in titles),'unique meta description':bool(desc and desc not in descriptions),'one H1':len(b.select('h1'))==1,'self canonical':any(t.get('href')==url for t in b.select('link[rel="canonical"]')),'indexable':'noindex' not in meta('meta[name="robots"]').lower(),'language':bool(b.html.get('lang')),'viewport':'width=device-width' in meta('meta[name="viewport"]'),'sharing metadata':meta('meta[property="og:url"]')==url and meta('meta[property="og:image"]').startswith('https://') and bool(meta('meta[name="twitter:card"]')),'structured data':bool([json.loads(t.string) for t in b.select('script[type="application/ld+json"]')]),'local links and media':True}
    titles.add(title);descriptions.add(desc)
    for e in b.select('[href],[src],[data-src]'):
        for attr in ['href','src','data-src']:
            if not e.has_attr(attr):continue
            ref=urlsplit(e[attr])
            if ref.scheme or ref.netloc:continue
            target=f if not ref.path else (root/ref.path[1:] if ref.path.startswith('/') else f.parent/unquote(ref.path)).resolve()
            if not target.exists() or (not ref.path and ref.fragment and not b.find(id=ref.fragment)):
                failures.append((url,e[attr]));checks['local links and media']=False
    for e in b.find_all():
        if any(k.startswith('on') for k in e.attrs):failures.append((url,'inline event handler'))
        if e.get('target')=='_blank' and not {'noreferrer','noopener'}.intersection(e.get('rel',[])):failures.append((url,'unsafe external tab'))
    results.extend(checks.values())
    print(url,sum(checks.values()),'/ 10',', '.join(k for k,v in checks.items() if not v))
    if not all(checks.values()):failures.append((url,'SEO checks'))
for p in [*root.glob('assets/css/**/*.css'),*root.glob('villas/*/styles.css')]:
    for raw in re.findall(r'url\(([^)]+)\)',p.read_text(encoding='utf8')):
        s=raw.strip(' \'"')
        if not urlsplit(s).scheme and not (p.parent/s).exists():failures.append((p.name,s))
print('SEO checklist score:',sum(results),'/',len(results),'=',round(100*sum(results)/len(results),1))
if failures:print('Findings:',failures);sys.exit(1)

