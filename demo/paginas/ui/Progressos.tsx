import { useState } from 'react';
import { Button, PageHeader, ButtonGroup, Progress, type ProgressColor } from '../../../src';
import { Bloco } from '../Bloco';
import { useT } from '../../i18n/useT';

const VALORES = [10, 25, 50, 75, 100];
const CORES: ProgressColor[] = ['primary', 'accent', 'success', 'info', 'warning'];
const CORES_2: ProgressColor[] = ['secondary', 'warning', 'info', 'success', 'danger'];

export function PaginaProgressos() {
  const { t, tc } = useT();
  const [rodada, setRodada] = useState(0);
  const [envio, setEnvio] = useState(40);

  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.progresso.titulo')} icon="chart-column" breadcrumb />

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.progresso.secoes.basico')}>
          <div className="demo-prog-pilha">
            {VALORES.map((v) => (
              <Progress key={v} value={v} label={t('paginas.progresso.textos.exemploV', { v })} />
            ))}
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.progresso.secoes.cores')}>
          <div className="demo-prog-pilha">
            {CORES_2.map((c, i) => (
              <Progress key={c} value={VALORES[i]} color={c} label={t('paginas.progresso.textos.exemploC', { c })} />
            ))}
          </div>
        </Bloco>

        <Bloco titulo={t('paginas.progresso.secoes.listrado')}>
          <div className="demo-prog-pilha">
            {CORES.map((c, i) => (
              <Progress key={c} value={VALORES[i]} color={c} appearance="striped" height="lg" label={t('paginas.progresso.textos.listradoC', { c })} />
            ))}
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.progresso.secoes.alturas')} descricao={t('paginas.progresso.textos.xsSmMdPadrao')}>
          <div className="demo-prog-pilha">
            {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((a, i) => (
              <Progress key={a} value={VALORES[i]} height={a} label={t('paginas.progresso.textos.alturaA', { a })} />
            ))}
          </div>
        </Bloco>

        <Bloco titulo={t('paginas.progresso.secoes.listradoAnimado')}>
          <div className="demo-prog-pilha">
            {CORES.map((c, i) => (
              <Progress key={c} value={VALORES[i]} color={c} appearance="striped" animated height="lg" label={t('paginas.progresso.textos.animadoC', { c })} />
            ))}
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.progresso.secoes.gradiente')}>
          <div className="demo-prog-pilha">
            {CORES.map((c, i) => (
              <Progress key={c} value={VALORES[i]} color={c} appearance="gradient" height="lg" label={t('paginas.progresso.textos.gradienteC', { c })} />
            ))}
          </div>
        </Bloco>

        <Bloco titulo={t('paginas.progresso.secoes.valorDentroDaBarra')}>
          <div className="demo-prog-pilha">
            {CORES.map((c, i) => (
              <Progress key={c} value={VALORES[i] === 100 ? 90 : VALORES[i] + 10} color={c} height="xl" showValue="inside" label={t('paginas.progresso.textos.rotuloC', { c })} />
            ))}
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.progresso.secoes.variasBarras')} descricao={t('paginas.progresso.textos.segmentosEmpilhadosNaMesma')}>
          <div className="demo-prog-pilha">
            {(['xs', 'sm', 'lg', 'xl'] as const).map((a, i) => (
              <Progress
                key={a}
                height={a}
                label={t('paginas.progresso.textos.distribuicao')}
                showValue={a === 'xl' ? 'inside' : 'none'}
                segments={[
                  { value: 10 + i * 5, color: 'primary', label: t('paginas.progresso.textos.pedidos') },
                  { value: 15 + i * 3, color: 'success', label: t('paginas.progresso.textos.pagos') },
                  { value: 10 + i * 4, color: i % 2 ? 'warning' : 'danger', label: t('paginas.progresso.textos.pendentes') },
                ]}
              />
            ))}
          </div>
        </Bloco>

        <Bloco
          titulo={t('paginas.progresso.secoes.entradaAnimada')}
          descricao={
            <>
              {tc('A barra cresce do zero ao aparecer.')}{' '}
              <button type="button" className="demo-prog-repetir" onClick={() => setRodada((r) => r + 1)}>
                {tc('Repetir')}
              </button>
            </>
          }
        >
          <div className="demo-prog-pilha" key={rodada}>
            {CORES.map((c, i) => (
              <Progress key={c} value={VALORES[i]} color={c} appearance="gradient" animateIn label={t('paginas.progresso.textos.entradaC', { c })} />
            ))}
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.progresso.secoes.etiquetaMarcadorEBalao')}>
          <div className="demo-prog-pilha demo-prog-pilha--folga">
            {(
              [
                [tc('Celulares'), 50, 'primary'],
                [tc('Relógios'), 60, 'accent'],
                [tc('Camisetas'), 70, 'success'],
              ] as const
            ).map(([etiqueta, v, c]) => (
              <Progress key={etiqueta} tag={etiqueta} value={v} color={c} height="sm" marker showValue="popover" />
            ))}
          </div>
        </Bloco>

        <Bloco titulo={t('paginas.progresso.secoes.marcos')} descricao={t('paginas.progresso.textos.pontosAoLongoDa')}>
          <div className="demo-prog-pilha demo-prog-pilha--folga-p">
            {CORES.map((c, i) => (
              <Progress key={c} value={[50, 60, 70, 80, 90][i]} color={c} height="xs" milestones={[25, 50, 75]} label={t('paginas.progresso.textos.etapasC', { c })} />
            ))}
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.progresso.secoes.pilulaNaPonta')}>
          <div className="demo-prog-pilha demo-prog-pilha--folga">
            {(['primary', 'accent', 'success'] as const).map((c, i) => (
              <Progress key={c} value={[50, 60, 70][i]} color={c} height="xs" showValue="pill" label={t('paginas.progresso.textos.pilulaC', { c })} />
            ))}
          </div>
        </Bloco>

        <Bloco titulo={t('paginas.progresso.secoes.trilhaColoridaEValor')}>
          <div className="demo-prog-pilha">
            {[...CORES, 'danger' as const].map((c, i) => (
              <Progress key={c} value={[10, 20, 40, 60, 80, 100][i]} color={c} appearance="gradient" height="lg" coloredTrack showValue="end" label={t('paginas.progresso.textos.trilhaC', { c })} />
            ))}
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.progresso.secoes.dependenciasDoProjeto')}>
          <div className="demo-prog-pilha">
            <Progress
              height="xl"
              showValue="inside"
              label={t('paginas.progresso.textos.dependenciasDoProjeto')}
              segments={[
                { value: 25, color: 'primary', label: t('paginas.progresso.textos.html') },
                { value: 35, color: 'accent', label: t('paginas.progresso.textos.css') },
                { value: 40, color: 'danger', label: t('paginas.progresso.textos.javascript') },
              ]}
            />
            <div className="demo-prog-legenda">
              {(
                [
                  ['HTML', 25, 'primary'],
                  ['CSS', 35, 'accent'],
                  ['JavaScript', 40, 'danger'],
                ] as const
              ).map(([nome, v, c]) => (
                <div key={nome} className="demo-prog-legenda-item">
                  <span>{nome}</span>
                  <Progress value={v} color={c} height="xs" showValue="end" label={nome} />
                </div>
              ))}
            </div>
          </div>
        </Bloco>
      </div>

      <Bloco titulo={t('paginas.progresso.secoes.valorDinamico')} descricao={t('paginas.progresso.textos.aBarraAnimaAo')}>
        <div className="demo-prog-pilha">
          <Progress value={envio} color={envio >= 100 ? 'success' : 'primary'} height="lg" appearance="striped" animated={envio < 100} showValue="end" label={t('paginas.progresso.textos.envioDoArquivo')} />
          <div>
            <ButtonGroup label={t('paginas.progresso.textos.controleDoEnvio')} appearance="outline" format="rectangle" size="small">
              <Button icon="minus" aria-label={t('paginas.progresso.textos.diminuir10')} tooltip="−10%" onClick={() => setEnvio((v) => Math.max(0, v - 10))} />
              <Button label={t('paginas.progresso.textos.zerar')} onClick={() => setEnvio(0)} />
              <Button icon="plus" aria-label={t('paginas.progresso.textos.aumentar10')} tooltip="+10%" onClick={() => setEnvio((v) => Math.min(100, v + 10))} />
            </ButtonGroup>
          </div>
        </div>
      </Bloco>
    </div>
  );
}
