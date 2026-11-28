import { useState } from 'react';
import { Avatar, Badge, PageHeader, Icon, ListItem, List, useToast, type BadgeColor, type ListItemColor } from '../../../src';
import { Bloco, retrato } from '../Bloco';
import { useT, type TradutorDemo } from '../../i18n/useT';

const PESSOAS = (t: TradutorDemo['t']): Array<[string, string]> => ([
  [t('paginas.listas.textos.aliciaSerra'), '#1f5fe0'],
  [t('paginas.listas.textos.samantaMelo'), '#e8590c'],
  [t('paginas.listas.textos.julianaPena'), '#15803d'],
  [t('paginas.listas.textos.adaoSilva'), '#7c3aed'],
  [t('paginas.listas.textos.faridAmaral'), '#0b72aa'],
]);

const CORES = (t: TradutorDemo['t']): Array<{ cor?: ListItemColor; nome: string }> => ([
  { nome: t('paginas.listas.textos.padrao') },
  { cor: 'primary', nome: t('paginas.listas.textos.primaria') },
  { cor: 'secondary', nome: t('paginas.listas.textos.secundaria') },
  { cor: 'success', nome: t('paginas.listas.textos.deSucesso') },
  { cor: 'danger', nome: t('paginas.listas.textos.dePerigo') },
  { cor: 'warning', nome: t('paginas.listas.textos.deAviso') },
  { cor: 'info', nome: 'informativa' },
  { cor: 'accent', nome: t('paginas.listas.textos.deDestaque') },
  { cor: 'dark', nome: 'escura' },
]);

const FRASES = (t: TradutorDemo['t']) => ([
  t('paginas.listas.textos.pedidoSeparadoEPronto'),
  t('paginas.listas.textos.haMuitasVariacoesDe'),
  t('paginas.listas.textos.todosOsGeradoresDe'),
  t('paginas.listas.textos.todosOsRelatoriosForam'),
  t('paginas.listas.textos.fechamentoDoMesConcluido'),
]);

const TAREFAS = (t: TradutorDemo['t']) => ([
  t('paginas.listas.textos.conferirOEstoqueDo'),
  t('paginas.listas.textos.responderOsClientesDa'),
  t('paginas.listas.textos.configurarAPropriaMeta'),
  t('paginas.listas.textos.revisarOsPedidosAtrasados'),
  t('paginas.listas.textos.emitirAsNotasPendentes'),
  t('paginas.listas.textos.enviarORelatorioSemanal'),
]);

export function PaginaListas() {
  const { t: tx, tc } = useT();
  const { t } = useT();
  const toast = useToast();
  const [cidade, setCidade] = useState('sp');
  const [botao, setBotao] = useState(0);
  const [marcadas, setMarcadas] = useState<number[]>([0, 2, 4]);
  const [plano, setPlano] = useState(2);

  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.listas.titulo')} icon="list" breadcrumb />

      <div className="demo-colunas-3">
        <Bloco titulo={t('paginas.listas.secoes.listaBasica')}>
          <List label={t('paginas.listas.textos.equipe')}>
            {PESSOAS(t).map(([nome, cor]) => (
              <ListItem key={nome} start={<Avatar name={nome} photo={retrato(cor, nome[0])} size="1.75rem" />}>
                {nome}
              </ListItem>
            ))}
          </List>
        </Bloco>
        <Bloco titulo={t('paginas.listas.secoes.itemAtivo')}>
          <List label={t('paginas.listas.textos.secoes')}>
            {[
              ['house', tc('Início')],
              ['bell', tc('Notificações')],
              ['send', tc('Mensagens enviadas')],
              ['user-plus', tc('Novas solicitações')],
              ['trash-2', tc('Mensagens excluídas')],
            ].map(([icone, rotulo], i) => (
              <ListItem key={rotulo} active={i === 0} start={
                  <span className="demo-lista-caixa">
                    <Icon icon={icone} />
                  </span>
                }>
                {rotulo}
              </ListItem>
            ))}
          </List>
        </Bloco>
        <Bloco titulo={t('paginas.listas.secoes.itemDesabilitado')}>
          <List>
            <ListItem disabled>{t('paginas.listas.textos.umItemDesabilitadoDe')}</ListItem>
            {FRASES(t).map((f) => (
              <ListItem key={f}>{f}</ListItem>
            ))}
          </List>
        </Bloco>

        <Bloco titulo={t('paginas.listas.secoes.semBorda')} descricao={t('paginas.listas.textos.encostadaNoContainerPara')}>
          <List variant="no-border" label={t('paginas.listas.textos.contatos')}>
            {[
              ['mail', 'Ana Trindade', '(11) 91023-8453'],
              ['phone', 'Alexandre Russo', '(21) 97546-1234'],
              ['message-square', 'Karen Souza', '(31) 99944-5663'],
              ['users', 'Melissa Brito', '(41) 91023-3432'],
              ['camera', 'Camila Rios', '(51) 96342-1100'],
            ].map(([icone, nome, tel]) => (
              <ListItem key={nome} icon={icone} end={tel}>
                <strong>{nome}</strong>
              </ListItem>
            ))}
          </List>
        </Bloco>
        <Bloco titulo={t('paginas.listas.secoes.links')} descricao={t('paginas.listas.textos.cadaItemEUm')}>
          <List label={t('paginas.listas.textos.cidades')}>
            {[
              ['sp', 'São Paulo'],
              ['rj', 'Rio de Janeiro'],
              ['bh', 'Belo Horizonte'],
              ['ctba', 'Curitiba'],
              ['poa', 'Porto Alegre'],
            ].map(([id, nome]) => (
              <ListItem
                key={id}
                href="#/ui/listas"
                active={cidade === id}
                disabled={id === 'poa'}
                start={<Avatar initials={nome[0]} size="1.75rem" />}
                onClick={(e) => {
                  e.preventDefault();
                  setCidade(id);
                }}
              >
                {nome}
              </ListItem>
            ))}
          </List>
        </Bloco>
        <Bloco titulo={t('paginas.listas.secoes.botoes')} descricao={t('paginas.listas.textos.itensClicaveisQueNao')}>
          <List>
            {FRASES(t).map((f, i) => (
              <ListItem key={f} active={botao === i} disabled={i === FRASES(t).length - 1} onClick={() => setBotao(i)}>
                {f}
              </ListItem>
            ))}
          </List>
        </Bloco>
      </div>

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.listas.secoes.cores')}>
          <List>
            {CORES(t).map((c) => (
              <ListItem key={c.nome} color={c.cor}>{t('paginas.listas.textos.umItemSimplesNa', { nome: c.nome })}</ListItem>
            ))}
          </List>
        </Bloco>
        <Bloco titulo={t('paginas.listas.secoes.coresComHover')} descricao={t('paginas.listas.textos.emLinksEBotoes')}>
          <List>
            {CORES(t).map((c) => (
              <ListItem key={c.nome} color={c.cor} onClick={() => toast.info(t('paginas.listas.textos.item'), tc(c.nome))}>{t('paginas.listas.textos.umItemClicavelNa', { nome: c.nome })}</ListItem>
            ))}
          </List>
        </Bloco>
        <Bloco titulo={t('paginas.listas.secoes.coresSolidas')}>
          <List>
            {CORES(t).map((c) => (
              <ListItem key={c.nome} color={c.cor} solid>{t('paginas.listas.textos.umItemSolidoNa', { nome: c.nome })}</ListItem>
            ))}
          </List>
        </Bloco>
        <Bloco titulo={t('paginas.listas.secoes.conteudoPersonalizado')} descricao={t('paginas.listas.textos.tituloTextoEInformacao')}>
          <List>
            {[
              [tc('Como os editores de página usam texto de exemplo?'), tc('há 3 dias'), tc('Existem muitas variações de passagens disponíveis, mas a maioria sofreu alterações.')],
              [tc('Quem foi o professor que achou a origem?'), tc('há 4 h'), tc('Ao contrário da crença popular, o texto de exemplo não é aleatório.')],
              [tc('Ele usa um dicionário com mais de 200 palavras?'), tc('há 15 h'), tc('O texto de exemplo é o padrão da indústria desde o século XVI.')],
              [tc('Por que usamos texto de exemplo?'), tc('há 2 dias'), tc('Um leitor se distrai com o conteúdo legível ao olhar o layout.')],
            ].map(([titulo, tempo, texto], i) => (
              <ListItem key={titulo} title={titulo} end={tempo} active={i === 0} href="#/ui/listas" onClick={(e) => e.preventDefault()}>
                {texto}
              </ListItem>
            ))}
          </List>
        </Bloco>
      </div>

      <div className="demo-colunas-3">
        <Bloco titulo={t('paginas.listas.secoes.subtitulos')} descricao={t('paginas.listas.textos.numeradaComTituloDescricao')}>
          <List numbered>
            {(
              [
                [tc('O que aconteceu?'), tc('Especialistas sugerem que pode existir.'), tc('32 visitas'), 'primary'],
                [tc('Foi incrível!'), tc('A ideia envolvia pegar o vermelho.'), tc('52 visitas'), 'info'],
                [tc('Notícia é uma grande arma.'), tc('Notícias influenciam de muitas formas.'), tc('1.204 visitas'), 'success'],
                [tc('Uma pessoa feliz'), tc('Bem-estar começa com bons hábitos.'), tc('24 visitas'), 'danger'],
              ] as Array<[string, string, string, BadgeColor]>
            ).map(([titulo, desc, visitas, cor]) => (
              <ListItem key={titulo} title={titulo} end={<Badge color={cor} appearance="soft" label={visitas} />}>
                {desc}
              </ListItem>
            ))}
          </List>
        </Bloco>
        <Bloco titulo={t('paginas.listas.secoes.listaNumerada')}>
          <List numbered>
            {FRASES(t).concat(tc('Escrito em 45 a.C., um tratado sobre a teoria.')).map((f) => (
              <ListItem key={f}>{f}</ListItem>
            ))}
          </List>
        </Bloco>
        <Bloco titulo={t('paginas.listas.secoes.comCaixasDeMarcacao')}>
          <List label={t('paginas.listas.textos.tarefas')}>
            {TAREFAS(t).map((t, i) => (
              <ListItem
                key={t}
                checkbox="box"
                checked={marcadas.includes(i)}
                disabled={i === TAREFAS(tx).length - 1}
                onCheck={(m) => setMarcadas((xs) => (m ? [...xs, i] : xs.filter((x) => x !== i)))}
              >
                {t}
              </ListItem>
            ))}
          </List>
          <code className="demo-util-res">marcadas: {JSON.stringify([...marcadas].sort())}</code>
        </Bloco>

        <Bloco titulo={t('paginas.listas.secoes.comRadios')}>
          <List label={t('paginas.listas.textos.plano')}>
            {TAREFAS(t).map((t, i) => (
              <ListItem key={t} checkbox="radio" name="demo-lista-radio" checked={plano === i} disabled={i === TAREFAS(tx).length - 1} onCheck={() => setPlano(i)}>
                {t}
              </ListItem>
            ))}
          </List>
        </Bloco>
        <Bloco titulo={t('paginas.listas.secoes.comBadges')}>
          <List>
            <ListItem end={<Badge color="primary" label={t('paginas.listas.textos.disponivel')} />}>{t('paginas.listas.textos.mercearia')}</ListItem>
            <ListItem end={<Badge color="accent" label={t('paginas.listas.textos.comprar')} />}>{t('paginas.listas.textos.moveis')}</ListItem>
            <ListItem end={<Badge color="danger" format="pill" label="32" />}>{t('paginas.listas.textos.beleza')}</ListItem>
            <ListItem end={<Badge color="success" appearance="soft" label={t('paginas.listas.textos.novo')} />}>{t('paginas.listas.textos.livros')}</ListItem>
            <ListItem end={<Badge color="info" appearance="outline" label={t('paginas.listas.textos.emAlta')} />}>{t('paginas.listas.textos.esportes')}</ListItem>
            <ListItem end={<Badge color="warning" format="pill" label="5" />}>{t('paginas.listas.textos.brinquedos')}</ListItem>
          </List>
        </Bloco>
        <Bloco titulo={t('paginas.listas.secoes.horizontal')} descricao={t('paginas.listas.textos.sempreOuSoA')}>
          <div className="demo-pilha-p">
            <List horizontal>
              <ListItem>{t('paginas.listas.textos.umItem')}</ListItem>
              <ListItem>{t('paginas.listas.textos.segundo')}</ListItem>
              <ListItem>{t('paginas.listas.textos.terceiro')}</ListItem>
            </List>
            {(['sm', 'md', 'lg', 'xl'] as const).map((bp) => (
              <List key={bp} horizontal={bp}>
                <ListItem>{t('paginas.listas.textos.umItem')}</ListItem>
                <ListItem>{t('paginas.listas.textos.segundo')}</ListItem>
                <ListItem>{bp}</ListItem>
              </List>
            ))}
          </div>
        </Bloco>
      </div>
    </div>
  );
}
