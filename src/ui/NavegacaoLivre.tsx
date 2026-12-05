import { pacote } from '../gerado/pacote';
import { textos, useIdioma } from '../textos/idioma';
import type { TelaJornada } from '../telas/useJornada';
import type { EtapaJornada } from '../textos/pt-BR';

export default function NavegacaoLivre({ tela, evento, onEvento, onEtapa }: {
  readonly tela: TelaJornada;
  readonly evento?: string;
  readonly onEvento: (id: string) => void;
  readonly onEtapa: (etapa: EtapaJornada) => void;
}) {
  const { idioma } = useIdioma();
  const en = idioma === 'en';
  const nomes: Readonly<Record<string, string>> = textos.eventos;
  return <section className="navegacao-livre" aria-label={en ? 'Free exploration' : 'Exploração livre'}>
    <div><strong>{en ? 'Free mode' : 'Modo livre'}</strong><p>{en ? 'Choose any moment. Evidence follows the selected date.' : 'Escolha qualquer momento. As evidências acompanham a data selecionada.'}</p></div>
    <label className="navegacao-livre-escolha"><span>{en ? 'Go to' : 'Ir para'}</span>
      <select value={tela === 'evento' ? evento : tela} onChange={(e) => {
        const valor = e.target.value;
        if (valor === 'inicio') onEtapa(1);
        else if (valor === 'conta') onEtapa(7);
        else if (valor === 'conclusao') onEtapa(8);
        else onEvento(valor);
      }}>
        <option value="inicio">{textos.jornada.etapas[1].nome}</option>
        {pacote.eventos.map((item) => <option key={item.id} value={item.id}>{item.id} — {nomes[item.id]}</option>)}
        <option value="conta">{textos.jornada.etapas[7].nome}</option>
        <option value="conclusao">{textos.jornada.etapas[8].nome}</option>
      </select>
    </label>
  </section>;
}
