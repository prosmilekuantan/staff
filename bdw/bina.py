#!/usr/bin/env python3
"""Bobby Dental Works: bina carousel 1080 x 1350 ikut style tetap.
Guna: python3 bina.py kes.json folder_hasil   (gambar dirujuk relatif kepada kes.json)
Perlu: pip install playwright, dan Google Chrome atau Chromium."""
import base64, html, json, mimetypes, os, random, shutil, sys
SINI = os.path.dirname(os.path.abspath(__file__)); BIRU = '#2f4b5c'
b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
def teks(t): return html.escape(str(t)).replace('\n', '<br>')

def berus(w, h, seed):
    """Calitan berus: badan padat, hujung kanan berbulu."""
    r = random.Random(seed); n = 26; out = []
    for i in range(n):
        f = i / (n - 1); y = 8 + f * (h - 16); tepi = abs(f - .5) * 2
        x0 = r.uniform(0, 16) + (w * .06 * r.random() if tepi > .8 else 0); x1 = w - r.uniform(0, 14) - (w * .16 * r.random() if tepi > .55 else 0)
        t = h / n * 1.9; c = -6 * (1 - f) + r.uniform(-1.5, 1.5)
        out.append('<path d="M%.0f %.1f Q%.0f %.1f %.0f %.1f" stroke="%s" stroke-width="%.1f" fill="none"/>' % (x0, y + 5, w * .5, y + c * .6, x1, y - 3, BIRU, t))
    for k in range(5):
        y = r.choice([r.uniform(6, h * .22), r.uniform(h * .8, h - 6)]); x = w * r.uniform(.72, .9)
        out.append('<path d="M%.0f %.1f L%.0f %.1f" stroke="#fff" stroke-width="%.1f"/>' % (x, y, w, y - 2, r.uniform(1, 2.4)))
    return '<svg class="bs" width="%d" height="%d" viewBox="0 0 %d %d">%s</svg>' % (w, h, w, h, ''.join(out))
def sepanduk(t, w=560, h=112, kelas='', seed=None): return '<div class="sp %s" style="width:%dpx;height:%dpx">%s<span style="line-height:%dpx">%s</span></div>' % (kelas, w, h, berus(w, h, seed or t), h, teks(t))

class Bina:
    def __init__(s, asas): s.asas = asas
    def g(s, x, kelas='', wm=True):
        """x = 'fail.jpg' atau {"fail":..., "fokus":"50% 40%", "zum":1.0}. Gambar dipotong sahaja, tak diubah."""
        x = {'fail': x} if isinstance(x, str) else x; p = os.path.join(s.asas, x['fail']); m = mimetypes.guess_type(p)[0] or 'image/jpeg'; z = float(x.get('zum', 1)); f = x.get('fokus', '50% 50%')
        return '<div class="gb %s"><img src="data:%s;base64,%s" style="object-position:%s;transform:scale(%s);transform-origin:%s">%s</div>' % (kelas, m, b64(p), f, z, f, '<i class="wm">BOBBYDENTALWORKS</i>' if wm else '')
    def kulit(s, d): return '<div class="kd">%s%s</div><div class="kb">%s<h1>%s</h1><h2>%s</h2></div>' % (s.g(d['before'], wm=False), s.g(d['after'], wm=False), berus(1180, 430, 'kulit'), teks(d['tajuk']), teks(d.get('sub', '')))
    def sejarah(s, d):
        P = ''.join('<p>%s</p>' % teks(x) for x in d['teks'])
        return '<div class="sj%s">%s%s</div>%s' % (' lb' if d.get('bawah') else '', sepanduk(d.get('tajuk', 'CASE HISTORY'), 440), P, s.g(d['sisi'], 'ss' + (' bw' if d.get('bawah') else '')) if d.get('sisi') else '')
    def analisis(s, d):
        G = ''.join(s.g(x) for x in d['gambar'][:2]); B = ''.join(sepanduk(b['tajuk'], 560, 104) + '<div class="bt">%s</div>' % ''.join('<div>%s</div>' % teks(x) for x in b['teks']) for b in d['blok'])
        return '<div class="an g%d">%s</div>%s' % (len(d['gambar'][:2]), G, B)
    def dua(s, d): return ''.join('<div class="du">%s<div class="dc">%s<div>%s</div></div></div>' % (s.g(x['gambar']), sepanduk(x['tajuk'], 450, 120, 'ki'), teks(x['teks'])) for x in d['langkah'][:2])
    def kajian(s, d):
        mx = max(x['nilai'] for x in d['bar']); u = d.get('unit', '')
        B = ''.join('<div class="br"><span>%s</span><i style="width:%.0fpx;background:%s"></i><b>%s%s</b></div>' % (teks(x['nama']), x['nilai'] / mx * 470, BIRU if x.get('utama') else '#b9c4cb', teks(x.get('label', x['nilai'])), teks(u)) for x in d['bar'])
        K = sepanduk(d.get('kes_tajuk', 'IN THIS CASE'), 560, 104) + '<div class="bt">%s</div>' % ''.join('<div>%s</div>' % teks(x) for x in d['kes']) if d.get('kes') else ''
        if len(d['bar']) <= 3: B = '<div class="bb">%s</div>' % B
        return '<div class="tw">BOBBYDENTALWORKS</div>%s<div class="kt">%s</div>%s<div class="kn">%s</div>%s<div class="rj">%s</div>' % (sepanduk('EVIDENCE', 560, 112), teks(d['soalan']), B, teks(d['rumusan']), K, teks(d['rujukan']))
    def tip(s, d):
        return '<div class="tw">BOBBYDENTALWORKS</div>%s<ol class="tp">%s</ol>%s<div class="tq">%s</div>' % (sepanduk(d.get('tajuk', 'CHAIRSIDE TIPS'), 620, 124), ''.join('<li><span>%s</span></li>' % teks(x) for x in d['tip'][:4]), sepanduk(d.get('soal_tajuk', 'YOUR TURN'), 480, 110), teks(d['soalan']))

def main():
    kes, out = sys.argv[1], sys.argv[2]; D = json.load(open(kes, encoding='utf-8')); b = Bina(os.path.dirname(os.path.abspath(kes))); os.makedirs(out, exist_ok=True)
    css = open(os.path.join(SINI, 'gaya.css'), encoding='utf-8').read().replace('BIRU', BIRU).replace('FONTB64', b64(os.path.join(SINI, 'pompiere.woff2')))
    from playwright.sync_api import sync_playwright
    exe = next((p for p in map(shutil.which, ['google-chrome', 'chromium', 'chromium-browser']) if p), None)
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path=exe, args=['--no-sandbox']) if exe else p.chromium.launch(); pg = br.new_page(viewport={'width': 1080, 'height': 1350}); salah = 0
        for i, x in enumerate(D['slide'], 1):
            pg.set_content('<!doctype html><meta charset="utf-8"><style>%s</style><body class="%s">%s</body>' % (css, x['jenis'], getattr(b, x['jenis'])(x))); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(150)
            over = pg.evaluate("""() => [...document.querySelectorAll('.bt,.sj,.rj,.tq,.dc>div,.kn,h1,h2,.tp,.br')].filter(e => { const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(); return r.bottom > 1346 || r.right > 1076 || r.left < 4; }).map(e => e.textContent.slice(0, 40)).concat((() => { const a = document.querySelector('.rj'), b = [...document.querySelectorAll('.bt')].pop(); return a && b && b.getBoundingClientRect().bottom > a.getBoundingClientRect().top - 8 ? ['rujukan bertindih'] : []; })())""")
            if over: salah = 1; print('TEKS TERLALU PANJANG slide', i, over)
            pg.screenshot(path=os.path.join(out, 'BDW %02d %s.jpg' % (i, x['jenis'])), type='jpeg', quality=93)
        br.close(); print(len(D['slide']), 'slide siap di', out); sys.exit(salah)
if __name__ == '__main__': main()
