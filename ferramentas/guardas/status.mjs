import fs from 'node:fs';
import { conferirBaseline } from './baseline.mjs';
import { observarStatus, clienteConsultaVscode } from './sessao.mjs';
try{
  const input=fs.readFileSync(0,'utf8');if(input.length>1_000_000)throw new Error('Telemetria excede limite');
  if(clienteConsultaVscode()){console.log('Pactum: consulta VSCode; escrita e terminal bloqueados');process.exit(0);}
  conferirBaseline();const s=observarStatus(JSON.parse(input));
  console.log(`Pactum: ${s.papel} | ${s.modelo} | esforço ${s.esforco} | identidade local conferida; produto bloqueado`);
}catch{console.log('Pactum: identidade em quarentena; prompts/ferramentas bloqueados');process.exitCode=2;}
