import { useState } from 'react';
import {
  Button,
  PageHeader,
  CheckboxField,
  SelectField,
  TextField,
  Card,
  Details,
  Dialog,
  ChoiceGroup,
  Form,
  FormSection,
  Status,
  useToast,
  type DialogSize,
} from '../../../src';
import { Bloco } from '../Bloco';
import { useT, type TradutorDemo } from '../../i18n/useT';

const TAMANHOS_DIALOGO = (t: TradutorDemo['t']): { valor: DialogSize; rotulo: string; largura: string }[] => ([
  { valor: 'small', rotulo: t('paginas.dialogos.textos.pequeno'), largura: '28rem (448px)' },
  { valor: 'medium', rotulo: t('paginas.dialogos.textos.medio'), largura: '42rem (672px)' },
  { valor: 'large', rotulo: t('paginas.dialogos.textos.grande'), largura: '60rem (960px)' },
  { valor: 'full', rotulo: t('paginas.dialogos.textos.telaCheia'), largura: '96% da tela × 90% de altura' },
]);

export function PaginaDialogos() {
  const { t: tx, tc } = useT();
  const { t } = useT();
  const toast = useToast();
  const [detalhes, setDetalhes] = useState(false);
  const [formModal, setFormModal] = useState(false);
  const [lateral, setLateral] = useState(false);
  const [dlgTamanho, setDlgTamanho] = useState<DialogSize | null>(null);
  const [dlgTom, setDlgTom] = useState<'light' | 'dark'>('light');
  const [dlgDispensavel, setDlgDispensavel] = useState(true);
  const dlgAtual = TAMANHOS_DIALOGO(t).find((t) => t.valor === dlgTamanho);

  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.dialogos.titulo')} icon="app-window" breadcrumb />

      <Bloco titulo={t('paginas.dialogos.secoes.tamanhosTomEFechamento')} descricao={t('paginas.dialogos.textos.escolhaOTomDo')}>
        <div className="demo-linha">
          <ChoiceGroup
            label={t('paginas.dialogos.textos.tomDoCabecalho')}
            options={[
              { value: 'light', label: t('paginas.dialogos.textos.claro') },
              { value: 'dark', label: t('paginas.dialogos.textos.escuro') },
            ]}
            value={dlgTom}
            onChange={setDlgTom}
          />
          <CheckboxField appearance="switch" label={t('paginas.dialogos.textos.fecharComEscOu')} value={dlgDispensavel} onChange={setDlgDispensavel} />
        </div>
        <div className="demo-linha">
          {TAMANHOS_DIALOGO(t).map((t) => (
            <Button key={t.valor} label={tc(t.rotulo)} icon="app-window" severity="secondary" onClick={() => setDlgTamanho(t.valor)} />
          ))}
        </div>
      </Bloco>

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.dialogos.secoes.detalhesDoRegistro')} descricao={t('paginas.dialogos.textos.conteudoSoDeLeitura')}>
          <div>
            <Button label={t('paginas.dialogos.textos.verPedido')} icon="shopping-cart" severity="secondary" onClick={() => setDetalhes(true)} />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.dialogos.secoes.formularioEmModal')} descricao={<>Form com arranjo=&quot;modal&quot;: seções, Cancelar e Salvar prontos.</>}>
          <div>
            <Button label={t('paginas.dialogos.textos.novoProduto')} icon="plus" severity="secondary" onClick={() => setFormModal(true)} />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.dialogos.secoes.painelLateral')} descricao={<>aparencia=&quot;lateral&quot; desliza da direita.</>}>
          <div>
            <Button label={t('paginas.dialogos.textos.notificacoes')} icon="panel-right" severity="secondary" onClick={() => setLateral(true)} />
          </div>
        </Bloco>
      </div>

      <Dialog
        open={detalhes}
        onClose={() => setDetalhes(false)}
        title={t('paginas.dialogos.textos.detalhesDoPedido')}
        icon="shopping-cart"
        footer={
          <>
            <Button label={t('paginas.dialogos.textos.fechar')} severity="secondary" onClick={() => setDetalhes(false)} />
            <Button label={t('paginas.dialogos.textos.editar')} icon="pencil" onClick={() => setDetalhes(false)} />
          </>
        }
      >
        <div className="demo-grade">
          <Details label={t('paginas.dialogos.textos.pedido')} value="PED-2026-0042" />
          <Details label={t('paginas.dialogos.textos.cliente')} value="Mercado Bom Preço" />
          <Details label={t('paginas.dialogos.textos.pagamento')} value="Pix" />
          <Details label={t('paginas.dialogos.textos.itens')} value="16" />
          <Details label={t('paginas.dialogos.textos.entrega')} value="15/11/2026" />
          <Details label={t('paginas.dialogos.textos.situacao')}>
            <Status label={t('paginas.dialogos.textos.pago')} severity="info" />
          </Details>
        </div>
      </Dialog>

      <Form
        layout="modal"
        open={formModal}
        title={t('paginas.dialogos.textos.novoProduto')}
        icon="package"
        size="medium"
        onCancel={() => setFormModal(false)}
        onSave={() => {
          setFormModal(false);
          toast.success(t('paginas.dialogos.textos.produtoSalvo'));
        }}
      >
        <FormSection legend={t('paginas.dialogos.secoes.dadosProduto')} icon="package">
          <TextField className="kl-col-2" label={t('paginas.dialogos.textos.nomeDoProduto')} required />
          <SelectField
            label={t('paginas.dialogos.textos.categoria')}
            options={[
              { value: 'ali', label: t('paginas.dialogos.textos.alimentos') },
              { value: 'beb', label: t('paginas.dialogos.textos.bebidas') },
              { value: 'lim', label: t('paginas.dialogos.textos.limpeza') },
            ]}
          />
        </FormSection>
        <FormSection legend={t('paginas.dialogos.secoes.variacoes')} icon="list" actions={<Button label={t('paginas.dialogos.textos.adicionar')} icon="plus" severity="secondary" appearance="text" />}>
          <TextField className="kl-col-full" label={t('paginas.dialogos.textos.tamanhoOuSabor')} />
        </FormSection>
      </Form>

      <Dialog
        open={lateral}
        onClose={() => setLateral(false)}
        appearance="side"
        size="small"
        title={t('paginas.dialogos.textos.notificacoes')}
        icon="bell"
        footer={<Button label={t('paginas.dialogos.textos.marcarTodasComoLidas')} severity="secondary" onClick={() => setLateral(false)} />}
      >
        <div className="demo-pilha-p">
          {[tc('Pagamento confirmado — PED-2026-0042'), tc('Novo cliente cadastrado'), tc('Estoque baixo — Café 500 g'), tc('Entrega concluída — PED-2026-0038')].map((t, i) => (
            <Card key={t}>
              <div className="demo-card-titulo" style={{ marginBottom: 0 }}>
                {t}
              </div>
              <span style={{ fontSize: 'var(--fs-caption)', color: 'var(--t4)' }}>{tx('paginas.dialogos.textos.haNMin', { n: i * 15 + 5 })}</span>
            </Card>
          ))}
        </div>
      </Dialog>

      <Dialog
        open={!!dlgAtual}
        onClose={() => setDlgTamanho(null)}
        title={t('paginas.dialogos.textos.dialogoV', { v: dlgAtual?.rotulo.toLowerCase() ?? '' })}
        icon="app-window"
        size={dlgTamanho ?? 'medium'}
        tone={dlgTom}
        dismissible={dlgDispensavel}
        footer={
          <>
            <Button label={t('paginas.dialogos.textos.cancelar')} severity="secondary" onClick={() => setDlgTamanho(null)} />
            <Button label={t('paginas.dialogos.textos.confirmar')} icon="check" onClick={() => setDlgTamanho(null)} />
          </>
        }
      >
        <div className="demo-pilha-p">
          <code>
            {`<Dialogo tamanho="${dlgTamanho}"${dlgTom === 'dark' ? ' tom="escuro"' : ''}${dlgDispensavel ? '' : ' dispensavel={false}'} />`}
          </code>
          <div className="demo-grade">
            <Details label={t('paginas.dialogos.textos.tamanho')} value={dlgAtual?.rotulo} />
            <Details label={t('paginas.dialogos.textos.larguraMaxima')} value={dlgAtual?.largura} />
            <Details label={t('paginas.dialogos.textos.tom')} value={dlgTom === 'dark' ? tc('Escuro') : tc('Claro')} />
            <Details label={t('paginas.dialogos.textos.escCliqueFora')} value={dlgDispensavel ? tc('Fecha') : tc('Não fecha')} />
          </div>
        </div>
      </Dialog>
    </div>
  );
}
