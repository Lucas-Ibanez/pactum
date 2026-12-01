"""Refresh checksums after intentional edits. Does not validate the edits."""
import hashlib,json
from pathlib import Path
root=Path(__file__).resolve().parents[3]
entries=[]
brand=root/'design/branding'
scoped=[root/'AGENT.md',root/'README.md',*brand.rglob('*')]
for path in sorted(scoped):
    if not path.is_file() or path.name=='MANIFEST.json' or '__pycache__' in path.parts:continue
    entries.append({'path':path.relative_to(root).as_posix(),'bytes':path.stat().st_size,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()})
manifest={'name':'Pactum branding and design kit','version':'1.1.0','date':'2026-11-30','files':entries}
(root/'MANIFEST.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Manifest refreshed: {len(entries)} files. Run verify_package.py next.')
