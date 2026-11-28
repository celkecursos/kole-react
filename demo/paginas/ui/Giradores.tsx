import { useState } from 'react';
import { Button, PageHeader, Card, Loading, Spinner, Skeleton, type SpinnerColor, type ButtonSeverity } from '../../../src';
import { Bloco } from '../Bloco';
import { useT } from '../../i18n/useT';
import { rico } from '../../i18n/rico';

const CORES: SpinnerColor[] = ['primary', 'secondary', 'success', 'danger', 'warning', 'info', 'accent', 'dark'];

export function PaginaGiradores() {
  const { t } = useT();
  const [salvando, setSalvando] = useState(false);

  const salvar = () => {
    setSalvando(true);
    window.setTimeout(() => setSalvando(false), 2000);
  };

  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.giradores.titulo')} icon="loader-circle" breadcrumb />

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.giradores.secoes.anel')} descricao={t('paginas.giradores.textos.giraSemPararO')}>
          <div>
            <Spinner />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.giradores.secoes.anelEmCores')}>
          <div className="demo-linha demo-linha--centro">
            {CORES.map((c) => (
              <Spinner key={c} color={c} />
            ))}
          </div>
        </Bloco>

        <Bloco titulo={t('paginas.giradores.secoes.pulso')} descricao={t('paginas.giradores.textos.cresceESomePara')}>
          <div>
            <Spinner type="pulse" />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.giradores.secoes.pulsoEmCores')}>
          <div className="demo-linha demo-linha--centro">
            {CORES.map((c) => (
              <Spinner key={c} type="pulse" color={c} />
            ))}
          </div>
        </Bloco>

        <Bloco titulo={t('paginas.giradores.secoes.pontos')} descricao={t('paginas.giradores.textos.tresPontosPiscandoEm')}>
          <div>
            <Spinner type="dots" />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.giradores.secoes.pontosEmCores')}>
          <div className="demo-linha demo-linha--centro">
            {CORES.map((c) => (
              <Spinner key={c} type="dots" color={c} size="small" />
            ))}
          </div>
        </Bloco>

        <Bloco titulo={t('paginas.giradores.secoes.alinhamentoComFlex')} descricao={t('paginas.giradores.textos.textoDeUmLado')}>
          <div className="demo-gir-flex">
            <Spinner />
          </div>
          <div className="demo-gir-flex demo-gir-flex--entre">{rico(t('paginas.giradores.textos.carregando'))}<Spinner label={t('paginas.giradores.textos.carregandoALista')} />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.giradores.secoes.alinhamentoFlutuante')}>
          <div className="demo-gir-fluxo">
            <Spinner className="demo-gir-direita" />
          </div>
          <div className="demo-gir-fluxo">
            <Spinner className="demo-gir-esquerda" />
          </div>
        </Bloco>

        <Bloco titulo={t('paginas.giradores.secoes.centralizado')}>
          <div className="demo-gir-centro">
            <Spinner />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.giradores.secoes.comMargem')} descricao={t('paginas.giradores.textos.espacoEmVoltaSeparado')}>
          <div>
            <Spinner className="demo-gir-margem" />
          </div>
        </Bloco>

        <Bloco titulo={t('paginas.giradores.secoes.tamanhos')} descricao={t('paginas.giradores.textos.pequenoMedioGrandeOu')}>
          <div className="demo-linha demo-linha--centro">
            <Spinner size="small" />
            <Spinner type="pulse" size="small" />
            <Spinner size="medium" />
            <Spinner type="pulse" size="medium" />
            <Spinner size="large" />
            <Spinner type="pulse" size="large" />
            <Spinner size="3.5rem" />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.giradores.secoes.comRotuloVisivel')}>
          <div className="demo-linha demo-linha--centro">
            <Spinner showLabel size="small" />
            <Spinner type="pulse" color="success" showLabel label={t('paginas.giradores.textos.sincronizando')} size="small" />
            <Spinner type="dots" color="accent" showLabel label={t('paginas.giradores.textos.digitando')} size="small" />
          </div>
        </Bloco>
      </div>

      <Bloco titulo={t('paginas.giradores.secoes.emBotoes')} descricao={<>Use cor=&quot;atual&quot; para o girador herdar a cor do botão.</>}>
        <div className="demo-linha demo-linha--centro">
          <Button icon={<Spinner size="0.875rem" color="current" />} appearance="soft" format="rectangle" aria-label={t('paginas.giradores.textos.carregando2')} disabled />
          <Button icon={<Spinner size="0.875rem" color="current" label="" />} label={t('paginas.giradores.textos.carregando3')} appearance="soft" format="rectangle" disabled />
          <Button icon={<Spinner type="pulse" size="0.875rem" color="current" />} appearance="soft" format="rectangle" aria-label={t('paginas.giradores.textos.carregando2')} disabled />
          {(['primary', 'secondary', 'success', 'info', 'warning', 'danger'] as ButtonSeverity[]).map((s) => (
            <Button key={s} icon={<Spinner type="pulse" size="0.875rem" color="current" label="" />} label={t('paginas.giradores.textos.carregando3')} severity={s} appearance="soft" format="rectangle" disabled />
          ))}
          <Button icon={<Spinner size="0.875rem" color="current" label="" />} label={t('paginas.giradores.textos.carregando3')} severity="dark" format="rectangle" disabled />
        </div>
        <div className="demo-linha demo-linha--centro">
          <Button label={salvando ? t('paginas.giradores.textos.salvando') : t('paginas.giradores.textos.salvar')} icon="save" loading={salvando} format="rectangle" onClick={salvar} />
          <span className="demo-bloco-desc demo-gir-nota">{t('paginas.giradores.textos.oProprioBotaoTem')}</span>
        </div>
      </Bloco>

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.giradores.secoes.silhuetas')} descricao={t('paginas.giradores.textos.skeletonOcupaOLugar')}>
          <Card>
            <div className="demo-pilha-p">
              <Skeleton width="60%" />
              <Skeleton />
              <Skeleton width="80%" />
              <Skeleton width="2.5rem" height="2.5rem" format="circle" />
            </div>
          </Card>
        </Bloco>
        <Bloco titulo={t('paginas.giradores.secoes.carregando')} descricao={t('paginas.giradores.textos.giradorComMensagemPara')}>
          <Card>
            <Loading message={t('paginas.giradores.textos.carregando2')} />
          </Card>
        </Bloco>
      </div>
    </div>
  );
}
