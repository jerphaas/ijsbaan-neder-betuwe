"""Check the site's crawlable content and deployed HTTP behavior."""
import argparse
from collections import Counter
from datetime import date, timedelta
from hashlib import sha256
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
from urllib.error import HTTPError
from urllib.parse import urlsplit, unquote
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'
BASE = json.loads((ROOT / 'deploy.json').read_text(encoding='utf-8'))['publicUrl']


GUIDE = 'openingstijden-opheusden-2026.html'
WATCH = 'video-ijsbaan-opheusden-2026.html'
PAGES = ['', GUIDE, WATCH]


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.elements = []
    def handle_starttag(self, tag, attrs):
        self.elements.append((tag, dict(attrs)))


def check_page(file):
    html = (DIST / (file or 'index.html')).read_text(encoding='utf-8')
    url = BASE + file
    page = Page()
    page.feed(html)
    elements = page.elements
    assert sum(tag == 'h1' for tag, _ in elements) == 1, 'Er moet precies een H1 zijn.'
    ids = [attrs['id'] for _, attrs in elements if 'id' in attrs]
    assert all(count == 1 for count in Counter(ids).values()), 'Dubbele HTML-id.'
    assert ('html', {'lang':'nl'}) in elements, 'Nederlandse taal ontbreekt.'
    titles = re.findall(r'<title>([^<]+)</title>', html)
    assert len(titles) == 1 and 'Opheusden' in titles[0] and 25 <= len(titles[0]) <= 65, 'Paginatitel ontbreekt.'
    metas = [a for t,a in elements if t == 'meta']
    def meta(name):
        result = [a['content'] for a in metas if a.get('name', a.get('property')) == name]
        assert len(result) == 1, f'Metadata ontbreekt of is dubbel: {name}'
        return result[0]
    assert 100 <= len(meta('description')) <= 190
    assert 'noindex' not in meta('robots') and 'max-image-preview:large' in meta('robots')
    assert meta('og:url') == url
    assert meta('og:title') == meta('twitter:title') == titles[0]
    assert meta('og:description') == meta('twitter:description') == meta('description')
    assert meta('og:image') == meta('twitter:image')
    assert 'fonts.googleapis.com' not in html and 'fonts.gstatic.com' not in html
    assert meta('og:site_name') == 'IJsbaan Neder-Betuwe'
    for name in ('og:image', 'og:image:alt', 'twitter:card', 'twitter:image:alt'):
        assert meta(name)
    assert [a['href'] for t,a in elements if t == 'link' and a.get('rel') == 'canonical'] == [url]
    images = [a for t,a in elements if t == 'img' and a.get('id') != 'logo-preview']
    previews = [a for t,a in elements if t == 'img' and a.get('id') == 'logo-preview']
    if previews:
        assert len(previews) == 1 and 'src' not in previews[0] and 'hidden' in previews[0] and previews[0]['alt']
    for image in images:
        assert 'alt' in image, 'Afbeelding mist alt-attribuut.'
        assert image['alt'] or image.get('aria-hidden') == 'true', 'Inhoudelijke afbeelding mist alt-tekst.'
        assert int(image['width']) > 0 and int(image['height']) > 0
        assert image['src'].endswith('.webp'), 'Gebruik de geoptimaliseerde webkopie.'
    if not file:
        hero = next(a for a in images if a.get('class') == 'hero-photo')
        assert hero.get('fetchpriority') == 'high' and hero.get('loading') != 'lazy'
    assert sum((DIST / a['src']).stat().st_size for a in images) < 550_000, 'Afbeeldingsbudget overschreden.'
    for tag, attrs in elements:
        targets = [attrs[key] for key in ('src', 'href') if key in attrs]
        if 'srcset' in attrs:
            targets += [part.strip().split()[0] for part in attrs['srcset'].split(',')]
        for target in targets:
            if target.startswith('#'):
                assert target == '#' or target[1:] in ids, f'Anker bestaat niet: {target}'
            elif target and not urlsplit(target).scheme:
                local = urlsplit(target)
                destination = DIST / (local.path if local.path != './' else 'index.html')
                assert destination.is_file(), f'Bestand ontbreekt: {target}'
                if local.fragment and destination.suffix == '.html':
                    assert f'id="{local.fragment}"' in destination.read_text(encoding='utf-8'), target
    raw = re.findall(r'<script type="application/ld\+json">([\s\S]*?)</script>', html)
    assert len(raw) == 1
    schema = json.loads(raw[0])
    assert schema['@context'] == 'https://schema.org'
    graph = schema['@graph']
    nodes = {item['@type']: item for item in graph}
    main_type = {GUIDE:'Event', WATCH:'VideoObject'}.get(file,'Organization')
    expected = {'Organization','WebSite','WebPage',main_type}
    if file:
        expected.add('BreadcrumbList')
        assert [x['item'] for x in nodes['BreadcrumbList']['itemListElement']] == [BASE,url]
    assert set(nodes) == expected and len(graph) == len(expected)
    assert nodes['Organization']['url'] == nodes['WebSite']['url'] == BASE
    assert nodes['WebPage']['url'] == nodes[main_type]['url'] == url
    assert nodes['WebPage']['mainEntity']['@id'] == nodes[main_type]['@id']
    assert nodes['WebPage']['description'] == meta('description')
    links = [a['href'] for t,a in elements if t == 'a' and 'href' in a]
    if not file:
        assert 'De ijsbaan in Opheusden is gesloten' in meta('description')
        assert 'Dodewaard' in meta('description') and 'Kesteren' not in meta('description')
        assert 'data-today-opening' not in html and 'openingstijden volgen' in html
        assert GUIDE in links and WATCH in links and not any(t == 'iframe' for t,a in elements)
        assert 'Opheusden' in html.split('<h1',1)[1].split('</h1>',1)[0]
    elif file == GUIDE:
        assert WATCH in links
        event = nodes['Event']
        assert event['startDate'] == '2026-12-11T19:00:00+01:00'
        assert event['endDate'] == '2027-01-02T14:00:00+01:00'
        assert event['offers']['price'] == 5 and event['offers']['priceCurrency'] == 'EUR'
        assert 'Schaatsen lenen was gratis.' in html and 'Deze editie is afgelopen.' in html
        assert event['offers']['validThrough'] == event['endDate']
        dates = [(date(2026,12,11) + timedelta(days=n)).isoformat() for n in range(23)]
        assert [a['datetime'] for t,a in elements if t == 'time' and 'datetime' in a] == dates
        hours = event['location']['openingHoursSpecification']
        assert all(h['validFrom'] == h['validThrough'] for h in hours)
        assert [h['validFrom'] for h in hours] == dates[:21] + ['2026-12-31','2027-01-02']
        assert [(h['opens'],h['closes']) for h in hours[-3:]] == [
            ('10:00','16:00'),('22:00','02:00'),('10:00','14:00')]
        assert '22.00 – 02.00' in html and 'Tot 02.00<small>Daarna gesloten' in html
    else:
        video = nodes['VideoObject']
        assert GUIDE in links
        assert [a['src'] for t,a in elements if t == 'iframe'] == [video['embedUrl']]
        assert video['embedUrl'] == 'https://www.youtube-nocookie.com/embed/jdE7zPho5rs'
        assert video['duration'] == 'PT1M45S' and video['uploadDate'] == '2026-12-28T16:46:28+01:00'
        assert video['thumbnailUrl'] == meta('og:image')
    if file == GUIDE:
        venue = nodes['Event']['location']
        address = venue['address']
        assert venue['hasMap'] in links
        assert 'Burgemeester Lodderstraat 20, 4043 KM Opheusden' in unquote(venue['hasMap'])
        for key in ('streetAddress','postalCode','addressLocality'):
            assert address[key] in html.split('<body>')[1]
    return titles[0], meta('description'), nodes[main_type]


def validate():
    pages = [check_page(file) for file in PAGES]
    for index in (0,1):
        assert len({page[index] for page in pages}) == len(PAGES), 'Dubbele titel of beschrijving'
    video = pages[2][2]
    fonts = re.findall(r'url\((assets/[^)]+\.woff2)\)', (DIST/'fonts.css').read_text(encoding='utf-8'))
    assert len(set(fonts)) == 3 and (DIST/'assets/fonts-LICENSE.txt').is_file()
    for font in fonts:
        data = (DIST/font).read_bytes()
        assert data.startswith(b'wOF2') and sha256(data).hexdigest()[:10] in font
    namespaces = {'s':'http://www.sitemaps.org/schemas/sitemap/0.9','i':'http://www.google.com/schemas/sitemap-image/1.1',
                  'v':'http://www.google.com/schemas/sitemap-video/1.1'}
    sitemap = ET.fromstring((DIST / 'sitemap.xml').read_bytes())
    assert [e.text for e in sitemap.findall('s:url/s:loc',namespaces)] == [BASE+file for file in PAGES]
    clips = sitemap.findall('s:url/v:video', namespaces)
    assert len(clips) == 1 and sitemap[-1].find('v:video',namespaces) is clips[0]
    for tag,key in [('thumbnail_loc','thumbnailUrl'),('player_loc','embedUrl'),('title','name'),
                    ('description','description'),('publication_date','uploadDate')]:
        assert clips[0].findtext('v:'+tag,namespaces=namespaces) == video[key]
    sitemap_images = [e.text for e in sitemap.findall('s:url/i:image/i:loc',namespaces)]
    assert len(sitemap_images) == 3
    assert all((DIST / url.removeprefix(BASE)).is_file() for url in sitemap_images)
    robots = (DIST / 'robots.txt').read_text(encoding='utf-8')
    assert 'Allow: /' in robots and f'Sitemap: {BASE}sitemap.xml' in robots
    assert 'Disallow:' not in robots
    verification = DIST / 'google4244cf326cd58185.html'
    assert verification.read_bytes().strip() == b'google-site-verification: google4244cf326cd58185.html'
    subprocess.run(['node', str(ROOT / 'scripts/update_seo.mjs'), '--check'], check=True)
    print('SEO-controle: metadata, schema, sitemap, alt-teksten, links en afbeeldingsbudget in orde.')


def validate_live():
    from uuid import uuid4
    nonce = uuid4().hex
    def fetch(url):
        try:
            response = urlopen(Request(url, headers={'Cache-Control':'no-cache'}), timeout=20)
        except HTTPError as error:
            response = error
        with response:
            return response.status, response.url, dict(response.headers), response.read()
    urls = [BASE, BASE+'robots.txt', BASE+'sitemap.xml', BASE+'index.html',
            BASE.replace('https:', 'http:'), BASE.replace('https://','https://www.'),
            BASE+'google4244cf326cd58185.html', BASE+'site-version.json', BASE+'pagina-bestaat-niet-'+nonce, BASE+GUIDE, BASE+WATCH]
    with ThreadPoolExecutor(max_workers=4) as pool:
        results = list(pool.map(fetch, urls))
    for i, (status, url, headers, body) in enumerate(results):
        assert status == (404 if i == 8 else 200), (urls[i],status)
        if i in (3,4,5):
            assert url == BASE, f'Omleiding niet canoniek: {url}'
        if i in (0,9,10):
            assert url == urls[i]
            assert 'noindex' not in headers.get('X-Robots-Tag','')
            assert b'application/ld+json' in body
            file = {0:'index.html',9:GUIDE,10:WATCH}[i]
            local = (DIST/file).read_bytes().replace(b'\r\n',b'\n')
            if i == 0:
                from publish import static_home
                assert static_home(body) == static_home(local)
            else:
                assert body == local
        if i in (1,2,6):
            assert body == (DIST / urlsplit(url).path[1:]).read_bytes().replace(b'\r\n',b'\n')
        if i in (6,7):
            assert 'noindex' in headers.get('X-Robots-Tag','')
        if i == 8:
            assert b'Even van de baan geraakt?' in body
        print('HTTP-controle:', status, urls[i])
    current = subprocess.check_output(['git','-C',str(ROOT),'rev-parse','HEAD']).decode().strip()
    assert json.loads(results[7][3])['commit'] == current, 'Live versie loopt achter.'
    print('Live SEO, redirects, Google-verificatie en echte 404 bevestigd voor', current[:12])


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--live', action='store_true')
    args = parser.parse_args()
    validate()
    if args.live:
        validate_live()
