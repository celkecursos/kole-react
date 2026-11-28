import { Avatar, Popover, Button, PageHeader, Icon, useToast, type PopoverColor, type PopoverPlacement, type ButtonSeverity } from '../../../src';
import { Bloco, retrato } from '../Bloco';
import { useT, type TradutorDemo } from '../../i18n/useT';

const DIRECOES = (t: TradutorDemo['t']): Array<{ posicao: PopoverPlacement; rotulo: string }> => ([
  { posicao: 'top', rotulo: t('paginas.baloes.textos.emCima') },
  { posicao: 'right', rotulo: t('paginas.baloes.textos.aDireita') },
  { posicao: 'bottom', rotulo: t('paginas.baloes.textos.embaixo') },
  { posicao: 'left', rotulo: t('paginas.baloes.textos.aEsquerda') },
]);

/** Popover color + the severity of the button that opens it (same names, except `primary`/`dark`). */
const CORES = (t: TradutorDemo['t']): Array<{ cor: PopoverColor; rotulo: string; posicao: PopoverPlacement }> => ([
  { cor: 'primary', rotulo: t('paginas.baloes.textos.primario'), posicao: 'top' },
  { cor: 'secondary', rotulo: t('paginas.baloes.textos.secundario'), posicao: 'right' },
  { cor: 'info', rotulo: t('paginas.baloes.textos.info'), posicao: 'bottom' },
  { cor: 'warning', rotulo: t('paginas.baloes.textos.aviso'), posicao: 'left' },
  { cor: 'success', rotulo: t('paginas.baloes.textos.sucesso'), posicao: 'top' },
  { cor: 'danger', rotulo: t('paginas.baloes.textos.perigo'), posicao: 'right' },
  { cor: 'accent', rotulo: t('paginas.baloes.textos.destaque'), posicao: 'bottom' },
  { cor: 'dark', rotulo: t('paginas.baloes.textos.escuro'), posicao: 'top' },
]);

const NOME_COR = (t: TradutorDemo['t']): Record<PopoverColor, string> => ({
  primary: t('paginas.baloes.textos.primaria'),
  secondary: t('paginas.baloes.textos.secundaria'),
  info: 'informativa',
  warning: t('paginas.baloes.textos.deAviso'),
  success: t('paginas.baloes.textos.deSucesso'),
  danger: t('paginas.baloes.textos.dePerigo'),
  accent: t('paginas.baloes.textos.deDestaque'),
  dark: 'escura',
});

export function PaginaBaloes() {
  const { t, tc } = useT();
  const toast = useToast();

  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.baloes.titulo')} icon="message-square" breadcrumb />

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.baloes.secoes.padrao')} descricao={t('paginas.baloes.textos.cliqueParaAbrirClique')}>
          <div className="demo-linha">
            {DIRECOES(t).map((d) => (
              <Popover key={d.posicao} position={d.posicao} title={t('paginas.baloes.textos.balaoValor', { valor: d.rotulo.toLowerCase() })} content={t('paginas.baloes.textos.eAquiUmConteudo')}>
                <Button label={tc(d.rotulo)} format="rectangle" />
              </Popover>
            ))}
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.baloes.secoes.cabecalhoColorido')} descricao={t('paginas.baloes.textos.soOTituloGanha')}>
          <div className="demo-linha">
            {CORES(t).map((c) => (
              <Popover key={c.cor} color={c.cor} appearance="header" position={c.posicao} title={t('paginas.baloes.textos.cabecalhoColorido')} content={t('paginas.baloes.textos.balaoComCabecalhoNa', { v: NOME_COR(t)[c.cor] })}>
                <Button label={tc(c.rotulo)} severity={c.cor as ButtonSeverity} appearance="outline" format="rectangle" />
              </Popover>
            ))}
          </div>
        </Bloco>
      </div>

      <Bloco titulo={t('paginas.baloes.secoes.baloesColoridos')} descricao={t('paginas.baloes.textos.oBalaoTodoNa')}>
        <div className="demo-linha">
          {CORES(t).map((c) => (
            <Popover key={c.cor} color={c.cor} appearance="solid" position={c.posicao} title={t('paginas.baloes.textos.fundoColorido')} content={t('paginas.baloes.textos.balaoComFundoNa', { v: NOME_COR(t)[c.cor] })}>
              <Button label={tc(c.rotulo)} severity={c.cor as ButtonSeverity} format="rectangle" />
            </Popover>
          ))}
        </div>
      </Bloco>

      <Bloco titulo={t('paginas.baloes.secoes.baloesSuaves')} descricao={t('paginas.baloes.textos.fundoClaroDaCor')}>
        <div className="demo-linha">
          {CORES(t).map((c) => (
            <Popover key={c.cor} color={c.cor} appearance="soft" position={c.posicao} title={t('paginas.baloes.textos.fundoClaro')} content={t('paginas.baloes.textos.balaoComFundoClaro', { v: NOME_COR(t)[c.cor] })}>
              <Button label={tc(c.rotulo)} severity={c.cor as ButtonSeverity} appearance="soft" format="rectangle" />
            </Popover>
          ))}
        </div>
      </Bloco>

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.baloes.secoes.fechaNoProximoClique')} descricao={t('paginas.baloes.textos.qualquerCliqueAteNo')}>
          <div className="demo-linha">
            {DIRECOES(t).map((d, i) => (
              <Popover key={d.posicao} trigger="focus" position={d.posicao} title={t('paginas.baloes.textos.balaoDescartavel')} content={t('paginas.baloes.textos.eAquiUmConteudo')}>
                <Button label={tc(d.rotulo)} severity={(['primary', 'secondary', 'info', 'warning'] as const)[i]} format="rectangle" />
              </Popover>
            ))}
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.baloes.secoes.botaoDesabilitado')} descricao={t('paginas.baloes.textos.abreAoPassarO')}>
          <div className="demo-linha">
            {(['top', 'right', 'bottom'] as const).map((p) => (
              <Popover key={p} trigger="hover" position={p} content={t('paginas.baloes.textos.estaAcaoEstaDesabilitada')}>
                <Button label={t('paginas.baloes.textos.botaoDesabilitado')} format="rectangle" disabled />
              </Popover>
            ))}
          </div>
        </Bloco>

        <Bloco titulo={t('paginas.baloes.secoes.icones')} descricao={t('paginas.baloes.textos.aoPassarOMouse')}>
          <div className="demo-linha demo-linha--centro">
            {(
              [
                ['secondary', 'left', 'info', tc('Informações')],
                ['info', 'top', 'circle-question-mark', tc('Ajuda')],
                ['warning', 'bottom', 'triangle-alert', tc('Atenção')],
                ['success', 'right', 'circle-check', tc('Tudo certo')],
              ] as const
            ).map(([cor, posicao, icone, rotulo]) => (
              <Popover key={icone} trigger="hover" color={cor} appearance="solid" position={posicao} content={t('paginas.baloes.textos.esteBalaoExplicaO')}>
                <button type="button" className={`demo-balao-icone demo-balao-icone--${cor}`} aria-label={rotulo}>
                  <Icon icon={icone} />
                </button>
              </Popover>
            ))}
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.baloes.secoes.avatares')} descricao={t('paginas.baloes.textos.cliqueNaPessoaPara')}>
          <div className="demo-linha demo-linha--centro">
            {(
              [
                ['Ana Pereira', '#1f5fe0', 'primary', 'top', tc('Gerente comercial')],
                ['Bruno Lima', '#e8590c', 'accent', 'right', tc('Vendedor')],
                ['Carla Dias', '#15803d', 'success', 'bottom', tc('Financeiro')],
              ] as const
            ).map(([nome, fundo, cor, posicao, cargo]) => (
              <Popover key={nome} color={cor} appearance="header" position={posicao} title={nome} content={cargo}>
                <button type="button" className="demo-balao-avatar" aria-label={nome}>
                  <Avatar name={nome} photo={retrato(fundo, nome[0])} size="2.5rem" />
                </button>
              </Popover>
            ))}
          </div>
        </Bloco>
      </div>

      <Bloco titulo={t('paginas.baloes.secoes.conteudoLivre')} descricao={t('paginas.baloes.textos.oConteudoPodeTer')}>
        <div className="demo-linha">
          <Popover
            title={t('paginas.baloes.textos.pedidoPed20260042')}
            position="right"
            width="19rem"
            content={
              <div className="demo-balao-rico">
                <p>
                  Mercado Bom Preço · <strong>R$ 1.239,90</strong>
                </p>
                <p>{tc('Entrega prevista para amanhã, das 8h às 12h.')}</p>
                <div className="demo-linha">
                  <Button label={tc("Ver pedido")} size="small" format="rectangle" onClick={() => toast.info(tc('Ver pedido'), 'PED-2026-0042')} />
                  <Button label={tc("Copiar código")} size="small" appearance="outline" format="rectangle" onClick={() => toast.success(tc('Copiado'), 'PED-2026-0042')} />
                </div>
              </div>
            }
          >
            <Button label={t('paginas.baloes.textos.resumoDoPedido')} icon="package" appearance="outline" format="rectangle" />
          </Popover>
        </div>
      </Bloco>
    </div>
  );
}
