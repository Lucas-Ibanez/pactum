"""Rebuild SVG lockups from the packaged master and real fonts.
Install scripts/requirements-build.txt only if rebuilding assets is necessary.
"""
import json, html, io
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
import uharfbuzz as hb
ROOT = Path(__file__).resolve().parents[1]
def write(path,value): (ROOT/path).write_text(value,encoding='utf-8')
def num(x): return f'{x:.3f}'.rstrip('0').rstrip('.') if abs(x)>0.0005 else '0'
paths=json.loads((ROOT/'assets/logos/master/symbol.json').read_text())['paths']
fontsrc=ROOT/'assets/fonts/source/IBMPlexSans-Variable.ttf'
fonts={}
for weight in [400,500]:
    f=instantiateVariableFont(TTFont(fontsrc),{'wght':weight,'wdth':100},inplace=False)
    buffer=io.BytesIO();f.save(buffer)
    face=hb.Face(buffer.getvalue());shaper=hb.Font(face);shaper.scale=(face.upem,face.upem)
    fonts[weight]=(f,shaper)
def text_outline(text,size,weight=500):
    f,shaper=fonts[weight];glyphs=f.getGlyphSet();order=f.getGlyphOrder()
    b=hb.Buffer();b.add_str(text);b.guess_segment_properties();hb.shape(shaper,b,{'kern':True})
    pen=SVGPathPen(glyphs,ntos=num);bounds=BoundsPen(glyphs);x=0;y=0;scale=size/f['head'].unitsPerEm
    for info,pos in zip(b.glyph_infos,b.glyph_positions):
        transform=(scale,0,0,-scale,(x+pos.x_offset)*scale,-(y+pos.y_offset)*scale)
        glyphs[order[info.codepoint]].draw(TransformPen(pen,transform))
        glyphs[order[info.codepoint]].draw(TransformPen(bounds,transform))
        x+=pos.x_advance;y+=pos.y_advance
    left,top,right,bottom=bounds.bounds
    return pen.getCommands(),(left,top,right,bottom)

def make_layout(layout):
    # Path groups are (SVG markup, role); all text has real outlined IBM Plex Sans glyphs.
    pieces=[]
    def symbol(x,y,size):
        pieces.append((f'<g transform="translate({num(x)} {num(y)}) scale({num(size/1000)})">'+''.join(f'<path d="{p}"/>' for p in paths)+'</g>','symbol'))
    def label(text,x,y,size,weight=500,center=False):
        path,(l,t,r,b)=text_outline(text,size,weight)
        w=r-l;h=b-t
        ox=x-w/2 if center else x
        pieces.append((f'<path transform="translate({num(ox-l)} {num(y-t)})" d="{path}"/>','name' if text=='Pactum' else 'support'))
        return w,h
    if layout=='symbol':
        symbol(0,0,1000);return 1000,1000,pieces
    if layout=='wordmark':
        w,h=label('Pactum',12,12,100);return w+24,h+24,pieces
    if layout.startswith('horizontal'):
        full=layout=='horizontal-full';tag=layout!='horizontal'
        size=112 if full else 104 if tag else 88
        symbol(12,12,size)
        x=12+size+28
        name_y=17 if tag else 12+(size-73)/2
        w,h=label('Pactum',x,name_y,100)
        width=x+w+12;height=size+24
        if tag:
            sw,sh=label('Compromissos em operação.',x,name_y+h+16,24,400)
            width=max(width,x+sw+12);height=max(height,name_y+h+16+sh+12)
        if full:
            sw,sh=label('Clareza para acompanhar. Evidência para agir.',x,name_y+h+16+18+18,19,400)
            width=max(width,x+sw+12);height=max(height,name_y+h+16+18+18+sh+12)
        return width,height,pieces
    full=layout=='vertical-full';tag=layout!='vertical'
    # Widen full signatures to accommodate text without squeezing or distortion.
    width=430 if full else 360
    symbol((width-132)/2,16,132)
    _,h=label('Pactum',width/2,176,100,center=True)
    height=176+h+18
    if tag:
        _,sh=label('Compromissos em operação.',width/2,176+h+22,24,400,True)
        height=176+h+22+sh+18
    if full:
        yy=height+8
        _,sh=label('Clareza para acompanhar.',width/2,yy,22,400,True)
        _,sh=label('Evidência para agir.',width/2,yy+32,22,400,True)
        height=yy+32+sh+20
    return width,height,pieces

schemes={
 'color':{'symbol':'#5B46B2','name':'#221F33','support':'#635E73','background':'#F6F5FA'},
 'reverse':{'symbol':'#B8A6FF','name':'#FFFFFF','support':'#B8A6FF','background':'#171522'},
 'black':{'symbol':'#000000','name':'#000000','support':'#000000','background':'#FFFFFF'},
 'white':{'symbol':'#FFFFFF','name':'#FFFFFF','support':'#FFFFFF','background':'#000000'},
 'currentcolor':{'symbol':'currentColor','name':'currentColor','support':'currentColor','background':'transparent'},
}
layouts=['symbol','wordmark','horizontal','vertical','horizontal-tagline','vertical-tagline','horizontal-full','vertical-full']
names={'symbol':'símbolo','wordmark':'assinatura nominal','horizontal':'horizontal','vertical':'vertical','horizontal-tagline':'horizontal com slogan','vertical-tagline':'vertical com slogan','horizontal-full':'horizontal completa','vertical-full':'vertical completa'}
entries=[]
for layout in layouts:
    w,h,pieces=make_layout(layout)
    for scheme,colors in schemes.items():
        file=f'pactum-{layout}-{scheme}.svg'
        title='Pactum'+(' — Compromissos em operação.' if 'tagline' in layout or 'full' in layout else '')
        body=''.join(f'<g fill="{colors[role]}">{shape}</g>' for shape,role in pieces)
        svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {num(w)} {num(h)}" role="img" aria-label="{html.escape(title)}"><title>{html.escape(title)}</title>{body}</svg>\n'
        write(f'assets/logos/svg/{file}',svg)
        entries.append({'file':f'assets/logos/svg/{file}','layout':layout,'scheme':scheme,'viewBox':[0,0,round(w,3),round(h,3)],'label':names[layout],'background':colors['background'],'outlinedText':True,'transparent':True,'inlineOnly':scheme=='currentcolor'})
write('assets/logos/manifest.json',json.dumps({'version':'1.0.0','assets':entries},ensure_ascii=False,indent=2)+'\n')

print('Rebuilt 40 SVG files. Regenerate MANIFEST.json after intentional changes.')
