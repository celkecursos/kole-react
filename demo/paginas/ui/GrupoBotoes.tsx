import { useState } from 'react';
import { ButtonToolbar, Button, PageHeader, TextField, ToggleGroup, ButtonGroup, DropdownMenu, useToast } from '../../../src';
import { Bloco } from '../Bloco';
import { useT } from '../../i18n/useT';

export function PaginaGrupoBotoes() {
  const { t: tx } = useT();
  const { t } = useT();
  const toast = useToast();
  const [aba, setAba] = useState<string | null>('ativos');
  const [colunas, setColunas] = useState<string[]>(['cliente', 'total']);
  const [periodo, setPeriodo] = useState<string | null>('mes');
  const [alinhamento, setAlinhamento] = useState<string | null>('esq');
  const [pagina, setPagina] = useState(1);
  const [tocando, setTocando] = useState(false);

  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.grupoBotoes.titulo')} icon="layout-grid" breadcrumb />

      <div className="demo-colunas-4">
        <Bloco titulo={t('paginas.grupoBotoes.secoes.basico')}>
          <div>
            <ButtonGroup label={t('paginas.grupoBotoes.textos.controlesDoPlayer')} severity="info" format="rectangle">
              <Button icon="chevrons-left" tooltip={t('paginas.grupoBotoes.textos.anterior')} aria-label={t('paginas.grupoBotoes.textos.anterior')} />
              <Button icon={tocando ? 'circle' : 'arrow-right'} tooltip={tocando ? t('paginas.grupoBotoes.textos.pausar') : t('paginas.grupoBotoes.textos.tocar')} aria-label={tocando ? t('paginas.grupoBotoes.textos.pausar') : t('paginas.grupoBotoes.textos.tocar')} onClick={() => setTocando((x) => !x)} />
              <Button icon="chevrons-right" tooltip={t('paginas.grupoBotoes.textos.proxima')} aria-label={t('paginas.grupoBotoes.textos.proxima')} />
            </ButtonGroup>
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.grupoBotoes.secoes.navegacao')} descricao={t('paginas.grupoBotoes.textos.oSelecionadoFicaPressionado')}>
          <div>
            <ToggleGroup
              label={t('paginas.grupoBotoes.textos.filtroRapido')}
              appearance="solid"
              format="rectangle"
              options={[
                { value: 'ativos', label: t('paginas.grupoBotoes.textos.ativos') },
                { value: 'pagos', label: t('paginas.grupoBotoes.textos.pagos') },
                { value: 'todos', label: t('paginas.grupoBotoes.textos.todos') },
              ]}
              value={aba}
              onChange={setAba}
            />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.grupoBotoes.secoes.estilosMisturados')}>
          <div>
            <ButtonGroup label={t('paginas.grupoBotoes.textos.decisao')} format="rectangle">
              <Button label={t('paginas.grupoBotoes.textos.recusar')} severity="danger" />
              <Button label={t('paginas.grupoBotoes.textos.adiar')} severity="warning" />
              <Button label={t('paginas.grupoBotoes.textos.aprovar')} severity="success" />
            </ButtonGroup>
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.grupoBotoes.secoes.contorno')}>
          <div>
            <ButtonGroup label={t('paginas.grupoBotoes.textos.alinhamento')} appearance="outline" format="rectangle">
              <Button label={t('paginas.grupoBotoes.textos.esquerda')} />
              <Button label={t('paginas.grupoBotoes.textos.centro')} />
              <Button label={t('paginas.grupoBotoes.textos.direita')} />
            </ButtonGroup>
          </div>
        </Bloco>
      </div>

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.grupoBotoes.secoes.selecaoMultipla')} descricao={t('paginas.grupoBotoes.textos.comoCaixasDeMarcacao')}>
          <div>
            <ToggleGroup
              multiple
              label={t('paginas.grupoBotoes.textos.colunasVisiveis')}
              format="rectangle"
              options={[
                { value: 'cliente', label: t('paginas.grupoBotoes.textos.cliente') },
                { value: 'total', label: t('paginas.grupoBotoes.textos.total') },
                { value: 'entrega', label: t('paginas.grupoBotoes.textos.entrega') },
              ]}
              value={colunas}
              onChange={setColunas}
            />
          </div>
          <code className="demo-util-res">valor: {JSON.stringify(colunas)}</code>
        </Bloco>
        <Bloco titulo={t('paginas.grupoBotoes.secoes.selecaoUnica')} descricao={t('paginas.grupoBotoes.textos.comoRadioSoUm')}>
          <div>
            <ToggleGroup
              label={t('paginas.grupoBotoes.textos.periodo')}
              format="rectangle"
              options={[
                { value: 'dia', label: t('paginas.grupoBotoes.textos.hoje') },
                { value: 'semana', label: t('paginas.grupoBotoes.textos.semana') },
                { value: 'mes', label: t('paginas.grupoBotoes.textos.mes') },
              ]}
              value={periodo}
              onChange={setPeriodo}
            />
          </div>
          <code className="demo-util-res">valor: {JSON.stringify(periodo)}</code>
        </Bloco>

        <Bloco titulo={t('paginas.grupoBotoes.secoes.tamanhos')}>
          <div className="demo-linha demo-linha--centro">
            {(['large', 'medium', 'small'] as const).map((t) => (
              <ButtonGroup key={t} label={tx('paginas.grupoBotoes.textos.grupoT', { t })} severity="success" appearance="outline" format="rectangle" size={t}>
                <Button label={tx('paginas.grupoBotoes.textos.esquerda')} />
                <Button label={tx('paginas.grupoBotoes.textos.centro')} />
                <Button label={tx('paginas.grupoBotoes.textos.direita')} />
              </ButtonGroup>
            ))}
          </div>
        </Bloco>

        <Bloco titulo={t('paginas.grupoBotoes.secoes.vertical')}>
          <div className="demo-linha" style={{ alignItems: 'flex-start', gap: '1.5rem' }}>
            <ButtonGroup orientation="vertical" label={t('paginas.grupoBotoes.textos.acoesDoPedido')}>
              <Button label={t('paginas.grupoBotoes.textos.editar')} icon="pencil" />
              <Button label={t('paginas.grupoBotoes.textos.duplicar')} icon="copy" />
              <Button label={t('paginas.grupoBotoes.textos.imprimir')} icon="printer" />
              <Button label={t('paginas.grupoBotoes.textos.enviar')} icon="send" />
            </ButtonGroup>
            <ButtonGroup orientation="vertical" label={t('paginas.grupoBotoes.textos.exportar')} severity="info">
              <Button label={t('paginas.grupoBotoes.textos.pdf')} />
              <Button label={t('paginas.grupoBotoes.textos.excel')} />
              <Button label={t('paginas.grupoBotoes.textos.csv')} />
            </ButtonGroup>
            <ToggleGroup
              orientation="vertical"
              label={t('paginas.grupoBotoes.textos.alinhamentoDoTexto')}
              severity="danger"
              options={[
                { value: 'esq', label: t('paginas.grupoBotoes.textos.esquerda') },
                { value: 'cen', label: t('paginas.grupoBotoes.textos.centro') },
                { value: 'dir', label: t('paginas.grupoBotoes.textos.direita') },
              ]}
              value={alinhamento}
              onChange={setAlinhamento}
            />
          </div>
        </Bloco>

        <Bloco titulo={t('paginas.grupoBotoes.secoes.barraDeFerramentas')} descricao={t('paginas.grupoBotoes.textos.barrabotoesAgrupaVariosGrupos')}>
          <ButtonToolbar label={t('paginas.grupoBotoes.textos.paginacaoEAcoes')}>
            <ToggleGroup
              label={t('paginas.grupoBotoes.textos.paginas')}
              appearance="soft"
              format="rectangle"
              options={[1, 2, 3, 4].map((n) => ({ value: n, label: String(n) }))}
              value={pagina}
              onChange={setPagina}
            />
            <ButtonGroup label={t('paginas.grupoBotoes.textos.maisPaginas')} severity="accent" format="rectangle">
              <Button label="5" />
              <Button label="6" />
              <Button label="7" />
            </ButtonGroup>
            <Button label="8" severity="info" format="rectangle" />
          </ButtonToolbar>
          <ButtonToolbar label={t('paginas.grupoBotoes.textos.buscaEAcoes')} distribution="between">
            <ButtonGroup label={t('paginas.grupoBotoes.textos.acoes')} severity="danger" appearance="outline" format="rectangle">
              <Button icon="pencil" tooltip={t('paginas.grupoBotoes.textos.editar')} aria-label={t('paginas.grupoBotoes.textos.editar')} />
              <Button icon="copy" tooltip={t('paginas.grupoBotoes.textos.duplicar')} aria-label={t('paginas.grupoBotoes.textos.duplicar')} />
              <Button icon="trash-2" tooltip={t('paginas.grupoBotoes.textos.excluir')} aria-label={t('paginas.grupoBotoes.textos.excluir')} onClick={() => toast.warning(t('paginas.grupoBotoes.textos.excluir'))} />
            </ButtonGroup>
            <TextField label={t('paginas.grupoBotoes.textos.buscar')} variant="inline" prefix="@" placeholder={t('paginas.grupoBotoes.textos.clienteOuPedido')} />
          </ButtonToolbar>
        </Bloco>

        <Bloco titulo={t('paginas.grupoBotoes.secoes.aninhado')} descricao={t('paginas.grupoBotoes.textos.umGrupoDentroDo')}>
          <div>
            <ButtonGroup label={t('paginas.grupoBotoes.textos.acoesComMaisOpcoes')} format="rectangle">
              <Button label={t('paginas.grupoBotoes.textos.salvar')} icon="save" />
              <Button label={t('paginas.grupoBotoes.textos.salvarEEnviar')} icon="send" />
              <DropdownMenu
                icon="chevron-down"
                noArrow
                aria-label={t('paginas.grupoBotoes.textos.maisOpcoes')}
                align="end"
                items={[
                  { id: 'rascunho', label: t('paginas.grupoBotoes.textos.salvarComoRascunho'), icon: 'file-pen' },
                  { id: 'modelo', label: t('paginas.grupoBotoes.textos.salvarComoModelo'), icon: 'copy' },
                ]}
                onSelect={(id) => toast.info(t('paginas.grupoBotoes.textos.maisOpcoes'), id)}
              />
            </ButtonGroup>
          </div>
        </Bloco>
      </div>
    </div>
  );
}
