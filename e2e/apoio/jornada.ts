import { expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

interface EdicaoDocumento {
  readonly titulo: string;
  readonly emissor: string;
  readonly conteudo: string;
}

/** RF-07: expectativa editorial lida do insumo aprovado, sem importar o renderer. */
export function documentoRevisadoPt(id: string): EdicaoDocumento {
  if (!/^D\d{2}[AF]?$/.test(id)) throw new Error(`ID de documento inválido: ${id}`);
  const edicoes = JSON.parse(readFileSync(resolve(`src/textos/documentos/${id}.json`), 'utf8')) as { pt: EdicaoDocumento };
  return edicoes.pt;
}

export function metadadosRevisadosPt<T extends { readonly document_id: string; readonly title: string; readonly issuer: string }>(doc: T): T {
  const edicao = documentoRevisadoPt(doc.document_id);
  return { ...doc, title: edicao.titulo, issuer: edicao.emissor };
}

/** Entra pela interface real; cada carregamento começa nas boas-vindas. */
export async function iniciarJornada(page: Page, idioma: 'en' | 'pt-BR' = 'en'): Promise<void> {
  const entrada = page.getByRole('dialog').filter({ has: page.locator('.boas-vindas-comecar') });
  await expect(entrada).toBeVisible();
  await entrada.locator(`button[data-idioma="${idioma}"]`).click();
  await expect(page.locator('html')).toHaveAttribute('lang', idioma);
  await entrada.getByRole('button', { name: idioma === 'en' ? 'Get started' : 'Começar', exact: true }).click();
  await expect(entrada).toBeHidden();
  // Mantém a preparação de foco que as suítes anteriores já faziam.
  await page.getByRole('main').focus();
  await expect(page.getByRole('main')).toBeFocused();
}

export async function selecionarPortugues(page: Page): Promise<void> {
  await iniciarJornada(page, 'pt-BR');
}

/** As preferências durante o caso ficam no menu, sem duplicar seletores. */
export async function abrirPreferencias(page: Page): Promise<void> {
  await page.locator('.botao-preferencias').click();
  await expect(page.locator('.preferencias-painel')).toBeVisible();
}
