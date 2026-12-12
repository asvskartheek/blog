"""Generate the README entry list, blog index, RSS feed and sitemap from posts.json."""
import datetime as dt
import json
import re
from email.utils import format_datetime
from html import escape
from pathlib import Path
from xml.etree import ElementTree as ET

root = Path(__file__).parent
base = 'https://asvskartheek.github.io/blog/'
posts = sorted(json.loads((root / 'posts.json').read_text()), key=lambda p:p['date'], reverse=True)
if len(set(p['slug'] for p in posts)) != len(posts):
    raise ValueError('Duplicate slug')
readme = root / 'README.md'
text = readme.read_text(encoding='utf-8')
start, end = '<!-- entries:start -->', '<!-- entries:end -->'
if text.count(start) != 1 or text.count(end) != 1 or text.index(start) >= text.index(end):
    raise ValueError('README.md needs one ordered pair of entry markers')
entries = []
feed = ET.Element('rss', version='2.0')
channel = ET.SubElement(feed,'channel')
for key, value in [('title','Kartheek Akella · Field Notes'),('link',base),('description','Interactive essays by Kartheek Akella')]:
    ET.SubElement(channel,key).text=value
site = ET.Element('urlset',xmlns='http://www.sitemaps.org/schemas/sitemap/0.9')
ET.SubElement(ET.SubElement(site,'url'),'loc').text=base
cards = []
for i, post in enumerate(posts):
    slug=post['slug']
    if not re.fullmatch('[a-z0-9-]+',slug):
        raise ValueError(slug)
    for f in ['index.html','poster.svg']:
        if not (root/slug/f).is_file():
            raise FileNotFoundError(slug+'/'+f)
    when = dt.datetime.strptime(post['date'],'%Y-%m-%d').replace(tzinfo=dt.timezone(dt.timedelta(hours=5,minutes=30)))
    url=base+slug+'/'
    label = escape(' '.join(post['title'].split()), quote=False)
    label = re.sub(r'([\\\[\]*_`])', r'\\\1', label)
    entries.append(f"- [{label}]({url})")
    item=ET.SubElement(channel,'item')
    for key,value in [('title',post['title']),('link',url),('guid',url),('pubDate',format_datetime(when)),('description',post['summary'])]:
        ET.SubElement(item,key).text=value
    ET.SubElement(ET.SubElement(site,'url'),'loc').text=url
    p={k:escape(v) for k,v in post.items()}
    cards.append(f'''<a class="feature" href="{slug}/"><img src="{slug}/poster.svg" alt="{p['alt']}" {'loading="lazy"' if i else ''}>
<div><div class="meta">{p['topic']} &nbsp; / &nbsp; {when:%d %b %Y}</div>
<h2>{p['title']}</h2><p>{p['summary']}</p><b>Read the essay ↗</b><div class="format">{p['format']}</div></div></a>''')
for filename,element in [('feed.xml',feed),('sitemap.xml',site)]:
    ET.indent(element)
    ET.ElementTree(element).write(root/filename, encoding='utf-8',xml_declaration=True)
template=(root/'home.template').read_text()
(root/'index.html').write_text(template.replace('<!-- POSTS -->','\n'.join(cards)))
before = text.split(start, 1)[0]
after = text.split(end, 1)[1]
readme.write_text(before + "\n".join([start, *entries, end]) + after, encoding="utf-8")
