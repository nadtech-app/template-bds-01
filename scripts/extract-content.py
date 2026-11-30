#!/usr/bin/env python3
"""Convert the archived Novasky WordPress snapshots into page content data."""
import json
import re
from pathlib import Path
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
BACKUP = Path('/Users/nad/Documents/GitHub/.wp-dump-backup-2026-11-30/template-bds-01/src/data/novasky')
OUT = ROOT / 'src/data/content.json'
route_file = ROOT / 'src/data/novasky/routes.json'
if route_file.exists():
    routes = json.loads(route_file.read_text())
else:
    existing = json.loads((ROOT / 'src/data/content.json').read_text())
    routes = {path: {key: page[key] for key in ('title', 'lang', 'description', 'image', 'kind')} for path, page in existing['pages'].items()}
pages = json.loads((BACKUP / 'pages.json').read_text())
shells = json.loads((BACKUP / 'shells.json').read_text())

def clean_html(node):
    for el in node.select('script,style,iframe,form,button,input,select,textarea'):
        el.decompose()
    for el in [node, *node.find_all(True)]:
        for attr in list(el.attrs):
            if attr in ('class', 'id', 'style') or attr.startswith('on') or attr in ('srcset', 'sizes', 'decoding', 'loading', 'data-aos', 'data-id'):
                del el.attrs[attr]
        if el.name == 'img' and el.get('src', '').startswith('/'):
            pass
    return str(node)

def page_title(soup, fallback):
    title = soup.select_one('h1') or soup.select_one('h2')
    return title.get_text(' ', strip=True) if title else fallback

def make_sections(soup):
    root = soup.body or soup
    sections = []
    for node in root.find_all(['section', 'article'], recursive=False):
        headings = node.find_all(['h1','h2','h3','h4'], recursive=True)
        paragraphs = [p.get_text(' ', strip=True) for p in node.find_all('p') if p.get_text(' ', strip=True)]
        images = []
        for img in node.find_all('img'):
            src = img.get('src') or ''
            if src.startswith('/sites/') and src not in images: images.append(src)
        links = []
        for a in node.find_all('a', href=True):
            label = a.get_text(' ', strip=True)
            if label and a['href'].startswith('/'):
                links.append({'label':label, 'href':a['href']})
        text = node.get_text(' ', strip=True)
        if not text and not images: continue
        card_nodes = node.select('.project-item, .post-item, .career-item, .news-item')
        cards = []
        for card in card_nodes:
            link = card.find('a', href=True)
            title_node = card.find(['h2', 'h3', 'h4'])
            img = card.find('img')
            card_title = title_node.get_text(' ', strip=True) if title_node else (link.get_text(' ', strip=True) if link else '')
            if card_title:
                cards.append({'title': card_title, 'href': link['href'] if link else '', 'image': img.get('src', '') if img else '', 'text': card.get_text(' ', strip=True)[:360]})
        sections.append({
            'title': headings[0].get_text(' ', strip=True) if headings else '',
            'subtitle': headings[1].get_text(' ', strip=True) if len(headings) > 1 else '', 'cards': cards,
            'text': paragraphs[:8], 'images': images[:12], 'links': links[:12],
            'body': clean_html(node) if node.name == 'article' and 'post-details' in ' '.join(node.get('class', [])) else ''
        })
    if not sections:
        for node in root.find_all(['div'], recursive=False):
            text = node.get_text(' ', strip=True)
            if not text: continue
            hs = node.find_all(['h1','h2','h3'], recursive=True)
            imgs = list(dict.fromkeys(i.get('src') for i in node.find_all('img') if (i.get('src') or '').startswith('/sites/')))
            sections.append({'title':hs[0].get_text(' ',strip=True) if hs else '', 'subtitle':'', 'cards':[], 'text':[text[:2500]], 'images':imgs[:12], 'links':[], 'body':''})
    return sections

def kind_for(path, route):
    if path in ('/','/en/'): return 'home'
    if path.rstrip('/') in ('/du-an', '/en/du-an-en'): return 'project-list'
    if path.rstrip('/') in ('/tuyen-dung', '/en/tuyen-dung-en'): return 'careers'
    if any(key in path for key in ('/tin-tuc-noi-bo', '/tin-tuc-thi-truong', '/su-kien')): return 'news-list'
    if route.get('kind'):
        return route['kind']
    body = route.get('bodyClass','')
    if 'single-project' in body: return 'project'
    if 'single-post' in body: return 'article'
    if 'single-career' in body: return 'job'
    if 'tax-project-category' in body: return 'project-category'
    if 'archive' in body: return 'listing'
    if 'news-page' in body or '/tin-tuc' in path or '/su-kien/' in path: return 'news-list'
    if '/tuyen-dung/' in path and path.rstrip('/').count('/') == 1: return 'careers'
    if '/gioi-thieu' in path: return 'about'
    if '/lien-he' in path: return 'contact'
    if 'privacy' in path or 'chinh-sach' in path or 'dieu-khoan' in path: return 'policy'
    return 'page'

content = {}
for path, meta in routes.items():
    markup = pages.get(path, {}).get('html','')
    soup = BeautifulSoup(markup, 'html.parser')
    title = page_title(soup, meta.get('title','').split('|')[0].strip())
    sections = make_sections(soup)
    # Long editorial copy is the sole rich text field and is limited to article pages.
    body_html = ''
    if kind_for(path,meta) == 'article':
        article = soup.select_one('.post-content') or soup.select_one('article')
        if article:
            for heading in article.find_all('h1'): heading.decompose()
            body_html = clean_html(article)
        sections = []
    content[path] = {'path':path, 'title':title, 'lang':meta.get('lang','vi'), 'kind':kind_for(path,meta), 'image':meta.get('image',''), 'description':meta.get('description',''), 'sections':sections, 'body':body_html}

shell = shells[next(iter(shells))]
header = BeautifulSoup(shell['header']['html'], 'html.parser')
menu = []
nav = header.select_one('.nav-right.header-nav-main') or header.select_one('.header-nav-main')
for item in (nav.find_all('li', recursive=False) if nav else []):
    a = item.find('a', href=True, recursive=False)
    if not a: continue
    children = [{'label':x.get_text(' ',strip=True), 'href':x['href']} for x in item.select('.sub-menu a[href]')]
    menu.append({'label':a.get_text(' ',strip=True), 'href':a['href'], 'children':children})
footer = BeautifulSoup(shell['footer']['html'], 'html.parser')
footer_text = [x.get_text(' ',strip=True) for x in footer.select('p,h2,h3') if x.get_text(' ',strip=True)]
logo = header.select_one('#logo img')
data = {'site': {'name':'NOVASKY','logo':logo.get('src') if logo else '', 'menu':menu, 'footer':footer_text[:12]}, 'pages':content}
OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
print(f'Wrote {len(content)} structured routes to {OUT}')
