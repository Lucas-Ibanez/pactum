"""Offline integrity check, Python standard library only. Not a frontend test."""
import hashlib, json, re, sys
from pathlib import Path
from xml.etree import ElementTree as ET

root=Path(__file__).resolve().parents[1]
package_root=Path(__file__).resolve().parents[3]
errors=[]
def require(condition,message):
    if not condition: errors.append(message)

manifest_path=package_root/'MANIFEST.json'
if manifest_path.exists():
    manifest=json.loads(manifest_path.read_text(encoding='utf-8'))
    for entry in manifest['files']:
        p=package_root/entry['path']
        require(p.is_file(),'Missing: '+entry['path'])
        if p.is_file():require(hashlib.sha256(p.read_bytes()).hexdigest()==entry['sha256'],'Checksum: '+entry['path'])
else:
    errors.append('Missing MANIFEST.json')

assets=json.loads((root/'assets/logos/manifest.json').read_text(encoding='utf-8'))['assets']
require(len(assets)==40,'Expected 40 SVG assets')
for entry in assets:
    file=root/entry['file']
    try:
        svg=ET.parse(file).getroot()
        require(len(svg.attrib.get('viewBox','').split())==4,'viewBox: '+entry['file'])
        for el in svg.iter():
            tag=el.tag.rsplit('}',1)[-1]
            require(tag not in ['image','script','foreignObject','text'],'Non-outline content: '+entry['file'])
            for k,v in el.attrib.items():
                require(not k.lower().startswith('on'),'Event attribute: '+entry['file'])
                require(not ('href' in k or k=='src'),'External resource: '+entry['file'])
        require(bool(svg.findall('.//{http://www.w3.org/2000/svg}path')),'No paths: '+entry['file'])
    except Exception as exc: errors.append(f'SVG {file.name}: {exc}')

tokens=json.loads((root/'tokens/pactum.tokens.json').read_text(encoding='utf-8'))
require(tokens['brand']['name']=='Pactum','Brand name')
require(tokens['brand']['tagline']=='Compromissos em operação.','Tagline')
require(tokens['brand']['signature']=='Clareza para acompanhar. Evidência para agir.','Signature')
for key,value in tokens['palette'].items():require(bool(re.fullmatch(r'#[0-9A-Fa-f]{6}',value)),f'HEX {key}')
for f in ['assets/fonts/IBMPlexSans-Variable.woff2','assets/fonts/IBMPlexMono-Regular.woff2','assets/fonts/OFL-Sans.txt','assets/fonts/OFL-Mono.txt']:
    require((root/f).is_file(),'Missing font resource '+f)

fixture=json.loads((root/'examples/ui-fixture.json').read_text(encoding='utf-8'))
require(fixture['fixtureOnly'] is True,'Fixture must not masquerade as canonical data')
require(fixture['water']['completeMonthlyM3'] is None,'E00 must not reveal complete month')
require((package_root/'AGENT.md').is_file(),'Missing root AGENT.md')
require('design/branding/README.md' in (package_root/'AGENT.md').read_text(encoding='utf-8'),'Missing master routing')
require((root/'README.md').is_file(),'Missing branding master')
for p in [package_root/'AGENT.md',package_root/'README.md',*root.rglob('*.md')]:
    for target in re.findall(r'\]\(([^)]+)\)',p.read_text(encoding='utf-8')):
        if '://' in target or target.startswith('#'):continue
        path=target.split('#')[0]
        require((p.parent/path).exists(),f'Local link: {p.name} -> {target}')

if errors:
    print('\n'.join(errors));sys.exit(1)
print(f'OK: {len(assets)} outline SVGs; manifest checksums; brand; fonts; local Markdown links; preview fixture.')
print('This does not certify WCAG compliance or validate the application domain engine.')
