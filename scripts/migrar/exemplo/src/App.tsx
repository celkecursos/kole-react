// App de exemplo com a API 0.x: o teste copia esta pasta, roda o kole-migrate e confere o resultado.
import { useState, type CSSProperties } from 'react';
import { Botao, CampoTexto, Tabela, type BotaoProps, formatarMoeda, useToast, usePreferencias } from '@celke/kole-react';
import * as Kole from '@celke/kole-react';
import '@celke/kole-react/estilos.css';

// dados do próprio app: os campos `rotulo` e `valor` NÃO são do kole e ficam
interface Pedido {
  id: number;
  rotulo: string;
  valor: number;
}
const pedidos: Pedido[] = [{ id: 1, rotulo: 'A', valor: 10 }];

type SoRotulo = BotaoProps['rotulo'];
type SemRotulo = Omit<BotaoProps, 'rotulo' | 'tamanho'>;

function MeuBotao({ rotulo, ...resto }: BotaoProps) {
  return <Botao rotulo={rotulo} {...resto} />;
}

export function App() {
  const toast = useToast();
  const { idioma, definirIdioma } = usePreferencias();
  const [nome, setNome] = useState('');
  const tamanho = nome ? 'pequeno' : 'grande';
  const config: SemRotulo = { severidade: 'secundario' };
  const estilo = { '--graf-1': 'red', color: 'var(--acento)' } as CSSProperties;
  return (
    <div className="lp-card demo-propria" style={estilo}>
      <Botao rotulo="Salvar" severidade="secundario" tamanho={tamanho} onClick={() => toast.ok('Salvo')} />
      <MeuBotao rotulo="Outro" {...config} />
      <Kole.Botao rotulo="Pelo namespace" />
      <CampoTexto rotulo="Nome" valor={nome} aoMudar={setNome} />
      <Tabela registros={pedidos} colunas={[{ campo: 'rotulo', rotulo: 'Rótulo' }]} />
      <span className={`lp-btn lp-btn--${idioma === 'pt-BR' ? 'pri' : 'destaque'}`}>{pedidos[0].rotulo}</span>
      {formatarMoeda(pedidos[0].valor)}
      <button onClick={() => definirIdioma('en')}>EN</button>
      <SoRotuloUso v="x" />
    </div>
  );
}

function SoRotuloUso({ v }: { v: SoRotulo }) {
  return <i>{v}</i>;
}

localStorage.removeItem('lp-preferencias');
