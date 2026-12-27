#!/usr/bin/env python3
"""V64: setiap app dapat folder sendiri supaya Android install sebagai app asing.

Sebab: semua page duduk bawah /staff/. Bila satu app di-install dengan scope '/staff/',
Chrome anggap semua link lain milik app tu. Dengan folder asing (owner/, mkt/, plan/, admin/),
setiap app ada scope sendiri, dan link dalam app kekal dalam folder dia.

Setiap folder = salinan semua page *.html di root, dengan:
  - fail aset (js/, css/, ikon, sop/…) dirujuk ke '../'
  - window.PS_DIR = '<folder>' dan window.PS_HOME = launcher app tu
  - manifest.json sendiri (scope './')
Data dan login sama (satu server, satu localStorage).

Jalankan semula SETIAP kali page *.html di root berubah:  python3 build_apps.py
"""
import json, os, re, shutil

ROOT = os.path.dirname(os.path.abspath(__file__))
APPS = {  # folder: (launcher di root, manifest asal)
    'owner': ('owner.html', 'manifest-owner.json'),
    'mkt': ('mk.html', 'manifest-mk.json'),
    'plan': ('planner.html', 'manifest-planner.json'),
    'admin': ('mgr.html', 'manifest-mgr.json'),
}
PAGES = sorted(f for f in os.listdir(ROOT) if f.endswith('.html'))
ATTR = re.compile(r'''(\b(?:src|href)=)(["'])([^"'#]*?)\2''')


def ubah(html, folder, launcher):
    def f(m):
        u = m.group(3)
        if not u or re.match(r'^(https?:|data:|mailto:|tel:|javascript:|/|\.\./)', u):
            return m.group(0)
        if u in ('./', '.'):
            return m.group(0)
        base = u.split('?')[0]
        if base.endswith('.html') and '/' not in base:  # page lain: kekal dalam folder
            return m.group(0)
        return m.group(1) + m.group(2) + '../' + u + m.group(2)
    html = ATTR.sub(f, html)
    html = re.sub(r'<link rel="manifest" href="[^"]*">', '<link rel="manifest" href="manifest.json">', html)
    html = html.replace("serviceWorker.register('sw.js')", "serviceWorker.register('../sw.js')")
    tanda = '<script>window.PS_DIR=%s;window.PS_HOME=%s;</script>' % (json.dumps(folder), json.dumps(launcher + '?app=1'))
    html = re.sub(r'(<head[^>]*>)', lambda m: m.group(1) + tanda, html, count=1)
    return html


def manifest(asal, launcher):
    m = json.load(open(os.path.join(ROOT, asal)))
    m['id'] = './'
    m['start_url'] = './' + launcher + '?app=1'
    m['scope'] = './'
    for i in m.get('icons', []):
        i['src'] = '../' + i['src']
    for s in m.get('shortcuts', []):
        s['url'] = s['url'] if not s['url'].startswith('./') else s['url']
        for i in s.get('icons', []):
            i['src'] = '../' + i['src']
    return m


for folder, (launcher, man) in APPS.items():
    d = os.path.join(ROOT, folder)
    if os.path.isdir(d):
        shutil.rmtree(d)
    os.makedirs(d)
    for p in PAGES:
        t = open(os.path.join(ROOT, p), encoding='utf-8').read()
        open(os.path.join(d, p), 'w', encoding='utf-8').write(ubah(t, folder, launcher))
    json.dump(manifest(man, launcher), open(os.path.join(d, 'manifest.json'), 'w'), indent=2)
    print(folder, len(PAGES), 'pages')
