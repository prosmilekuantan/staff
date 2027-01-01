#!/usr/bin/env python3
"""Jana js/lab/latih-lab.js: Practice mode app Lab dan Pusat Lab, guna kod server Pusat Lab yang SEBENAR atas Sheet olok-olok.
Kod server duduk dalam repo prosmilekuantan/admin (pusat-lab/). Guna: python3 build_latih_lab.py ../admin/pusat-lab
Setup.gs tak dimasukkan (ada email owner)."""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); S = sys.argv[1] if len(sys.argv) > 1 else os.path.join(D, '../admin/pusat-lab')
b = lambda p: open(p, encoding='utf-8').read()
kod = b(os.path.join(S, 'ujian/tiruan.js')) + '\nconst OWNER = [];\n' + '\n'.join(b(os.path.join(S, f + '.gs')) for f in ['Asas', 'Masuk', 'Kes', 'Invois', 'Fail', 'Klien', 'Denture', 'Aligner', 'Noti', 'NotiKunci', 'Stl', 'Buang', 'Ipr', 'Label', 'StlBatch', 'Model']) + '\n' + b(os.path.join(D, 'js/lab/latih-benih.js'))
open(os.path.join(D, 'js/lab/latih-lab.js'), 'w', encoding='utf-8').write('/* DIJANA oleh build_latih_lab.py · jangan ubah di sini. Practice mode Lab: tiada apa dihantar ke server. */\nwindow.LATIHLAB = (function () {\n' + kod + '\n})();\n')
print('ok latih-lab.js', len(kod))
