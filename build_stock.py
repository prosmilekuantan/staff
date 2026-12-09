# Jana fail Stock untuk app dari sumber Apps Script Stock (*.html) supaya kod sentiasa sama.
import re,os
SRC='/home/claude/stock/src'; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'stock')
def js(n):
    s=open(f'{SRC}/{n}.html').read().strip()
    return re.sub(r'\s*</script>$','',re.sub(r'^<script>\s*','',s))+'\n'
app=js('App'); i=app.index("api('getBoot')")
open(f'{OUT}/app.js','w').write(app[:i].rstrip()+'\n')
open(f'{OUT}/boot.js','w').write('// Mula app Stock (dipisah dari App.html supaya sambungan app dipasang dulu).\n'+app[i:])
for n,f in [('InventoryView','inventory'),('BuyingView','buying'),('SettingView','setting')]:
    open(f'{OUT}/{f}.js','w').write(js(n))
s=open(f'{SRC}/Styles.html').read()
css=re.search(r'<style>(.*)</style>',s,re.S).group(1).strip()
open(f'{OUT}/style.css','w').write(css+'\n')
print('ok',sorted(os.listdir(OUT)))
