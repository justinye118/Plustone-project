from pathlib import Path
import re,base64
import sys
output=Path(sys.argv[1])
output.mkdir(exist_ok=True,parents=True)
if output.resolve()==Path.cwd(): raise ValueError("Choose a separate output directory")
for n in ['index','interactive','film','water','removal','load','meeting']:
 p=Path(n+'.html')
 s=p.read_text()
 s=re.sub(r'<link rel="?stylesheet"? href="?([\w./-]+)"?>',lambda m:'<style>'+Path(m[1]).read_text()+'</style>',s)
 s=re.sub(r'<script src="?([\w./-]+)"?></script>',lambda m:'<script>'+Path(m[1]).read_text()+'</script>',s)
 for a,mime in [('assets/mark.png','image/png'),('assets/hongye-mark.svg','image/svg+xml')]:
  s=s.replace('src='+a,'src="'+a+'"').replace('"'+a+'"','"data:'+mime+';base64,'+base64.b64encode(Path(a).read_bytes()).decode()+'"')
 Path(output,p.name).write_text(s)
