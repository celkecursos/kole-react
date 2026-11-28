import { useState } from 'react';
import { Rating, PageHeader, Icon, useToast } from '../../../src';
import { Bloco } from '../Bloco';
import { useT, type TradutorDemo } from '../../i18n/useT';

const MENSAGENS = (t: TradutorDemo['t']) => ([t('paginas.avaliacoes.textos.muitoRuim'), t('paginas.avaliacoes.textos.ruim'), t('paginas.avaliacoes.textos.regular'), t('paginas.avaliacoes.textos.bom'), t('paginas.avaliacoes.textos.excelente')]);

export function PaginaAvaliacoes() {
  const { t } = useT();
  const toast = useToast();
  const [basica, setBasica] = useState(4);
  const [meia, setMeia] = useState(2.5);
  const [mensagem, setMensagem] = useState(4);
  const [servidor, setServidor] = useState(2);
  const [passando, setPassando] = useState<number | null>(null);
  const [notaPassar, setNotaPassar] = useState(3);
  const [limpar, setLimpar] = useState(3);

  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.avaliacoes.titulo')} icon="star" breadcrumb />

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.avaliacoes.secoes.basica')}>
          <div className="demo-aval">
            <p>{t('paginas.avaliacoes.textos.mostreUmPoucoDe')}<Icon icon="heart" className="demo-aval-coracao" />{t('paginas.avaliacoes.textos.avaliando')}</p>
            <Rating label={t('paginas.avaliacoes.textos.avaliacaoBasica')} value={basica} onChange={setBasica} />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.avaliacoes.secoes.meiasEstrelas')} descricao={t('paginas.avaliacoes.textos.comPasso05')}>
          <div className="demo-aval">
            <p>{t('paginas.avaliacoes.textos.naoSeEsquecaDe')}</p>
            <Rating label={t('paginas.avaliacoes.textos.avaliacaoDoProduto')} value={meia} onChange={setMeia} step={0.5} />
            <code className="demo-util-res">valor: {meia}</code>
          </div>
        </Bloco>

        <Bloco titulo={t('paginas.avaliacoes.secoes.mensagensPorNota')}>
          <div className="demo-aval">
            <p>{t('paginas.avaliacoes.textos.suaAvaliacaoEMuito')}</p>
            <Rating label={t('paginas.avaliacoes.textos.avaliacaoComMensagem')} value={mensagem} onChange={setMensagem} messages={MENSAGENS(t)} />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.avaliacoes.secoes.salvandoNoServidor')} descricao={t('paginas.avaliacoes.textos.aomudarDevolveUmaPromise')}>
          <div className="demo-aval">
            <p>{t('paginas.avaliacoes.textos.obrigadoPorAvaliar')}</p>
            <Rating
              label={t('paginas.avaliacoes.textos.avaliacaoSalvaNoServidor')}
              value={servidor}
              busyText={t('paginas.avaliacoes.textos.enviandoSuaNota')}
              onChange={(v) =>
                // servidor de mentira: responde em 1,5 s
                new Promise<void>((ok) =>
                  window.setTimeout(() => {
                    setServidor(v);
                    toast.success(t('paginas.avaliacoes.textos.notaRegistrada'), t('paginas.avaliacoes.textos.vDe5', { v }));
                    ok();
                  }, 1500),
                )
              }
            />
          </div>
        </Bloco>

        <Bloco titulo={t('paginas.avaliacoes.secoes.aoPassarOMouse')} descricao={t('paginas.avaliacoes.textos.aopassarAvisaANota')}>
          <div className="demo-aval">
            <p>{t('paginas.avaliacoes.textos.deASuaNota')}<strong className="demo-aval-num">{passando ?? notaPassar}</strong>
            </p>
            <Rating label={t('paginas.avaliacoes.textos.avaliacaoComEventoDe')} value={notaPassar} onChange={setNotaPassar} onHover={setPassando} icon="heart" />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.avaliacoes.secoes.limpar')} descricao={t('paginas.avaliacoes.textos.limpavelMostraOBotao')}>
          <div className="demo-aval">
            <p>{t('paginas.avaliacoes.textos.muitoObrigadoPeloSeu')}</p>
            <Rating label={t('paginas.avaliacoes.textos.avaliacaoQuePodeSer')} value={limpar} onChange={setLimpar} clearable />
          </div>
        </Bloco>
      </div>

      <Bloco titulo={t('paginas.avaliacoes.secoes.soLeituraComQuantas')} descricao={t('paginas.avaliacoes.textos.aceitaFracoesEx7')}>
        <div className="demo-aval demo-aval--leitura">
          <Rating label={t('paginas.avaliacoes.textos.notaDoFornecedor')} value={7.5} max={10} readOnly />
          <Rating label={t('paginas.avaliacoes.textos.notaMedia')} value={3.7} readOnly size="large" />
          <Rating label={t('paginas.avaliacoes.textos.notaDaEntrega')} value={4.2} readOnly size="small" />
        </div>
      </Bloco>
    </div>
  );
}
