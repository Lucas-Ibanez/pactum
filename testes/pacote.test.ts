import fs from 'node:fs';
import path from 'node:path';
import { describe,it,expect } from 'vitest';
import { compilar,centavos,csv } from '../ferramentas/compilar_dados.ts';
import { raiz, json, seguro, sha256 } from '../ferramentas/lib/arquivos.mjs';
import { temporario } from './apoio/temporario.mjs';

describe('importação do pacote entregue, sem motor fictício',()=>{
  it('valida fontes reais e preserva ordem, unidades, disponibilidade e hashes',()=>{
    const {pacote}=compilar(raiz,true);
    expect(pacote.eventos.map(e=>e.id)).toEqual(json(seguro(raiz,'dados/canonico/eventos.json')).map((e:{event_id:string})=>e.event_id));
    const manifesto=json(seguro(raiz,'dados/canonico/documentos_manifesto.json'));
    for(const doc of manifesto)expect(sha256(fs.readFileSync(seguro(raiz,`dados/canonico/${doc.path}`)))).toBe(doc.sha256);
    const e00=Date.parse(pacote.eventos[0].conhecidoEm);
    const visiveis=pacote.leituras.filter(l=>Date.parse(l.disponivelEm)<=e00);
    expect(visiveis).toHaveLength(29);
    expect(visiveis.some(l=>l.dia==='2035-11-15')).toBe(false);
    expect(pacote.lancamentos.filter(l=>l.transacao==='SIM-TX-GAR-150')).toHaveLength(2);
    expect(pacote.monetarioCentavos.initial_receipt).toBe(35000000);
  });
  // A cópia completa no Windows pode ultrapassar 5s; manter um limite finito
  // só nesta verificação de I/O, com as mesmas asserções de integridade.
  it('gera os mesmos bytes e hash em outro caminho da máquina',()=>{
    const copia=temporario('.cache/pacote-');
    try{
    for(const p of ['package.json','orquestracao/proveniencia/anexos.json','pacto_mvp_pacote-completo_v3','pactum_branding-design_kit_v1.1','dados','design','docs','AGENT.md','orquestracao/insumos.json','orquestracao/proveniencia/arquivos.json']){const dest=path.join(copia,p);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.cpSync(path.join(raiz,p),dest,{recursive:true});}
    const a=compilar(raiz,true),b=compilar(copia);
    expect(a.hashConteudo).toBe(b.hashConteudo);
    for(const p of ['pacote.ts','abertura.ts','documento-abertura.ts','manifesto-build.json'])expect(fs.readFileSync(path.join(copia,'src/gerado',p)).equals(fs.readFileSync(path.join(raiz,'src/gerado',p)))).toBe(true);
    const local=path.join(copia,'dados/canonico/eventos.json');fs.appendFileSync(local,' ');
    expect(()=>compilar(copia)).toThrow(/Espelho divergente/);
    expect(fs.readFileSync(local,'utf8').endsWith(' ')).toBe(true);
    }finally{fs.rmSync(copia,{recursive:true,force:true});}
  },15000);
  it('converte USD com precisão exata e recusa frações inválidas/overflow',()=>{
    expect(centavos('10.01')).toBe(1001);expect(centavos('-150000')).toBe(-15000000);
    expect(()=>centavos('0.001')).toThrow();expect(()=>centavos(0.1+0.2)).toThrow();expect(()=>centavos('9007199254740991')).toThrow();
  });
  it('lê CSV com aspas, vírgula e quebra de linha e rejeita linhas incompletas',()=>{
    expect(csv('id,texto\r\n1,"duas, palavras"\r\n2,"linha\nseguinte"\r\n')).toEqual([{id:'1',texto:'duas, palavras'},{id:'2',texto:'linha\nseguinte'}]);
    expect(()=>csv('id,valor\n1\n')).toThrow();expect(()=>csv('id,valor\n1,"aberto')).toThrow();
  });
  it('mantém expectativas fora dos módulos runtime e não usa galeria como cenário',()=>{
    const arquivos=['src/gerado/pacote.ts','src/gerado/abertura.ts','src/gerado/documento-abertura.ts','src/App.tsx','src/ui/CartaoAcordo.tsx','src/ui/DocumentoAbertura.tsx'];
    for(const p of arquivos)expect(fs.readFileSync(path.join(raiz,p),'utf8')).not.toMatch(/estados_esperados|ui-fixture|03_originais/);
  });
});
