#!/usr/bin/env python3
"""Assemble index.html and modules-meta.js from src/*.html. Run: python3 build.py"""
import re, json, pathlib
R = pathlib.Path(__file__).parent
S = R / 'src'
read = lambda n: (S / n).read_text(encoding='utf-8')

parts = [read('v100.html'), read('v101.html')]
body = ''.join(parts)

arts = re.findall(r'<article class="feature"([^>]*)id="([^"]+)"([^>]*)>.*?<h5>(.*?)</h5>', body, flags=re.S)
mods = []
for pre, mid, post, title in arts:
    attrs = pre + post
    g = lambda k, d='': (re.search(k + r'="([^"]*)"', attrs) or [None, d])[1]
    mods.append(dict(id=mid, title=re.sub('<.*?>', '', title), ver=g('data-ver'), open=int(g('data-open', '0')), dep=g('data-dep'), nav=g('data-nav')))

def nav_ul(ver):
    return ''.join(f'<li><a href="#{m["id"]}" data-route>{m["nav"] or m["title"]}</a></li>' for m in mods if m['ver'] == ver)

nav = f'''<li class="nav-version"><button type="button" data-route data-target="v100" aria-expanded="false" aria-controls="nav-v100"><span>1.0.0 · 全免费</span><i aria-hidden="true"></i></button><ul id="nav-v100" hidden><li><a href="#v100-overview" data-route>版本总览</a></li>{nav_ul('1.0.0')}</ul></li>
<li class="nav-version"><button type="button" data-route data-target="v101" aria-expanded="false" aria-controls="nav-v101"><span>1.0.1 · 订阅变现</span><i aria-hidden="true"></i></button><ul id="nav-v101" hidden><li><a href="#v101-overview" data-route>版本总览</a></li>{nav_ul('1.0.1')}</ul></li>
<li><a href="#decisions" data-route>变更记录</a></li>'''

meta = {m['id']: dict(version=m['ver'], title=m['title'], status='已确认' if m['open'] == 0 else '部分待确认', open=m['open'], depends=m['dep']) for m in mods}
(R / 'modules-meta.js').write_text('window.PRD_META=' + json.dumps(meta, ensure_ascii=False, indent=0) + ';\n', encoding='utf-8')

# refresh the 待确认 counts in the 1.0.1 overview table from each article's data-open
for m in mods:
    if m['ver'] == '1.0.1':
        body = re.sub(r'(<tr><td><a href="#%s">.*?</td><td>.*?</td><td>)\d+(</td></tr>)' % re.escape(m['id']), r'\g<1>%d\g<2>' % m['open'], body, count=1)
html = read('shell.html').replace('{{STYLE}}', read('style.css')).replace('{{NAV}}', nav).replace('{{BODY}}', body).replace('{{HEADER}}', read('header.html')).replace('{{TAIL}}', read('tail.html'))
(R / 'index.html').write_text(html, encoding='utf-8')
print('modules:', len(mods), 'index.html chars:', len(html))
