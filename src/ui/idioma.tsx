import { useIdioma } from '../textos/idioma';

function BandeiraEN() {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 30 20" width="24" height="16">
      <rect width="30" height="20" fill="var(--p-brand-white)" />
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} y={i * 40 / 13} width="30" height={20 / 13} fill="var(--p-danger-text)" />
      ))}
      <rect width="13" height={140 / 13} fill="color-mix(in srgb, var(--p-info-text) 65%, var(--p-brand-graphite))" />
      {Array.from({ length: 9 }, (_, linha) => Array.from({ length: linha % 2 ? 5 : 6 }, (_, col) => (
        <circle key={`${linha}-${col}`} cx={1.1 + col * 2.15 + (linha % 2 ? 1.05 : 0)} cy={1.05 + linha * 1.08} r=".36" fill="var(--p-brand-white)" />
      )))}
    </svg>
  );
}

function BandeiraPT() {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 30 20" width="24" height="16">
      <rect width="30" height="20" fill="var(--p-success-text)" style={{ filter: 'saturate(3) brightness(1.17)' }} />
      <path d="M15 2 28 10 15 18 2 10Z" fill="color-mix(in srgb, var(--p-warning-bg) 70%, var(--p-warning-text))" style={{ filter: 'saturate(5) brightness(1.1)' }} />
      <circle cx="15" cy="10" r="5.3" fill="var(--p-info-text)" style={{ filter: 'saturate(1.4) brightness(0.65)' }} />
      <path d="M10 8.8Q15 7.3 20 11.5" fill="none" stroke="var(--p-brand-white)" strokeWidth="1" />
      <g fill="var(--p-brand-white)">
        <circle cx="14" cy="12" r=".35" /><circle cx="17" cy="13" r=".3" />
        <circle cx="12" cy="10.5" r=".3" /><circle cx="17" cy="8" r=".3" />
      </g>
    </svg>
  );
}

export function SeletorIdioma() {
  const { idioma, alterarIdioma } = useIdioma();
  return (
    <fieldset className="seletor-idioma" data-pactum-theme="light">
      <legend className="somente-leitor">{idioma === 'en' ? 'Language' : 'Idioma'}</legend>
      <button type="button" lang="en" aria-label="English" title="English" aria-pressed={idioma === 'en'} data-idioma="en" onClick={() => alterarIdioma('en')}><BandeiraEN /></button>
      <button type="button" lang="pt-BR" aria-label="Português do Brasil" title="Português do Brasil" aria-pressed={idioma === 'pt-BR'} data-idioma="pt-BR" onClick={() => alterarIdioma('pt-BR')}><BandeiraPT /></button>
    </fieldset>
  );
}
