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
APPS = {  # folder: (launcher di root, manifest asal, ikon, nama di skrin login)
    'owner': ('owner.html', 'manifest-owner.json', 'owner', 'PRO<span>Smile</span> Owner'),
    'dr': ('dr.html', 'manifest-dr.json', 'dr', 'PRO<span>Smile</span> Dr'),   # Dr, dan Owner sebagai Dr (gaji sendiri, hantar kes)
    'mkt': ('mk.html', 'manifest-mk.json', 'mk', 'Pusat <span>Marketing</span>'),
    'plan': ('planner.html', 'manifest-planner.json', 'planner', 'BDL <span>Planner</span>'),
    'admin': ('mgr.html', 'manifest-mgr.json', 'mgr', 'Pusat <span>Admin</span>'),
    'akaun': ('akn.html', 'manifest-akn.json', 'akn', 'Pusat <span>Accounting</span>'),   # V105: Accounting install sendiri
    'bdl': ('lab.html', 'manifest-lab.json', 'lab', 'Pusat <span>Lab</span>'),   # Pusat Lab: owner lab + staf lab
    # V201: pusat tanpa launcher. Folder sendiri supaya logo, skrin kunci dan skop bukan PROSmile Staf.
    'pcs': ('cs.html', 'manifest-cs.json', 'cs', 'Pusat <span>CS</span>'),
    'pstok': ('stock.html', 'manifest-stok.json', 'stok', 'Pusat <span>Stok</span>'),
    'pekerja': ('employee.html', 'manifest-emp.json', 'emp', 'Employee'),
    'buangdata': ('buang.html', 'manifest-buang.json', 'buang', 'Buang <span>data</span>'),
    'bdldr': ('lab.html', 'manifest-bdldr.json', 'bdldr', 'BDL <span>Dr</span>'),   # BDL Dr: semua Dr (PROSmile + luar) hantar kes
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
    tanda = '<script>window.PS_DIR=%s;window.PS_HOME=%s;</script>' % (json.dumps(folder), json.dumps(launcher + '?app=1')) + '<script src="../js/pasang.js"></script>'
    html = re.sub(r'(<head[^>]*>)', lambda m: m.group(1) + tanda, html, count=1)
    return html


def manifest(asal, launcher):
    m = json.load(open(os.path.join(ROOT, asal)))
    m['id'] = m['id'] if m['id'].startswith('/staff/') else './'   # app lama kekal './' (jangan tukar: app yang dah di-install ikut id ni)
    m['start_url'] = './' + launcher + '?app=1'
    m['scope'] = './'
    for i in m.get('icons', []):
        i['src'] = '../' + i['src']
    for s in m.get('shortcuts', []):
        s['url'] = s['url'] if not s['url'].startswith('./') else s['url']
        for i in s.get('icons', []):
            i['src'] = '../' + i['src']
    return m


for folder, (launcher, man, ik, jenama) in APPS.items():
    d = os.path.join(ROOT, folder)
    if os.path.isdir(d):
        shutil.rmtree(d)
    os.makedirs(d)
    for p in PAGES:
        t = open(os.path.join(ROOT, p), encoding='utf-8').read()
        t = ubah(t, folder, launcher)
        if p == 'index.html':  # skrin login / kunci ikut app tu, bukan logo Staf
            nama = re.sub(r'<[^>]+>', '', jenama)
            t = t.replace('../icon-192.png', '../icon-%s-192.png' % ik).replace('../apple-touch-icon.png', '../apple-touch-icon-%s.png' % ik)
            t = t.replace('PRO<span>Smile</span> Staf', jenama).replace('<title>PROSmile Staf</title>', '<title>%s</title>' % nama)
            t = t.replace('content="PROSmile Staf"', 'content="%s"' % nama)
            if folder in ('plan', 'bdl', 'bdldr'):
                t = t.replace('Klinik Pergigian PROSmile Kuantan', 'Bobby Dental Lab')
        if p == 'staf.html':  # nama dalam senarai app terbuka di phone
            t = t.replace('<title>PROSmile Staf</title>', '<title>%s</title>' % re.sub(r'<[^>]+>', '', jenama))
        if p == 'lab.html' and folder == 'bdldr':
            t = t.replace('Pusat Lab', 'BDL Dr').replace('icon-lab-192', 'icon-bdldr-192').replace('apple-touch-icon-lab', 'apple-touch-icon-bdldr').replace('Put the Lab app', 'Put this app')
        if p == 'marketing.html' and folder == 'mkt':  # terus rupa Marketing, tiada kilasan header Owner
            t = t.replace('<body>', '<body class="mkapp"><style>body.mkapp .ps-side,body.mkapp .ps-top,body.mkapp .ps-pl,body.mkapp .ps-bot{display:none!important}</style>', 1)
        open(os.path.join(d, p), 'w', encoding='utf-8').write(t)
    m = manifest(man, launcher)
    if folder == 'mkt':  # terus ke Marketing, langkau page launcher
        m['start_url'] = './marketing.html?app=mk#planner'
    json.dump(m, open(os.path.join(d, 'manifest.json'), 'w'), indent=2)
    print(folder, len(PAGES), 'pages')
