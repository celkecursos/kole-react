import { useState } from 'react';
import {
  Popover,
  Button,
  CloseButton,
  PageHeader,
  TextareaField,
  TextField,
  Dialog,
  Tooltip,
  useToast,
  type DialogAnimation,
  type DialogProps,
} from '../../../src';
import { Bloco } from '../Bloco';
import { useT, type TradutorDemo } from '../../i18n/useT';

const PARAGRAFO = (t: TradutorDemo['t']) => (t('paginas.modais.textos.esteEUmTexto'));

const ANIMACOES = (t: TradutorDemo['t']): Array<[DialogAnimation, string]> => ([
  ['scale', t('paginas.modais.textos.escala')],
  ['slide-right', t('paginas.modais.textos.deslizarDaDireita')],
  ['slide-up', t('paginas.modais.textos.deslizarDeBaixo')],
  ['newspaper', t('paginas.modais.textos.jornal')],
  ['fall', t('paginas.modais.textos.queda')],
  ['rotate-horizontal', t('paginas.modais.textos.girarNaHorizontal')],
  ['rotate-vertical', t('paginas.modais.textos.girarNaVertical')],
  ['super-scale', t('paginas.modais.textos.superEscala')],
  ['licensePlate', t('paginas.modais.textos.placa')],
  ['flip-up', t('paginas.modais.textos.girarDeBaixo')],
  ['rotate-left', t('paginas.modais.textos.girarDaEsquerda')],
]);

const TELA_CHEIA = (t: TradutorDemo['t']): Array<[DialogProps['fullScreenBelow'] | 'always', string]> => ([
  ['always', t('paginas.modais.textos.telaCheia')],
  ['sm', t('paginas.modais.textos.telaCheiaAbaixoDe')],
  ['md', t('paginas.modais.textos.telaCheiaAbaixoDe2')],
  ['lg', t('paginas.modais.textos.telaCheiaAbaixoDe3')],
  ['xl', t('paginas.modais.textos.telaCheiaAbaixoDe4')],
  ['xxl', t('paginas.modais.textos.telaCheiaAbaixoDe5')],
]);

export function PaginaModais() {
  const { t } = useT();
  const toast = useToast();
  // um diálogo aberto por vez, identificado por uma chave
  const [aberto, setAberto] = useState<string | null>(null);
  const [destinatario, setDestinatario] = useState('');
  const abrir = (chave: string) => () => setAberto(chave);
  const fechar = () => setAberto(null);
  const rodapePadrao = (
    <>
      <Button label={t('paginas.modais.textos.fechar')} severity="secondary" format="rectangle" onClick={fechar} />
      <Button
        label={t('paginas.modais.textos.salvarAlteracoes')}
        format="rectangle"
        onClick={() => {
          fechar();
          toast.success(t('paginas.modais.textos.alteracoesSalvas'));
        }}
      />
    </>
  );
  const texto = (n: number) => Array.from({ length: n }, (_, i) => <p key={i}>{PARAGRAFO(t)}</p>);
  const props = (chave: string): Pick<DialogProps, 'open' | 'onClose'> => ({ open: aberto === chave, onClose: fechar });

  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.modais.titulo')} icon="app-window" breadcrumb />

      <div className="demo-colunas-3">
        <Bloco titulo={t('paginas.modais.secoes.basico')}>
          <div>
            <Button label={t('paginas.modais.textos.abrirDialogo')} format="rectangle" onClick={abrir('basico')} />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.modais.secoes.fundoEstatico')} descricao={t('paginas.modais.textos.naoFechaComClique')}>
          <div>
            <Button label={t('paginas.modais.textos.abrirComFundoEstatico')} format="rectangle" onClick={abrir('estatico')} />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.modais.secoes.conteudoLongo')} descricao={t('paginas.modais.textos.oDialogoCresceE')}>
          <div>
            <Button label={t('paginas.modais.textos.abrirConteudoLongo')} format="rectangle" onClick={abrir('longo')} />
          </div>
        </Bloco>

        <Bloco titulo={t('paginas.modais.secoes.noTopo')} descricao={t('paginas.modais.textos.porPadraoODialogo')}>
          <div className="demo-linha">
            <Button label={t('paginas.modais.textos.centralizado')} format="rectangle" onClick={abrir('centro')} />
            <Button label={t('paginas.modais.textos.noTopo')} appearance="outline" format="rectangle" onClick={abrir('topo')} />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.modais.secoes.rolagemNoCorpo')} descricao={t('paginas.modais.textos.cabecalhoERodapeFixos')}>
          <div>
            <Button label={t('paginas.modais.textos.abrirComRolagemNo')} format="rectangle" onClick={abrir('corpo')} />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.modais.secoes.dicasEBaloes')} descricao={t('paginas.modais.textos.funcionamDentroDoDialogo')}>
          <div>
            <Button label={t('paginas.modais.textos.abrirDialogo')} format="rectangle" onClick={abrir('dicas')} />
          </div>
        </Bloco>

        <Bloco titulo={t('paginas.modais.secoes.usandoAGrade')}>
          <div>
            <Button label={t('paginas.modais.textos.abrirDialogo')} format="rectangle" onClick={abrir('grade')} />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.modais.secoes.alternarEntreDialogos')} descricao={t('paginas.modais.textos.umDialogoAbreO')}>
          <div>
            <Button label={t('paginas.modais.textos.abrirOPrimeiro')} format="rectangle" onClick={abrir('primeiro')} />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.modais.secoes.tamanhos')}>
          <div className="demo-linha">
            <Button label={t('paginas.modais.textos.extragrande')} format="rectangle" onClick={abrir('xg')} />
            <Button label={t('paginas.modais.textos.grande')} format="rectangle" onClick={abrir('g')} />
            <Button label={t('paginas.modais.textos.pequeno')} format="rectangle" onClick={abrir('p')} />
          </div>
        </Bloco>
      </div>

      <Bloco titulo={t('paginas.modais.secoes.telaCheia')} descricao={t('paginas.modais.textos.sempreOuSoAbaixo')}>
        <div className="demo-linha">
          {TELA_CHEIA(t).map(([chave, rotulo]) => (
            <Button key={chave} label={rotulo} format="rectangle" onClick={abrir(`cheia-${chave}`)} />
          ))}
        </div>
      </Bloco>

      <Bloco titulo={t('paginas.modais.secoes.conteudoVariavel')} descricao={t('paginas.modais.textos.oMesmoDialogoPreenchido')}>
        <div className="demo-linha">
          {['@ana', '@bruno', '@celke'].map((d, i) => (
            <Button
              key={d}
              label={t('paginas.modais.textos.mensagemParaD', { d })}
              severity={(['primary', 'accent', 'secondary'] as const)[i]}
              appearance="outline"
              format="rectangle"
              onClick={() => {
                setDestinatario(d);
                setAberto('mensagem');
              }}
            />
          ))}
        </div>
      </Bloco>

      <Bloco titulo={t('paginas.modais.secoes.efeitosDeEntrada')} descricao={<>animacao no Dialogo; desligados para quem prefere menos movimento.</>}>
        <div className="demo-modais-efeitos">
          {ANIMACOES(t).map(([chave, rotulo]) => (
            <Button key={chave} label={rotulo} appearance="outline" format="rectangle" block onClick={abrir(`anim-${chave}`)} />
          ))}
        </div>
      </Bloco>

      <div className="demo-colunas-3">
        <Bloco titulo={t('paginas.modais.secoes.botaoDeFechar')}>
          <div>
            <CloseButton />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.modais.secoes.desabilitado')}>
          <div>
            <CloseButton disabled />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.modais.secoes.varianteClara')} descricao={t('paginas.modais.textos.paraFundosEscuros')}>
          <div className="demo-modais-escuro">
            <CloseButton variant="light" />
            <CloseButton variant="light" disabled />
          </div>
        </Bloco>
      </div>

      {/* ---- os diálogos ---- */}
      <Dialog {...props('basico')} title={t('paginas.modais.textos.tituloDoDialogo')} footer={rodapePadrao}>
        <p className="demo-modais-texto">{PARAGRAFO(t)}</p>
      </Dialog>
      <Dialog {...props('estatico')} title={t('paginas.modais.textos.fundoEstatico')} dismissible={false} footer={rodapePadrao}>
        <p className="demo-modais-texto">{t('paginas.modais.textos.cliqueForaOuAperte')}</p>
      </Dialog>
      <Dialog {...props('longo')} title={t('paginas.modais.textos.conteudoLongo')} scroll="page" footer={rodapePadrao}>
        <div className="demo-modais-texto">{texto(14)}</div>
      </Dialog>
      <Dialog {...props('centro')} title={t('paginas.modais.textos.centralizado')} footer={rodapePadrao}>
        <p className="demo-modais-texto">{t('paginas.modais.textos.esteDialogoFicaNo')}</p>
      </Dialog>
      <Dialog {...props('topo')} title={t('paginas.modais.textos.noTopo')} position="top" footer={rodapePadrao}>
        <p className="demo-modais-texto">{t('paginas.modais.textos.esteDialogoFicaPerto')}</p>
      </Dialog>
      <Dialog {...props('corpo')} title={t('paginas.modais.textos.rolagemNoCorpo')} footer={rodapePadrao}>
        <div className="demo-modais-texto">{texto(14)}</div>
      </Dialog>
      <Dialog {...props('dicas')} title={t('paginas.modais.textos.dicasEBaloes')} footer={rodapePadrao}>
        <div className="demo-modais-texto">
          <p>{t('paginas.modais.textos.este')}<Popover title={t('paginas.modais.textos.tituloDoBalao')} content={t('paginas.modais.textos.oConteudoDoBalao')} position="right">
              <Button label={t('paginas.modais.textos.botao')} size="small" appearance="soft" format="rectangle" />
            </Popover>{t('paginas.modais.textos.abreUmBalaoAo')}</p>
          <p>
            <Tooltip text={t('paginas.modais.textos.dica')}>
              <a href="#/avancado/modais" onClick={(e) => e.preventDefault()}>{t('paginas.modais.textos.esteLink')}</a>
            </Tooltip>{' '}
            e{' '}
            <Tooltip text={t('paginas.modais.textos.outraDica')}>
              <a href="#/avancado/modais" onClick={(e) => e.preventDefault()}>{t('paginas.modais.textos.esteOutro')}</a>
            </Tooltip>{t('paginas.modais.textos.mostramDicasAoPassar')}</p>
        </div>
      </Dialog>
      <Dialog {...props('grade')} title={t('paginas.modais.textos.usandoAGrade')} size="large" footer={rodapePadrao}>
        <div className="demo-modais-grade">
          <div className="demo-modais-cel demo-modais-cel--6">{t('paginas.modais.textos.col6')}</div>
          <div className="demo-modais-cel demo-modais-cel--6">{t('paginas.modais.textos.col6')}</div>
          <div className="demo-modais-cel demo-modais-cel--4">{t('paginas.modais.textos.col4')}</div>
          <div className="demo-modais-cel demo-modais-cel--4">{t('paginas.modais.textos.col4')}</div>
          <div className="demo-modais-cel demo-modais-cel--4">{t('paginas.modais.textos.col4')}</div>
          <div className="demo-modais-cel demo-modais-cel--3">{t('paginas.modais.textos.col3')}</div>
          <div className="demo-modais-cel demo-modais-cel--9">{t('paginas.modais.textos.col9')}</div>
        </div>
      </Dialog>
      <Dialog
        {...props('primeiro')}
        title={t('paginas.modais.textos.primeiroDialogo')}
        footer={<Button label={t('paginas.modais.textos.abrirOSegundo')} format="rectangle" onClick={abrir('segundo')} />}
      >
        <p className="demo-modais-texto">{t('paginas.modais.textos.mostreUmSegundoDialogo')}</p>
      </Dialog>
      <Dialog
        {...props('segundo')}
        title={t('paginas.modais.textos.segundoDialogo')}
        footer={<Button label={t('paginas.modais.textos.voltarAoPrimeiro')} format="rectangle" onClick={abrir('primeiro')} />}
      >
        <p className="demo-modais-texto">{t('paginas.modais.textos.escondaEsteDialogoE')}</p>
      </Dialog>
      <Dialog {...props('xg')} title={t('paginas.modais.textos.dialogoExtragrande')} size="xlarge">
        <p className="demo-modais-texto">{PARAGRAFO(t)}</p>
      </Dialog>
      <Dialog {...props('g')} title={t('paginas.modais.textos.dialogoGrande')} size="large">
        <p className="demo-modais-texto">{PARAGRAFO(t)}</p>
      </Dialog>
      <Dialog {...props('p')} title={t('paginas.modais.textos.dialogoPequeno')} size="small">
        <p className="demo-modais-texto">{PARAGRAFO(t)}</p>
      </Dialog>
      {TELA_CHEIA(t).map(([chave, rotulo]) => (
        <Dialog
          key={chave}
          {...props(`cheia-${chave}`)}
          title={rotulo}
          size={chave === 'always' ? 'full' : 'large'}
          fullScreenBelow={chave === 'always' ? undefined : chave}
          footer={rodapePadrao}
        >
          {/* no tamanho full o corpo vem sem espaçamento (é feito para conteúdo de ponta a ponta) */}
          <div className={chave === 'always' ? 'demo-modais-texto demo-modais-texto--pad' : 'demo-modais-texto'}>{texto(3)}</div>
        </Dialog>
      ))}
      <Dialog
        {...props('mensagem')}
        title={t('paginas.modais.textos.novaMensagemParaDestinatario', { destinatario })}
        footer={
          <>
            <Button label={t('paginas.modais.textos.fechar')} severity="secondary" format="rectangle" onClick={fechar} />
            <Button
              label={t('paginas.modais.textos.enviarMensagem')}
              icon="send"
              format="rectangle"
              onClick={() => {
                fechar();
                toast.success(t('paginas.modais.textos.mensagemEnviada'), t('paginas.modais.textos.paraDestinatario', { destinatario }));
              }}
            />
          </>
        }
      >
        <div className="demo-pilha-p">
          <TextField label={t('paginas.modais.textos.destinatario')} value={destinatario} onChange={setDestinatario} />
          <TextareaField label={t('paginas.modais.textos.mensagem')} />
        </div>
      </Dialog>
      {ANIMACOES(t).map(([chave, rotulo]) => (
        <Dialog key={chave} {...props(`anim-${chave}`)} title={rotulo} animation={chave} footer={rodapePadrao}>
          <p className="demo-modais-texto">{PARAGRAFO(t)}</p>
        </Dialog>
      ))}
    </div>
  );
}
