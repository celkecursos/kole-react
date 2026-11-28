import { useState } from 'react';
import {
  Button,
  DateField,
  CurrencyField,
  SelectField,
  TextField,
  Card,
  Dialog,
  Icon,
  DropdownMenu,
  Progress,
  Money,
  EmptyState,
  daysBetween,
  formatCurrency,
  formatPercent,
  sumCurrency,
  relativeTime,
  useConfirm,
  useToast,
  type ProgressColor,
} from '../../../../src';
import { dia, hoje, novoId, type Meta } from './dados';
import { CabecalhoFinancas, dataBr, useMoeda } from './comum';
import { acoes, useFinancas } from './estado';
import { useT, type TradutorDemo } from '../../../i18n/useT';

const CORES = (t: TradutorDemo['t']): { value: ProgressColor; label: string }[] => ([
  { value: 'success', label: t('paginas.finMetas.textos.verde') },
  { value: 'info', label: t('paginas.finMetas.textos.azul') },
  { value: 'accent', label: t('paginas.finMetas.textos.roxo') },
  { value: 'warning', label: t('paginas.finMetas.textos.laranja') },
  { value: 'primary', label: t('paginas.finMetas.textos.corPrincipal') },
]);
const ICONES = (t: TradutorDemo['t']) => ([
  { value: 'piggy-bank', label: t('paginas.finMetas.textos.cofrinho') },
  { value: 'shield-check', label: t('paginas.finMetas.textos.protecao') },
  { value: 'plane', label: t('paginas.finMetas.textos.viagem') },
  { value: 'car', label: t('paginas.finMetas.textos.carro') },
  { value: 'house', label: t('paginas.finMetas.textos.casa') },
  { value: 'graduation-cap', label: t('paginas.finMetas.textos.estudos') },
  { value: 'camera', label: t('paginas.finMetas.textos.equipamento') },
  { value: 'target', label: t('paginas.finMetas.textos.alvo') },
]);

/** Whole months until the deadline (at least 1). */
const mesesAte = (prazo: string) => Math.max(1, Math.ceil(daysBetween(hoje(), prazo) / 30.44));

function DialogoMeta({ inicial, aoFechar }: { inicial: Meta; aoFechar: () => void }) {
  const { t, tc } = useT();
  const toast = useToast();
  const [m, setM] = useState(inicial);
  const [tentou, setTentou] = useState(false);
  const nova = !inicial.nome;
  const erros = {
    nome: !m.nome.trim() ? tc('Dê um nome à meta') : undefined,
    alvo: !(m.alvo > 0) ? tc('Informe o valor') : undefined,
    prazo: !m.prazo || m.prazo <= dia(0) ? tc('Escolha uma data futura') : undefined,
  };
  const salvar = () => {
    setTentou(true);
    if (Object.values(erros).some(Boolean)) return;
    acoes.salvarMeta({ ...m, nome: m.nome.trim() });
    toast.success(nova ? t('paginas.finMetas.textos.metaCriada') : t('paginas.finMetas.textos.metaSalva'), tc(m.nome));
    aoFechar();
  };
  return (
    <Dialog
      open
      onClose={aoFechar}
      title={nova ? t('paginas.finMetas.textos.novaMeta') : t('paginas.finMetas.textos.editarMeta')}
      icon="target"
      size="small"
      footer={
        <>
          <Button label={t('paginas.finMetas.textos.cancelar')} severity="secondary" appearance="outline" onClick={aoFechar} />
          <Button label={t('paginas.finMetas.textos.salvar')} icon="check" onClick={salvar} />
        </>
      }
    >
      <form
        className="fin-form"
        onSubmit={(e) => {
          e.preventDefault();
          salvar();
        }}
      >
        <TextField className="fin-form-inteiro" label={t('paginas.finMetas.textos.nome')} required value={m.nome} onChange={(nome) => setM({ ...m, nome })} error={tentou ? erros.nome : undefined} autoFocus />
        <CurrencyField label={t('paginas.finMetas.textos.quantoQuerJuntar')} required value={m.alvo || null} onChange={(v) => setM({ ...m, alvo: v ?? 0 })} error={tentou ? erros.alvo : undefined} />
        <CurrencyField label={t('paginas.finMetas.textos.jaGuardado')} value={m.guardado || null} onChange={(v) => setM({ ...m, guardado: v ?? 0 })} />
        <DateField label={t('paginas.finMetas.textos.ateQuando')} required value={m.prazo} onChange={(prazo) => setM({ ...m, prazo })} error={tentou ? erros.prazo : undefined} />
        <SelectField label={t('paginas.finMetas.textos.icone')} options={ICONES(t)} value={m.icone} onChange={(icone) => icone && setM({ ...m, icone })} />
        <SelectField label={t('paginas.finMetas.textos.cor')} options={CORES(t)} value={m.cor as ProgressColor} onChange={(cor) => cor && setM({ ...m, cor })} />
        <button type="submit" hidden />
      </form>
    </Dialog>
  );
}

function Guardar({ meta }: { meta: Meta }) {
  const { t, idioma } = useT();
  const toast = useToast();
  const [valor, setValor] = useState<number | null>(null);
  return (
    <DropdownMenu label={t('paginas.finMetas.textos.guardar')} icon="plus" size="small" appearance="soft" noArrow closeOn="outside" align="start">
      {(fechar) => (
        <form
          className="fin-orc-editar"
          onSubmit={(e) => {
            e.preventDefault();
            if (!valor) return;
            acoes.salvarMeta({ ...meta, guardado: sumCurrency([meta.guardado, valor]) });
            toast.success(t('paginas.finMetas.textos.valorGuardado'), t('paginas.finMetas.textos.valorEmNome', { valor: formatCurrency(valor, { language: idioma }), nome: meta.nome }));
            setValor(null);
            fechar();
          }}
        >
          <CurrencyField label={t('paginas.finMetas.textos.guardarEmNome', { nome: meta.nome })} value={valor} onChange={setValor} autoFocus />
          <Button type="submit" label={t('paginas.finMetas.textos.guardar')} size="small" disabled={!valor} />
        </form>
      )}
    </DropdownMenu>
  );
}

export function Metas() {
  const { t, idioma, tc } = useT();
  const { espaco, metas } = useFinancas();
  const moeda = useMoeda();
  const confirmar = useConfirm();
  const toast = useToast();
  const [editando, setEditando] = useState<Meta | null>(null);
  const lista = metas.filter((m) => m.espaco === espaco);
  const alvo = sumCurrency(lista.map((m) => m.alvo));
  const guardado = sumCurrency(lista.map((m) => Math.min(m.guardado, m.alvo)));
  const porMes = sumCurrency(lista.filter((m) => m.guardado < m.alvo).map((m) => (m.alvo - m.guardado) / mesesAte(m.prazo)));

  const excluir = async (m: Meta) => {
    if (!(await confirmar.remove({ title: t('paginas.finMetas.textos.excluirMeta'), message: t('paginas.finMetas.textos.nomeSaiDaLista', { nome: m.nome }), acceptLabel: tc('Excluir') }))) return;
    acoes.excluirMeta(m.id);
    toast.success(t('paginas.finMetas.textos.metaExcluida'), tc(m.nome));
  };
  const nova = () => setEditando({ id: novoId(), espaco, nome: '', icone: 'piggy-bank', cor: 'ok', alvo: 0, guardado: 0, prazo: dia(365) });

  return (
    <div className="demo-pilha">
      <CabecalhoFinancas titulo={t('paginas.finMetas.titulo')} icone="target" semPeriodo acoes={<Button label={t('paginas.finMetas.textos.novaMeta')} icon="plus" onClick={nova} />}>
        {lista.length > 0 && (
          <p className="fin-metas-resumo">
            <Money value={guardado} strong />{t('paginas.finMetas.textos.guardadosDe')}<Money value={alvo} cents={false} /> ({formatPercent(alvo ? (guardado / alvo) * 100 : 0, { decimals: 0 , language: idioma })}{t('paginas.finMetas.textos.paraCumprirOsPrazos')}<strong>{moeda(porMes, { cents: false })}{t('paginas.finMetas.textos.porMes')}</strong>.
          </p>
        )}
      </CabecalhoFinancas>

      {lista.length === 0 ? (
        <Card>
          <EmptyState title={t('paginas.finMetas.textos.nenhumaMetaAinda')} description={t('paginas.finMetas.textos.umaMetaAjudaA')} icon="target">
            <Button label={t('paginas.finMetas.textos.criarAPrimeiraMeta')} icon="plus" onClick={nova} />
          </EmptyState>
        </Card>
      ) : (
        <div className="fin-grade fin-grade--metas">
          {lista.map((m) => {
            const parte = m.alvo ? Math.min(1, m.guardado / m.alvo) : 0;
            const falta = Math.max(0, m.alvo - m.guardado);
            const meses = mesesAte(m.prazo);
            const pronta = falta === 0;
            return (
              <Card
                key={m.id}
                className="fin-meta"
                tools={
                  <DropdownMenu
                    icon="ellipsis"
                    aria-label={t('paginas.finMetas.textos.acoesDeNome', { nome: m.nome })}
                    noArrow
                    appearance="text"
                    severity="secondary"
                    size="small"
                    align="end"
                    items={[
                      { id: 'editar', label: t('paginas.finMetas.textos.editar'), icon: 'pencil' },
                      { id: 'excluir', label: t('paginas.finMetas.textos.excluir'), icon: 'trash-2', destructive: true },
                    ]}
                    onSelect={(id) => (id === 'editar' ? setEditando(m) : excluir(m))}
                  />
                }
                title={
                  <span className="fin-meta-titulo">
                    <span className={`fin-meta-ic fin-meta-ic--${m.cor}`} aria-hidden="true">
                      <Icon icon={m.icone} />
                    </span>
                    {tc(m.nome)}
                  </span>
                }
              >
                <div className="fin-meta-valores">
                  <Money value={m.guardado} size="accent" />
                  <span>{t('paginas.finMetas.textos.de')}<Money value={m.alvo} cents={false} />
                  </span>
                </div>
                <Progress value={parte * 100} color={m.cor as ProgressColor} height="md" showValue="end" label={`${tc(m.nome)}: ${formatPercent(parte * 100, { decimals: 0 , language: idioma })}`} />
                <dl className="fin-meta-dados">
                  <div>
                    <dt>{t('paginas.finMetas.textos.prazo')}</dt>
                    <dd>
                      {dataBr(m.prazo)} <small>({relativeTime(m.prazo, hoje(), idioma)})</small>
                    </dd>
                  </div>
                  <div>
                    <dt>{pronta ? tc('Situação') : tc('Guardar por mês')}</dt>
                    <dd>{pronta ? <strong className="fin-ok">{t('paginas.finMetas.textos.metaCumprida')}</strong> : <Money value={falta / meses} strong />}</dd>
                  </div>
                </dl>
                {!pronta && <Guardar meta={m} />}
              </Card>
            );
          })}
        </div>
      )}
      {editando && <DialogoMeta key={editando.id} inicial={editando} aoFechar={() => setEditando(null)} />}
    </div>
  );
}
