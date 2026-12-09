# Jana fail CS untuk app dari sumber Apps Script (ui_*.html) supaya kod sentiasa sama.
import re,os,sys
SRC='/home/claude/build/src'; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'cs')
names=['core','dashboard','leads','fta','reminder','queue','settings','start']
for n in names:
    s=open(f'{SRC}/ui_{n}.html').read().strip()
    s=re.sub(r'^<script>\s*','',s); s=re.sub(r'\s*</script>$','',s)
    open(f'{OUT}/{n}.js','w').write(s+'\n')
s=open(f'{SRC}/ui_style.html').read().strip()
s=re.sub(r'^<style>\s*','',s); s=re.sub(r'\s*</style>$','',s)
open(f'{OUT}/style.css','w').write(s+'\n')
print('ok', os.listdir(OUT))
