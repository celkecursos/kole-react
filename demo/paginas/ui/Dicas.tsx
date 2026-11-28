import { Avatar, Button, PageHeader, Tooltip, Icon, type TooltipColor, type TooltipPlacement, type ButtonSeverity } from '../../../src';
import { Bloco, retrato } from '../Bloco';
import { useT, type TradutorDemo } from '../../i18n/useT';

const DIRECOES = (t: TradutorDemo['t']): Array<{ posicao: TooltipPlacement; rotulo: string }> => ([
  { posicao: 'top', rotulo: t('paginas.dicas.textos.dicaEmCima') },
  { posicao: 'right', rotulo: t('paginas.dicas.textos.dicaADireita') },
  { posicao: 'bottom', rotulo: t('paginas.dicas.textos.dicaEmbaixo') },
  { posicao: 'left', rotulo: t('paginas.dicas.textos.dicaAEsquerda') },
]);

const CORES = (t: TradutorDemo['t']): Array<{ cor: TooltipColor; rotulo: string; posicao: TooltipPlacement; botao: ButtonSeverity; aparencia?: 'outline' }> => ([
  { cor: 'primary', rotulo: t('paginas.dicas.textos.primaria'), posicao: 'top', botao: 'primary' },
  { cor: 'secondary', rotulo: t('paginas.dicas.textos.secundaria'), posicao: 'right', botao: 'secondary' },
  { cor: 'warning', rotulo: t('paginas.dicas.textos.aviso'), posicao: 'bottom', botao: 'warning' },
  { cor: 'info', rotulo: t('paginas.dicas.textos.info'), posicao: 'left', botao: 'info' },
  { cor: 'success', rotulo: t('paginas.dicas.textos.sucesso'), posicao: 'top', botao: 'success' },
  { cor: 'danger', rotulo: t('paginas.dicas.textos.perigo'), posicao: 'bottom', botao: 'danger' },
  { cor: 'accent', rotulo: t('paginas.dicas.textos.destaque'), posicao: 'top', botao: 'accent' },
  { cor: 'light', rotulo: t('paginas.dicas.textos.clara'), posicao: 'top', botao: 'secondary', aparencia: 'outline' },
  { cor: 'default', rotulo: t('paginas.dicas.textos.padrao'), posicao: 'top', botao: 'dark' },
]);

export function PaginaDicas() {
  const { t, tc } = useT();
  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.dicas.titulo')} icon="message-square" breadcrumb />

      <Bloco titulo={t('paginas.dicas.secoes.direcoes')} descricao={t('paginas.dicas.textos.passeOMouseOu')}>
        <div className="demo-linha">
          {DIRECOES(t).map((d) => (
            <Tooltip key={d.posicao} text={tc(d.rotulo)} position={d.posicao}>
              <Button label={tc(d.rotulo)} format="rectangle" />
            </Tooltip>
          ))}
        </div>
      </Bloco>

      <Bloco titulo={t('paginas.dicas.secoes.cores')}>
        <div className="demo-linha">
          {CORES(t).map((c) => (
            <Tooltip key={c.cor} text={t('paginas.dicas.textos.dicaValor', { valor: c.rotulo.toLowerCase() })} color={c.cor} position={c.posicao}>
              <Button label={tc(c.rotulo)} severity={c.botao} appearance={c.aparencia} format="rectangle" />
            </Tooltip>
          ))}
        </div>
      </Bloco>

      <div className="demo-colunas-3">
        <Bloco titulo={t('paginas.dicas.secoes.emLinks')}>
          <p className="demo-dicas-texto">{t('paginas.dicas.textos.passeOMouseSobre')}<Tooltip text={t('paginas.dicas.textos.abreAPoliticaDe')} color="primary">
              <a href="#/ui/dicas" onClick={(e) => e.preventDefault()}>{t('paginas.dicas.textos.link')}</a>
            </Tooltip>{t('paginas.dicas.textos.paraVerADica')}</p>
        </Bloco>
        <Bloco titulo={t('paginas.dicas.secoes.emIcones')} descricao={t('paginas.dicas.textos.botoesSoComIcone')}>
          <div className="demo-linha demo-linha--centro">
            {(
              [
                ['house', tc('Início'), 'primary'],
                ['mail', tc('Mensagens'), 'secondary'],
                ['user-plus', tc('Convidar pessoa'), 'warning'],
                ['send', tc('Enviar'), 'info'],
                ['ellipsis', tc('Mais opções'), 'success'],
              ] as const
            ).map(([icone, rotulo, cor]) => (
              <Tooltip key={icone} text={rotulo} color={cor}>
                <button type="button" className={`demo-dicas-icone demo-dicas-icone--${cor}`} aria-label={rotulo}>
                  <Icon icon={icone} />
                </button>
              </Tooltip>
            ))}
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.dicas.secoes.elementoDesabilitado')} descricao={t('paginas.dicas.textos.aDicaAbreMesmo')}>
          <div>
            <Tooltip text={t('paginas.dicas.textos.dicaDoBotaoDesabilitado')}>
              <Button label={t('paginas.dicas.textos.botaoDesabilitado')} format="rectangle" disabled />
            </Tooltip>
          </div>
        </Bloco>

        <Bloco titulo={t('paginas.dicas.secoes.emImagens')}>
          <div className="demo-linha demo-linha--centro">
            {(
              [
                ['Ana Pereira', '#1f5fe0', '2rem'],
                ['Bruno Lima', '#e8590c', '2.75rem'],
                ['Carla Dias', '#15803d', '3.5rem'],
              ] as const
            ).map(([nome, fundo, tamanho]) => (
              <Tooltip key={nome} text={nome} color="primary">
                <button type="button" className="demo-dicas-avatar" aria-label={nome}>
                  <Avatar name={nome} photo={retrato(fundo, nome[0])} size={tamanho} />
                </button>
              </Tooltip>
            ))}
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.dicas.secoes.conteudoFormatado')} descricao={t('paginas.dicas.textos.oTextoPodeTer')}>
          <div>
            <Tooltip
              text={
                <>
                  <strong>{tc('Atalho:')}</strong> Ctrl + S
                  <br />
                  <em>{tc('Salva sem sair da tela.')}</em>
                </>
              }
              position="right"
            >
              <Button label={t('paginas.dicas.textos.salvar')} icon="save" appearance="outline" format="rectangle" />
            </Tooltip>
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.dicas.secoes.peloProprioBotao')} descricao={<>{tc('O Button aceita a prop tooltip (útil nos que têm só ícone).')}</>}>
          <div className="demo-linha">
            <Button icon="pencil" tooltip={t('paginas.dicas.textos.editar')} aria-label={t('paginas.dicas.textos.editar')} appearance="soft" format="rectangle" />
            <Button icon="copy" tooltip={t('paginas.dicas.textos.duplicar')} aria-label={t('paginas.dicas.textos.duplicar')} appearance="soft" format="rectangle" />
            <Button icon="trash-2" tooltip={t('paginas.dicas.textos.excluir')} aria-label={t('paginas.dicas.textos.excluir')} severity="danger" appearance="soft" format="rectangle" />
          </div>
        </Bloco>
      </div>
    </div>
  );
}
