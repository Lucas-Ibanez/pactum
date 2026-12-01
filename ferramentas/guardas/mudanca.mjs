import fs from 'node:fs';
import { revogarSessao } from './sessao.mjs';
try{
  const p=JSON.parse(fs.readFileSync(0,'utf8'));
  if(!['PreModelSwitch','PostModelSwitch','SessionEnd'].includes(p.hook_event_name))throw new Error('Evento inválido');
  revogarSessao(p);
  if(p.hook_event_name==='PreModelSwitch'){console.error('Pactum: troca de modelo negada; sessão revogada');process.exitCode=2;}
}catch(e){console.error(`Pactum: sessão não validada: ${e.message}`);process.exitCode=2;}
