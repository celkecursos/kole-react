import { useState } from 'react';
import { Button, PageHeader, Toast, useToast, type ToastColor, type ToastPosition, type ButtonSeverity } from '../../../src';
import { Bloco } from '../Bloco';
import { useT, type TradutorDemo } from '../../i18n/useT';

const POSICOES = (t: TradutorDemo['t']): Array<{ posicao: ToastPosition; rotulo: string }> => ([
  { posicao: 'top-left', rotulo: t('paginas.toasts.textos.topoAEsquerda') },
  { posicao: 'top-center', rotulo: t('paginas.toasts.textos.topoAoCentro') },
  { posicao: 'top-right', rotulo: t('paginas.toasts.textos.topoADireita') },
  { posicao: 'middle-left', rotulo: t('paginas.toasts.textos.meioAEsquerda') },
  { posicao: 'middle-center', rotulo: t('paginas.toasts.textos.meioAoCentro') },
  { posicao: 'middle-right', rotulo: t('paginas.toasts.textos.meioADireita') },
  { posicao: 'bottom-left', rotulo: t('paginas.toasts.textos.baseAEsquerda') },
  { posicao: 'bottom-center', rotulo: t('paginas.toasts.textos.baseAoCentro') },
  { posicao: 'bottom-right', rotulo: t('paginas.toasts.textos.baseADireita') },
]);

const CORES = (t: TradutorDemo['t']): Array<{ cor: ToastColor; rotulo: string }> => ([
  { cor: 'primary', rotulo: t('paginas.toasts.textos.primario') },
  { cor: 'secondary', rotulo: t('paginas.toasts.textos.secundario') },
  { cor: 'warning', rotulo: t('paginas.toasts.textos.aviso') },
  { cor: 'info', rotulo: t('paginas.toasts.textos.info') },
  { cor: 'success', rotulo: t('paginas.toasts.textos.sucesso') },
  { cor: 'danger', rotulo: t('paginas.toasts.textos.perigo') },
]);

export function PaginaToasts() {
  const { t, tc } = useT();
  const toast = useToast();
  // toasts fixos da página que podem ser fechados
  const [fechados, setFechados] = useState<string[]>([]);
  const fechar = (id: string) => () => setFechados((f) => [...f, id]);
  const aberto = (id: string) => !fechados.includes(id);

  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.toasts.titulo')} icon="bell" breadcrumb />

      <Bloco titulo={t('paginas.toasts.secoes.posicoes')} descricao={t('paginas.toasts.textos.usetoastMostrarPosicaoCada')}>
        <div className="demo-linha">
          {POSICOES(t).map((p) => (
            <Button
              key={p.posicao}
              label={tc(p.rotulo)}
              appearance="outline"
              format="rectangle"
              onClick={() => toast.show({ title: t('paginas.toasts.textos.celkeKole'), detail: t('paginas.toasts.textos.avisoEmValor', { valor: p.rotulo.toLowerCase() }), position: p.posicao, appearance: 'default', icon: 'bell' })}
            />
          ))}
        </div>
      </Bloco>

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.toasts.secoes.coresSuaves')} descricao={t('paginas.toasts.textos.fundoClaroDaCor')}>
          <div className="demo-linha">
            {CORES(t).map((c) => (
              <Button
                key={c.cor}
                label={tc(c.rotulo)}
                severity={c.cor as ButtonSeverity}
                appearance="soft"
                format="rectangle"
                onClick={() => toast.show({ title: tc(c.rotulo), detail: t('paginas.toasts.textos.seuAvisoApareceAqui'), color: c.cor, icon: 'bell' })}
              />
            ))}
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.toasts.secoes.coresSolidas')}>
          <div className="demo-linha">
            {CORES(t).map((c) => (
              <Button
                key={c.cor}
                label={tc(c.rotulo)}
                severity={c.cor as ButtonSeverity}
                format="rectangle"
                onClick={() => toast.show({ title: tc(c.rotulo), detail: t('paginas.toasts.textos.seuAvisoApareceAqui'), color: c.cor, appearance: 'solid', icon: 'bell' })}
              />
            ))}
          </div>
        </Bloco>
      </div>

      <div className="demo-colunas-3">
        <div className="demo-pilha">
          <Bloco titulo={t('paginas.toasts.secoes.exemploAoVivo')} descricao={t('paginas.toasts.textos.osAtalhosOkInfo')}>
            <div className="demo-linha">
              <Button label={t('paginas.toasts.textos.mostrarToast')} format="rectangle" onClick={() => toast.success(t('paginas.toasts.textos.pedidoSalvo'), t('paginas.toasts.textos.ped20260042Foi'))} />
              <Button label={t('paginas.toasts.textos.erro')} severity="danger" appearance="outline" format="rectangle" onClick={() => toast.danger(t('paginas.toasts.textos.falhaAoSalvar'), t('paginas.toasts.textos.tenteDeNovoEm'))} />
            </div>
          </Bloco>
          <Bloco titulo={t('paginas.toasts.secoes.esquemasDeCor')} descricao={t('paginas.toasts.textos.toastsFixosSolidosSo')}>
            <div className="demo-toasts-pilha">
              {(
                [
                  ['primary', tc('primária')],
                  ['accent', tc('de destaque')],
                  ['success', tc('de sucesso')],
                  ['info', 'informativa'],
                ] as const
              ).map(
                ([c, nome]) =>
                  aberto(`esq-${c}`) && (
                    <Toast key={c} color={c} appearance="solid" detail={t('paginas.toasts.textos.olaEsteEO', { nome })} onClose={fechar(`esq-${c}`)} />
                  ),
              )}
            </div>
          </Bloco>
        </div>

        <div className="demo-pilha">
          <Bloco titulo={t('paginas.toasts.secoes.basico')} descricao={t('paginas.toasts.textos.modeloComCabecalhoIcone')}>
            {aberto('basico') && (
              <Toast variant="header" appearance="default" icon="bell" title={t('paginas.toasts.textos.celkeKole')} time={tc("há 11 min")} detail={t('paginas.toasts.textos.olaEstaEUma')} onClose={fechar('basico')} />
            )}
          </Bloco>
          <Bloco titulo={t('paginas.toasts.secoes.empilhados')} descricao={t('paginas.toasts.textos.variosAvisosUmEmbaixo')}>
            <div className="demo-toasts-pilha">
              {aberto('pilha1') && (
                <Toast variant="header" appearance="default" icon="bell" title={t('paginas.toasts.textos.celkeKole')} time="agora" detail={t('paginas.toasts.textos.viuAssimMesmo')} onClose={fechar('pilha1')} />
              )}
              {aberto('pilha2') && (
                <Toast variant="header" appearance="default" icon="bell" title={t('paginas.toasts.textos.celkeKole')} time={tc("há 2 s")} detail={t('paginas.toasts.textos.atencaoOsAvisosSe')} onClose={fechar('pilha2')} />
              )}
            </div>
          </Bloco>
        </div>

        <div className="demo-pilha">
          <Bloco titulo={t('paginas.toasts.secoes.translucido')} descricao={t('paginas.toasts.textos.vidroFoscoDeixaO')}>
            <div className="demo-toasts-fundo">
              <Toast variant="header" appearance="translucent" icon="bell" title={t('paginas.toasts.textos.celkeKole')} time={tc("há 11 min")} detail={t('paginas.toasts.textos.olaEstaEUma')} onClose={() => toast.info(t('paginas.toasts.textos.eSoUmExemplo'), t('paginas.toasts.textos.esteFicaFixo'))} />
            </div>
          </Bloco>
          <Bloco titulo={t('paginas.toasts.secoes.conteudoProprio')} descricao={t('paginas.toasts.textos.botoesELinksDentro')}>
            <div className="demo-toasts-pilha">
              {aberto('proprio') && <Toast appearance="default" detail={t('paginas.toasts.textos.olaEstaEUma')} onClose={fechar('proprio')} />}
              <Toast
                appearance="default"
                detail={t('paginas.toasts.textos.olaEstaEUma')}
                actions={
                  <>
                    <Button label={t('paginas.toasts.textos.fazerAlgo')} size="small" format="rectangle" onClick={() => toast.success(t('paginas.toasts.textos.feito'))} />
                    <Button label={t('paginas.toasts.textos.fechar')} severity="secondary" size="small" format="rectangle" onClick={() => toast.info(t('paginas.toasts.textos.eSoUmExemplo'), t('paginas.toasts.textos.esteFicaFixo'))} />
                  </>
                }
              />
            </div>
          </Bloco>
        </div>
      </div>

      <Bloco titulo={t('paginas.toasts.secoes.centralizadoComFlex')} descricao={t('paginas.toasts.textos.umToastEUm')}>
        <div className="demo-toasts-centro">
          <Toast variant="header" appearance="default" icon="bell" title={t('paginas.toasts.textos.celkeKole')} time={tc("há 11 min")} detail={t('paginas.toasts.textos.olaEstaEUma')} />
        </div>
      </Bloco>

      {fechados.length > 0 && (
        <div>
          <Button label={t('paginas.toasts.textos.reabrirOsToastsFechados')} icon="rotate-cw" appearance="text" format="rectangle" onClick={() => setFechados([])} />
        </div>
      )}
    </div>
  );
}
