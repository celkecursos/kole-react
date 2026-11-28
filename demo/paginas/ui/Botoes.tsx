import { useState } from 'react';
import { RowAction, Button, PageHeader, useToast, type ButtonProps, type ButtonSeverity } from '../../../src';
import { Bloco } from '../Bloco';
import { useT, type TradutorDemo } from '../../i18n/useT';

const CORES = (t: TradutorDemo['t']): { cor: ButtonSeverity; nome: string }[] => ([
  { cor: 'primary', nome: t('paginas.botoes.textos.principal') },
  { cor: 'accent', nome: t('paginas.botoes.textos.destaque') },
  { cor: 'success', nome: t('paginas.botoes.textos.sucesso') },
  { cor: 'danger', nome: t('paginas.botoes.textos.erro') },
  { cor: 'warning', nome: t('paginas.botoes.textos.atencao') },
  { cor: 'info', nome: t('paginas.botoes.textos.info') },
  { cor: 'secondary', nome: t('paginas.botoes.textos.secundario') },
  { cor: 'dark', nome: t('paginas.botoes.textos.escuro') },
]);

/** O botão em todas as cores. */
function Todas(props: Omit<ButtonProps, 'severity' | 'label'>) {
  const { t, tc } = useT();
  return (
    <div className="demo-linha">
      {CORES(t).map((c) => (
        <Button key={c.cor} severity={c.cor} label={tc(c.nome)} {...props} />
      ))}
    </div>
  );
}

export function PaginaBotoes() {
  const { t } = useT();
  const toast = useToast();
  const [alternado, setAlternado] = useState(false);
  const [carregandoDemo, setCarregandoDemo] = useState(false);

  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.botoes.titulo')} icon="square-mouse-pointer" breadcrumb />

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.botoes.secoes.padrao')} descricao={t('paginas.botoes.textos.formatoRetangulo')}>
          <Todas format="rectangle" />
          <div className="demo-linha">
            <Button label={t('paginas.botoes.textos.link')} appearance="text" format="rectangle" />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.botoes.secoes.arredondados')} descricao={t('paginas.botoes.textos.pilulaEOFormato')}>
          <Todas />
          <div className="demo-linha">
            <Button label={t('paginas.botoes.textos.link')} appearance="text" />
          </div>
        </Bloco>

        <Bloco titulo={t('paginas.botoes.secoes.suaves')} descricao={t('paginas.botoes.textos.aparenciaSuave')}>
          <Todas appearance="soft" format="rectangle" />
        </Bloco>
        <Bloco titulo={t('paginas.botoes.secoes.suavesArredondados')}>
          <Todas appearance="soft" />
        </Bloco>

        <Bloco titulo={t('paginas.botoes.secoes.contorno')}>
          <Todas appearance="outline" format="rectangle" />
        </Bloco>
        <Bloco titulo={t('paginas.botoes.secoes.contornoArredondados')}>
          <Todas appearance="outline" />
        </Bloco>

        <Bloco titulo={t('paginas.botoes.secoes.gradiente')}>
          <Todas appearance="gradient" format="rectangle" />
        </Bloco>
        <Bloco titulo={t('paginas.botoes.secoes.gradienteArredondados')}>
          <Todas appearance="gradient" />
        </Bloco>

        <Bloco titulo={t('paginas.botoes.secoes.desabilitados')}>
          <div className="demo-linha">
            <Button label={t('paginas.botoes.textos.principal')} disabled />
            <Button label={t('paginas.botoes.textos.secundario')} severity="secondary" disabled />
            <Button label={t('paginas.botoes.textos.principal')} appearance="outline" disabled />
            <Button label={t('paginas.botoes.textos.erro')} severity="danger" appearance="outline" disabled />
          </div>
        </Bloco>

        <Bloco titulo={t('paginas.botoes.secoes.alternancia')} descricao={t('paginas.botoes.textos.pressionadoLigaEDesliga')}>
          <div className="demo-linha">
            <Button label={alternado ? t('paginas.botoes.textos.ligado') : t('paginas.botoes.textos.desligado')} icon={alternado ? 'check' : 'x'} pressed={alternado} onClick={() => setAlternado((x) => !x)} />
            <Button label={t('paginas.botoes.textos.semprePressionado')} severity="accent" pressed />
            <Button label={t('paginas.botoes.textos.alternanciaDesabilitada')} severity="info" disabled />
          </div>
        </Bloco>
      </div>

      <Bloco titulo={t('paginas.botoes.secoes.carregando')} descricao={t('paginas.botoes.textos.oSpinnerSubstituiO')}>
        <div className="demo-linha">
          <Button label={t('paginas.botoes.textos.carregando')} loading />
          <Button label={t('paginas.botoes.textos.carregando')} severity="accent" appearance="outline" loading />
          <Button label={t('paginas.botoes.textos.carregando')} severity="info" appearance="soft" loading />
          <Button label={t('paginas.botoes.textos.carregando')} severity="warning" appearance="soft" loading iconPosition="right" />
          <Button
            label={carregandoDemo ? t('paginas.botoes.textos.salvando') : t('paginas.botoes.textos.cliqueParaSalvar')}
            icon="save"
            severity="success"
            loading={carregandoDemo}
            onClick={() => {
              setCarregandoDemo(true);
              setTimeout(() => {
                setCarregandoDemo(false);
                toast.success(t('paginas.botoes.textos.salvo'));
              }, 1500);
            }}
          />
        </div>
      </Bloco>

      <Bloco titulo={t('paginas.botoes.secoes.soIcone')} descricao={t('paginas.botoes.textos.semRotuloOBotao')}>
        <div className="demo-linha">
          {(
            [
              ['building-2', 'primary', 'rectangle', 'solid'],
              ['package', 'info', 'rectangle', 'solid'],
              ['trash-2', 'danger', 'rectangle', 'solid'],
              ['calendar', 'warning', 'rectangle', 'solid'],
              ['house', 'primary', 'pill', 'soft'],
              ['trash-2', 'danger', 'pill', 'soft'],
              ['bell', 'success', 'pill', 'soft'],
              ['shopping-cart', 'accent', 'pill', 'soft'],
              ['phone', 'primary', 'pill', 'outline'],
              ['message-square', 'info', 'pill', 'outline'],
              ['video', 'success', 'pill', 'outline'],
              ['save', 'danger', 'pill', 'outline'],
            ] as const
          ).map(([icone, cor, formato, aparencia], i) => (
            <Button key={i} icon={icone} severity={cor} format={formato} appearance={aparencia} tooltip={icone} aria-label={icone} />
          ))}
        </div>
      </Bloco>

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.botoes.secoes.fantasma')} descricao={t('paginas.botoes.textos.contornoDiscretoQueSe')}>
          <Todas appearance="ghost" format="rectangle" />
        </Bloco>
        <Bloco titulo={t('paginas.botoes.secoes.tipos')} descricao={t('paginas.botoes.textos.typeDoBotaoHtml')}>
          <form className="demo-linha" onSubmit={(e) => (e.preventDefault(), toast.info(t('paginas.botoes.textos.formularioEnviadoSubmit')))} onReset={() => toast.info(t('paginas.botoes.textos.formularioLimpoReset'))}>
            <Button label={t('paginas.botoes.textos.botao')} format="rectangle" />
            <Button label={t('paginas.botoes.textos.enviar')} type="submit" severity="success" format="rectangle" />
            <Button label={t('paginas.botoes.textos.limpar')} type="reset" severity="secondary" format="rectangle" />
          </form>
        </Bloco>

        <Bloco titulo={t('paginas.botoes.secoes.tamanhos')}>
          <div className="demo-linha demo-linha--centro">
            <Button label={t('paginas.botoes.textos.pequeno')} size="small" />
            <Button label={t('paginas.botoes.textos.medioPadrao')} severity="accent" />
            <Button label={t('paginas.botoes.textos.grande')} size="large" severity="success" />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.botoes.secoes.larguras')} descricao={t('paginas.botoes.textos.larguraMinimaViaStyle')}>
          <div className="demo-linha">
            {(['5rem', '7rem', '9rem', '11rem'] as const).map((w, i) => (
              <Button key={w} label={['P', 'M', 'G', 'GG'][i]} severity={(['primary', 'accent', 'warning', 'info'] as const)[i]} format="rectangle" style={{ minWidth: w }} />
            ))}
          </div>
        </Bloco>

        <Bloco titulo={t('paginas.botoes.secoes.sombras')}>
          <div className="demo-linha demo-linha--centro">
            <Button label={t('paginas.botoes.textos.pequena')} shadow="small" format="rectangle" />
            <Button label={t('paginas.botoes.textos.media')} shadow="medium" format="rectangle" />
            <Button label={t('paginas.botoes.textos.grande')} shadow="large" format="rectangle" />
            <Button label={t('paginas.botoes.textos.pequena')} severity="accent" size="small" shadow="small" format="rectangle" />
            <Button label={t('paginas.botoes.textos.media')} severity="info" shadow="medium" format="rectangle" />
            <Button label={t('paginas.botoes.textos.grande')} severity="success" size="large" shadow="large" format="rectangle" />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.botoes.secoes.elevados')} descricao={t('paginas.botoes.textos.sombraElevadoSombraDa')}>
          <Todas shadow="raised" format="rectangle" />
        </Bloco>

        <Bloco titulo={t('paginas.botoes.secoes.comIconeDestacado')} descricao={t('paginas.botoes.textos.iconedestacadoPoeOIcone')}>
          <div className="demo-linha">
            <Button label={t('paginas.botoes.textos.principal')} icon="message-square" highlightedIcon format="rectangle" />
            <Button label={t('paginas.botoes.textos.destaque')} icon="settings" severity="accent" highlightedIcon format="rectangle" />
            <Button label={t('paginas.botoes.textos.atencao')} icon="circle-alert" severity="warning" highlightedIcon />
            <Button label={t('paginas.botoes.textos.info')} icon="phone" severity="info" highlightedIcon />
            <Button label={t('paginas.botoes.textos.sucesso')} icon="check" severity="success" highlightedIcon iconPosition="right" format="rectangle" />
            <Button label={t('paginas.botoes.textos.cancelar')} icon="x" severity="danger" highlightedIcon iconPosition="right" />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.botoes.secoes.comIcone')}>
          <div className="demo-linha">
            <Button label={t('paginas.botoes.textos.novoPedido')} icon="plus" />
            <Button label={t('paginas.botoes.textos.exportar')} icon="download" severity="secondary" />
            <Button label={t('paginas.botoes.textos.proximo')} icon="arrow-right" iconPosition="right" appearance="outline" />
            <Button label={t('paginas.botoes.textos.excluir')} icon="trash-2" severity="danger" appearance="soft" />
          </div>
        </Bloco>
      </div>

      <Bloco titulo={t('paginas.botoes.secoes.acoesDeLinha')} descricao={t('paginas.botoes.textos.acaolinhaBotaoSoDe')}>
        <div className="demo-linha">
          <RowAction icon="eye" label={t('paginas.botoes.textos.visualizar')} severity="primary" />
          <RowAction icon="pencil" label={t('paginas.botoes.textos.editar')} severity="accent" />
          <RowAction icon="trash-2" label={t('paginas.botoes.textos.excluir')} severity="danger" />
        </div>
      </Bloco>

      <Bloco titulo={t('paginas.botoes.secoes.bloco')} descricao={t('paginas.botoes.textos.blocoOcupaTodaA')}>
        <Button label={t('paginas.botoes.textos.finalizarPedido')} icon="check" block format="rectangle" />
        <Button label={t('paginas.botoes.textos.continuarComprando')} severity="accent" block format="rectangle" />
        <div className="demo-botoes-meio">
          <Button label={t('paginas.botoes.textos.salvarRascunho')} severity="danger" appearance="soft" block format="rectangle" />
          <Button label={t('paginas.botoes.textos.agendarEnvio')} severity="warning" block format="rectangle" />
        </div>
        <div className="demo-linha" style={{ justifyContent: 'flex-end' }}>
          <Button label={t('paginas.botoes.textos.cancelar')} severity="secondary" format="rectangle" />
          <Button label={t('paginas.botoes.textos.confirmar')} severity="info" format="rectangle" />
        </div>
      </Bloco>
    </div>
  );
}
