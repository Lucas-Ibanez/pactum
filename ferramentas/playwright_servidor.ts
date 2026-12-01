import { preview } from 'vite';
import type { FullConfig } from '@playwright/test';

// O servidor pertence ao próprio runner e fecha pela API do Vite.
// Não depende de taskkill para finalizar uma CLI de preview destacada.
export default async function prepararServidor(config:FullConfig){
  const servidor=await preview({preview:{host:'127.0.0.1',port:0,strictPort:true},logLevel:'error'});
  const endereco=servidor.httpServer.address();
  if(!endereco||typeof endereco==='string'){await servidor.close();throw new Error('Preview sem endereço TCP local');}
  const url=`http://127.0.0.1:${endereco.port}`;
  // Workers recebem a URL realmente vinculada, sem selecionar uma porta antes do bind.
  process.env.PACTUM_E2E_BASE_URL=url;
  for(const projeto of config.projects)projeto.use.baseURL=url;
  return async()=>{
    if('closeAllConnections' in servidor.httpServer)servidor.httpServer.closeAllConnections();
    await servidor.close();
  };
}
