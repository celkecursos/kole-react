import { useState } from 'react';
import { Alert, Avatar, Button, PageHeader, type AlertColor } from '../../../src';
import { Bloco, retrato } from '../Bloco';
import { useT, type TradutorDemo } from '../../i18n/useT';
import { rico } from '../../i18n/rico';

const CORES: { cor: AlertColor; nome: string }[] = [
  { cor: 'primary', nome: 'principal' },
  { cor: 'accent', nome: 'de destaque' },
  { cor: 'success', nome: 'de sucesso' },
  { cor: 'danger', nome: 'de erro' },
  { cor: 'warning', nome: 'de atenção' },
  { cor: 'info', nome: 'informativo' },
  { cor: 'neutral', nome: 'neutro' },
];

const PRINCIPAIS = CORES.filter((c) => ['primary', 'accent', 'warning', 'danger'].includes(c.cor));

const PESSOAS = (t: TradutorDemo['t']) => ([
  { nome: t('paginas.alertas.textos.anaPereira'), cor: '#1f5fe0' },
  { nome: t('paginas.alertas.textos.brunoLima'), cor: '#f7931e' },
  { nome: t('paginas.alertas.textos.carlaDias'), cor: '#15803d' },
  { nome: t('paginas.alertas.textos.danielMoreira'), cor: '#b42318' },
]);

export function PaginaAlertas() {
  const { t, tc } = useT();
  const [vivos, setVivos] = useState<number[]>([]);

  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.alertas.titulo')} icon="triangle-alert" breadcrumb />

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.alertas.secoes.padrao')}>
          {CORES.map((c) => (
            <Alert key={c.cor} severity={c.cor} icon={false} message={t('paginas.alertas.textos.umAlertaNomeSimples', { nome: c.nome })} />
          ))}
        </Bloco>

        <Bloco titulo={t('paginas.alertas.secoes.comLinks')}>
          {CORES.map((c) => (
            <Alert key={c.cor} severity={c.cor} icon={false}>{t('paginas.alertas.textos.umAlertaNomeCom', { nome: c.nome })}<a href="#/ui/alertas">{t('paginas.alertas.textos.umLinkDeExemplo')}</a>{t('paginas.alertas.textos.cliqueSeQuiser')}</Alert>
          ))}
        </Bloco>

        <Bloco titulo={t('paginas.alertas.secoes.solidos')}>
          {CORES.map((c) => (
            <Alert key={c.cor} severity={c.cor} appearance="solid" icon={false} dismissible message={t('paginas.alertas.textos.umAlertaSolidoNome', { nome: c.nome })} />
          ))}
        </Bloco>

        <Bloco titulo={t('paginas.alertas.secoes.contorno')}>
          {CORES.map((c) => (
            <Alert key={c.cor} severity={c.cor} appearance="outline" icon={false} dismissible message={t('paginas.alertas.textos.umAlertaDeContorno', { nome: c.nome })} />
          ))}
        </Bloco>

        <Bloco titulo={t('paginas.alertas.secoes.dispensavel')} descricao={t('paginas.alertas.textos.oTiraOAlerta')}>
          <Alert severity="warning" icon={false} dismissible>{rico(t('paginas.alertas.textos.atencaoReviseOsCampos'))}</Alert>
        </Bloco>

        <Bloco titulo={t('paginas.alertas.secoes.exemploAoVivo')} descricao={t('paginas.alertas.textos.cadaCliqueCriaUm')}>
          <div>
            <Button label={t('paginas.alertas.textos.mostrarAlerta')} icon="plus" onClick={() => setVivos((l) => [...l, Date.now()])} />
          </div>
          {vivos.map((id, i) => (
            <Alert
              key={id}
              severity="success"
              icon="circle-check"
              message={t('paginas.alertas.textos.pedidoPed2026Valor', { valor: String(60 + i).padStart(4, '0') })}
              onClose={() => setVivos((l) => l.filter((x) => x !== id))}
            />
          ))}
        </Bloco>

        <Bloco titulo={t('paginas.alertas.secoes.arredondadosSolidos')}>
          {PRINCIPAIS.map((c) => (
            <Alert key={c.cor} severity={c.cor} appearance="solid" format="pill" icon={false} dismissible message={t('paginas.alertas.textos.umAlertaSolidoArredondado', { nome: c.nome })} />
          ))}
        </Bloco>

        <Bloco titulo={t('paginas.alertas.secoes.arredondadosDeContorno')}>
          {PRINCIPAIS.map((c) => (
            <Alert key={c.cor} severity={c.cor} appearance="outline" format="pill" icon={false} dismissible message={t('paginas.alertas.textos.umAlertaDeContorno2', { nome: c.nome })} />
          ))}
        </Bloco>

        <Bloco titulo={t('paginas.alertas.secoes.solidosComSombras')}>
          {(['primary', 'accent'] as const).flatMap((cor) =>
            (['small', 'medium', 'large'] as const).map((s) => (
              <Alert key={cor + s} severity={cor} appearance="solid" shadow={s} icon={false} dismissible message={t('paginas.alertas.textos.umAlertaSolidoCom', { s })} />
            )),
          )}
        </Bloco>

        <Bloco titulo={t('paginas.alertas.secoes.padraoComSombras')}>
          {(['primary', 'accent'] as const).flatMap((cor) =>
            (['small', 'medium', 'large'] as const).map((s) => (
              <Alert key={cor + s} severity={cor} shadow={s} icon={false} message={t('paginas.alertas.textos.umAlertaComSombra', { s })} />
            )),
          )}
        </Bloco>

        <Bloco titulo={t('paginas.alertas.secoes.arredondadosPadrao')}>
          {PRINCIPAIS.map((c) => (
            <Alert key={c.cor} severity={c.cor} format="pill" icon={false} dismissible message={t('paginas.alertas.textos.umAlertaArredondadoNome', { nome: c.nome })} />
          ))}
        </Bloco>

        <Bloco titulo={t('paginas.alertas.secoes.arredondadosComDestacado')}>
          {PRINCIPAIS.map((c) => (
            <Alert
              key={c.cor}
              severity={c.cor}
              format="pill"
              icon={false}
              dismissible
              closeButton="circle"
              message={t('paginas.alertas.textos.umAlertaArredondadoNome', { nome: c.nome })}
            />
          ))}
        </Bloco>

        <Bloco titulo={t('paginas.alertas.secoes.comIcones')}>
          <Alert severity="primary" message={t('paginas.alertas.textos.umAlertaDeExemplo')} />
          <Alert severity="success" message={t('paginas.alertas.textos.pagamentoConfirmado')} />
          <Alert severity="warning" message={t('paginas.alertas.textos.estoqueDeCafeAbaixo')} />
          <Alert severity="danger" message={t('paginas.alertas.textos.falhaAoEmitirA')} />
        </Bloco>

        <Bloco titulo={t('paginas.alertas.secoes.destaqueBordaLateral')}>
          <Alert severity="primary" appearance="accent" shadow="small" dismissible message={t('paginas.alertas.textos.umAlertaPrincipalCom')} />
          <Alert severity="success" appearance="accent" shadow="small" dismissible message={t('paginas.alertas.textos.umAlertaDeSucesso')} />
          <Alert severity="warning" appearance="accent" shadow="small" dismissible message={t('paginas.alertas.textos.umAlertaDeAtencao')} />
          <Alert severity="danger" appearance="accent" shadow="small" dismissible message={t('paginas.alertas.textos.umAlertaDeErro')} />
        </Bloco>

        <Bloco titulo={t('paginas.alertas.secoes.comImagem')}>
          {PESSOAS(t).map((p, i) => (
            <Alert
              key={p.nome}
              severity={PRINCIPAIS[i].cor}
              format="pill"
              dismissible
              media={<Avatar name={tc(p.nome)} photo={retrato(p.cor, p.nome[0])} size="1.75rem" />}
              message={t('paginas.alertas.textos.nomeComentouNoPedido', { nome: p.nome, v: 42 + i })}
            />
          ))}
        </Bloco>

        <Bloco titulo={t('paginas.alertas.secoes.comImagensDeTamanhos')}>
          {PESSOAS(t).map((p, i) => (
            <Alert
              key={p.nome}
              severity={PRINCIPAIS[i].cor}
              dismissible
              media={<Avatar name={tc(p.nome)} photo={retrato(p.cor, p.nome[0])} format="square" size={`${1.5 + i * 0.5}rem`} />}
              message={t('paginas.alertas.textos.nomeAtualizouOCadastro', { nome: p.nome })}
            />
          ))}
        </Bloco>
      </div>

      <div className="demo-colunas-4">
        <Alert
          severity="primary"
          appearance="solid"
          title={t('paginas.alertas.textos.alertaInformativo')}
          message={t('paginas.alertas.textos.haUmaNovaVersao')}
          dismissible
          actions={
            <>
              <a href="#/ui/alertas">{t('paginas.alertas.textos.agoraNao')}</a>
              <a href="#/ui/alertas">{t('paginas.alertas.textos.abrir')}</a>
            </>
          }
        />
        <Alert severity="accent" appearance="solid" title={t('paginas.alertas.textos.alertaDeDestaque')} message={t('paginas.alertas.textos.metaDoMesAtingida')} dismissible actions={<a href="#/ui/alertas">{t('paginas.alertas.textos.fechar')}</a>} />
        <Alert
          severity="warning"
          appearance="solid"
          title={t('paginas.alertas.textos.alertaDeAtencao')}
          message={t('paginas.alertas.textos.t3PedidosSemConfirmacao')}
          dismissible
          actions={
            <>
              <a href="#/ui/alertas">{t('paginas.alertas.textos.ignorar')}</a>
              <a href="#/pedidos">{t('paginas.alertas.textos.ver')}</a>
            </>
          }
        />
        <Alert
          severity="danger"
          appearance="solid"
          title={t('paginas.alertas.textos.alertaDeErro')}
          message={t('paginas.alertas.textos.aIntegracaoComO')}
          dismissible
          actions={
            <>
              <a href="#/ui/alertas">{t('paginas.alertas.textos.fechar')}</a>
              <a href="#/ui/alertas">{t('paginas.alertas.textos.tentarDeNovo')}</a>
            </>
          }
        />
        <Alert
          severity="primary"
          appearance="outline"
          title={t('paginas.alertas.textos.alertaInformativo')}
          message={t('paginas.alertas.textos.haUmaNovaVersao')}
          dismissible
          actions={
            <>
              <a href="#/ui/alertas">{t('paginas.alertas.textos.agoraNao')}</a>
              <a href="#/ui/alertas">{t('paginas.alertas.textos.abrir')}</a>
            </>
          }
        />
        <Alert severity="success" appearance="outline" title={t('paginas.alertas.textos.alertaDeSucesso')} message={t('paginas.alertas.textos.backupDiarioConcluido')} dismissible actions={<a href="#/ui/alertas">{t('paginas.alertas.textos.fechar')}</a>} />
        <Alert
          severity="warning"
          appearance="outline"
          title={t('paginas.alertas.textos.alertaDeAtencao')}
          message={t('paginas.alertas.textos.oCertificadoDigitalVence')}
          dismissible
          actions={
            <>
              <a href="#/ui/alertas">{t('paginas.alertas.textos.depois')}</a>
              <a href="#/ui/alertas">{t('paginas.alertas.textos.renovar')}</a>
            </>
          }
        />
        <Alert
          severity="danger"
          appearance="outline"
          title={t('paginas.alertas.textos.alertaDeErro')}
          message={t('paginas.alertas.textos.naoFoiPossivelEnviar')}
          dismissible
          actions={
            <>
              <a href="#/ui/alertas">{t('paginas.alertas.textos.fechar')}</a>
              <a href="#/ui/alertas">{t('paginas.alertas.textos.reenviar')}</a>
            </>
          }
        />
      </div>

      <Bloco titulo={t('paginas.alertas.secoes.conteudoAdicional')}>
        <div className="demo-colunas">
          {(['primary', 'accent', 'success', 'warning'] as const).map((cor) => (
            <Alert key={cor} severity={cor} appearance="band" icon={false} title={t('paginas.alertas.textos.obrigadoPorAvisar')} dismissible>{t('paginas.alertas.textos.recebemosORelatoDo')}<a href="#/ui/alertas">{t('paginas.alertas.textos.acompanhePeloSuporte')}</a>.
            </Alert>
          ))}
        </div>
      </Bloco>

      <div className="demo-colunas-4">
        <Alert
          severity="primary"
          appearance="card"
          icon="info"
          title={t('paginas.alertas.textos.informacao')}
          message={t('paginas.alertas.textos.esteAlertaMostraUma')}
          dismissible
          actions={
            <>
              <Button label={t('paginas.alertas.textos.recusar')} severity="danger" appearance="outline" />
              <Button label={t('paginas.alertas.textos.aceitar')} />
            </>
          }
        />
        <Alert
          severity="success"
          appearance="card"
          title={t('paginas.alertas.textos.confirmado')}
          message={t('paginas.alertas.textos.esteAlertaConfirmaQue')}
          dismissible
          actions={<Button label={t('paginas.alertas.textos.fechar')} severity="success" />}
        />
        <Alert
          severity="warning"
          appearance="card"
          title={t('paginas.alertas.textos.atencao')}
          message={t('paginas.alertas.textos.esteAlertaAvisaSobre')}
          dismissible
          actions={
            <>
              <Button label={t('paginas.alertas.textos.voltar')} severity="secondary" appearance="outline" />
              <Button label={t('paginas.alertas.textos.continuar')} severity="warning" />
            </>
          }
        />
        <Alert
          severity="danger"
          appearance="card"
          icon="circle-alert"
          title={t('paginas.alertas.textos.erro')}
          message={t('paginas.alertas.textos.esteAlertaAvisaSobre2')}
          dismissible
          actions={<Button label={t('paginas.alertas.textos.excluir')} icon="trash-2" severity="danger" />}
        />
      </div>
    </div>
  );
}
