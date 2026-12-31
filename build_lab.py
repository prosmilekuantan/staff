#!/usr/bin/env python3
"""Jana js/lab/dr.js dan js/lab/staf.js terus dari mockup (lab/src/*.dc.html).
Mockup = sumber kebenaran. Tampalan kecil di bawah hanya untuk sambung data sebenar (nama, tarikh hari ni, owner sahaja, dll).
Guna: python3 build_lab.py"""
import json, os, re
D = os.path.dirname(os.path.abspath(__file__))

STRIP = ('<sc-if value="{{stripOn}}" hint-placeholder-val="{{ true }}"><div style="background: {{stripBg}}; color: #111; display: flex; align-items: center; gap: 6px; padding: 6px 12px; font-size: 12px; font-weight: 800; flex-wrap: wrap">'
         '<span style="flex: 1; min-width: 140px">{{stripTeks}}</span>'
         '<sc-if value="{{winOn}}" hint-placeholder-val="{{ false }}"><button onClick="{{tukarWin}}" style="min-height: 30px; padding: 0 10px; border: 1px solid #111; border-radius: 8px; background: #fff; font-weight: 800; font-size: 11.5px">{{winBtn}}</button></sc-if>'
         '<sc-if value="{{latihOn}}" hint-placeholder-val="{{ false }}"><button onClick="{{latihReset}}" style="min-height: 30px; padding: 0 10px; border: 1px solid #111; border-radius: 8px; background: transparent; font-weight: 800; font-size: 11.5px">Reset</button></sc-if>'
         '<button onClick="{{bukaTetap}}" style="min-height: 30px; padding: 0 10px; border: 1px solid #111; border-radius: 8px; background: transparent; font-weight: 800; font-size: 11.5px">Settings</button>'
         '<button onClick="{{modeTukar}}" style="min-height: 30px; padding: 0 10px; border: 0; border-radius: 8px; background: #111; color: #fff; font-weight: 800; font-size: 11.5px">{{modeBtn}}</button></div></sc-if>\n')

def tampal(t, ganti):
    for a, b in ganti:
        n = t.count(a)
        if n < 1: raise SystemExit('Tampalan tak jumpa: ' + a[:90])
        t = t.replace(a, b)
    return t

def pecah(t):
    tpl = t[t.index('<x-dc>') + 6:t.index('</x-dc>')]
    tpl = re.sub(r'<helmet>.*?</helmet>', '', tpl, flags=re.S).strip()
    js = t[t.index('class Component'):t.rindex('</script>')].strip()
    return tpl, js

def bina(src, nama_tpl, nama_kelas, out, g_tpl, g_js):
    t = open(os.path.join(D, 'lab/src', src), encoding='utf-8').read()
    tpl, js = pecah(t)
    tpl = tampal(tpl, [('width: 390px; height: 844px;', 'width: 100%; max-width: 560px; margin: 0 auto; height: 100vh; height: 100dvh;')] + g_tpl)
    tpl = tpl.replace('</header>', '</header>\n' + STRIP, 1)
    js = tampal(js, [('class Component extends DCLogic', 'class ' + nama_kelas + ' extends DCLogic')] + g_js)
    body = ('// DIJANA oleh build_lab.py dari lab/src/' + src + ' · jangan ubah di sini, ubah mockup kemudian jalankan build_lab.py\n'
            'const ' + nama_tpl + ' = ' + json.dumps(tpl, ensure_ascii=False) + ';\n' + js + '\n')
    open(os.path.join(D, 'js/lab', out), 'w', encoding='utf-8').write(body)
    print('ok', out, len(body))

HARI = "new Date(Date.now() + 288e5).toISOString().slice(0, 10)"
bina('Lab.dc.html', 'LAB_TPL_DR', 'LabDrBase', 'dr.js',
     [('>Dr Bobby</span>', '>{{drNama}}</span>')],
     [("const HARI = '2026-12-26'", 'const HARI = ' + HARI),
      ("st: 0, rm: jum, f: JSON.parse(JSON.stringify(F))", "st: 0, rm: jum, due: F.dueMode === 'Urgent' ? urgD : std, urg: F.dueMode === 'Urgent', pct: F.dueMode === 'Urgent' ? peluang : 0, f: JSON.parse(JSON.stringify(F))")])

bina('LabStaf.dc.html', 'LAB_TPL_STAF', 'LabStafBase', 'staf.js',
     [('Daus · Lab', '{{namaSaya}}'),
      ('<div style="font-size: 12px; color: #777; text-align: center">Clock in, leave and payslip stay in the Staff app.</div>',
       '<div style="background: #fff; border-radius: 16px; padding: 12px 14px; display: flex; justify-content: space-between; align-items: center; gap: 8px"><div><div style="font-weight: 900">📦 Lab stock</div><div style="font-size: 12px; color: #666">Check stock and request restock</div></div><button onClick="{{bukaStok}}" style="min-height: 38px; padding: 0 14px; border: 0; border-radius: 10px; background: #111; color: #d4af37; font-weight: 900">Open</button></div>'
       '<div style="font-size: 12px; color: #777; text-align: center">Clock in, leave and payslip stay in the Staff app.</div>')],
     [("[B('(Demo) Owner passes QC', () => { upK(k.kod, { st: 'out', chk: [] }); this.say('QC passed. Moved to Case out.'); })]",
       "(this.isOwner ? [B('Pass QC ✓', () => { upK(k.kod, { st: 'out', chk: [] }); this.say('QC passed. Moved to Case out.'); }, 'gold')] : [])"),
      ("[B('(Demo) Owner verifies → Paid', () => { upSh(sh.id, { st: 'paid' }); this.say('Payment verified. Moved to Paid.'); })]",
       "(this.isOwner ? [B('Verify payment → Paid', () => { upSh(sh.id, { st: 'paid' }); this.say('Payment verified. Moved to Paid.'); }, 'gold')] : [B('Waiting for owner to verify', () => this.say('The owner verifies payment slips'))])"),
      ("B('Query Dr', () => set({ chat: k.kod, msgs: [] }))", "B('Query Dr', () => this.bukaChat(k.kod))"),
      ("'Daus · just now'", "this.siapa() + ' · ' + new Date().toLocaleTimeString('en-MY', { hour: 'numeric', minute: '2-digit' })"),
      ("'Daus'", "this.siapa()"),
      ("'Invoices emailed to the doctors and clinics'", "'Invoices issued'"),
      ("'Reminder sent to ' + sh.dr + ' and ' + sh.klinik", "'Reminder noted for ' + sh.klinik"),
      ("'Invoice re-sent by email'", "'Marked as re-sent'"),
      ("'Invoices re-sent'", "'Marked as re-sent'"),
      ("'Reminders sent to ' + SELSH.length + ' clinic' + (SELSH.length > 1 ? 's' : '')", "'Reminder noted · ' + SELSH.length + ' clinic' + (SELSH.length > 1 ? 's' : '')"),
      ("const jual = 4120,", "const jual = this.jualBulan ? this.jualBulan() : 4120,"),
      # V73: terms & tier dari Settings laptop (tetapan.html › Lab)
      ("TERMS = 14;", "TERMS = (this.labSet && this.labSet().terms) || 14;"),
      ("target = [[5000, 500], [8000, 800], [10000, 1000]]", "target = (this.labSet && this.labSet().tier) || [[5000, 500], [8000, 800], [10000, 1000]]"),
      ("Math.round(jual / 5000 * 100)", "Math.round(jual / target[0][0] * 100)")])

bina('LabOwner.dc.html', 'LAB_TPL_OWNER', 'LabOwnerBase', 'owner.js', [], [("TERMS = 14;", "TERMS = (this.labSet && this.labSet().terms) || 14;")])
bina('Planner.dc.html', 'LAB_TPL_PLAN', 'LabPlannerBase', 'planner.js', [], [])
bina('Invoice.dc.html', 'LAB_TPL_INV', 'InvBase', 'invoice.js', [], [])
