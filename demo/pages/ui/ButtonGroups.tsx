import { useState } from 'react';
import { ButtonToolbar, Button, PageHeader, TextField, ToggleGroup, ButtonGroup, DropdownMenu, useToast } from '../../../src';
import { Block } from '../Block';
import { useT } from '../../i18n/useT';

export function ButtonsGroupPage() {
  const { t: tx } = useT();
  const { t } = useT();
  const toast = useToast();
  const [tab, setTab] = useState<string | null>('ativos');
  const [columns, setColumns] = useState<string[]>(['cliente', 'total']);
  const [period, setPeriod] = useState<string | null>('month');
  const [align, setAlign] = useState<string | null>('esq');
  const [page, setPage] = useState(1);
  const [playing, setPlaying] = useState(false);

  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.buttonGroups.title')} icon="layout-grid" breadcrumb />

      <div className="demo-columns-4">
        <Block title={t('pages.buttonGroups.sections.basic')}>
          <div>
            <ButtonGroup label={t('pages.buttonGroups.texts.playerControls')} severity="info" format="rectangle">
              <Button icon="chevrons-left" tooltip={t('pages.buttonGroups.texts.previous')} aria-label={t('pages.buttonGroups.texts.previous')} />
              <Button icon={playing ? 'circle' : 'arrow-right'} tooltip={playing ? t('pages.buttonGroups.texts.pause') : t('pages.buttonGroups.texts.play')} aria-label={playing ? t('pages.buttonGroups.texts.pause') : t('pages.buttonGroups.texts.play')} onClick={() => setPlaying((x) => !x)} />
              <Button icon="chevrons-right" tooltip={t('pages.buttonGroups.texts.next')} aria-label={t('pages.buttonGroups.texts.next')} />
            </ButtonGroup>
          </div>
        </Block>
        <Block title={t('pages.buttonGroups.sections.navigation')} description={t('pages.buttonGroups.texts.selectedOneStaysPressed')}>
          <div>
            <ToggleGroup
              label={t('pages.buttonGroups.texts.quickFilter')}
              appearance="solid"
              format="rectangle"
              options={[
                { value: 'ativos', label: t('pages.buttonGroups.texts.active') },
                { value: 'pagos', label: t('pages.buttonGroups.texts.paid') },
                { value: 'todos', label: t('pages.buttonGroups.texts.all') },
              ]}
              value={tab}
              onChange={setTab}
            />
          </div>
        </Block>
        <Block title={t('pages.buttonGroups.sections.mixedStyles')}>
          <div>
            <ButtonGroup label={t('pages.buttonGroups.texts.decision')} format="rectangle">
              <Button label={t('pages.buttonGroups.texts.decline')} severity="danger" />
              <Button label={t('pages.buttonGroups.texts.postpone')} severity="warning" />
              <Button label={t('pages.buttonGroups.texts.approve')} severity="success" />
            </ButtonGroup>
          </div>
        </Block>
        <Block title={t('pages.buttonGroups.sections.outline')}>
          <div>
            <ButtonGroup label={t('pages.buttonGroups.texts.alignment')} appearance="outline" format="rectangle">
              <Button label={t('pages.buttonGroups.texts.left')} />
              <Button label={t('pages.buttonGroups.texts.center')} />
              <Button label={t('pages.buttonGroups.texts.right')} />
            </ButtonGroup>
          </div>
        </Block>
      </div>

      <div className="demo-columns">
        <Block title={t('pages.buttonGroups.sections.multipleSelection')} description={t('pages.buttonGroups.texts.likeCheckboxesEachButton')}>
          <div>
            <ToggleGroup
              multiple
              label={t('pages.buttonGroups.texts.visibleColumns')}
              format="rectangle"
              options={[
                { value: 'cliente', label: t('pages.buttonGroups.texts.customer') },
                { value: 'total', label: t('pages.buttonGroups.texts.total') },
                { value: 'entrega', label: t('pages.buttonGroups.texts.delivery') },
              ]}
              value={columns}
              onChange={setColumns}
            />
          </div>
          <code className="demo-util-result">valor: {JSON.stringify(columns)}</code>
        </Block>
        <Block title={t('pages.buttonGroups.sections.singleSelection')} description={t('pages.buttonGroups.texts.likeRadioOnlyOne')}>
          <div>
            <ToggleGroup
              label={t('pages.buttonGroups.texts.period')}
              format="rectangle"
              options={[
                { value: 'day', label: t('pages.buttonGroups.texts.today') },
                { value: 'week', label: t('pages.buttonGroups.texts.week') },
                { value: 'month', label: t('pages.buttonGroups.texts.month') },
              ]}
              value={period}
              onChange={setPeriod}
            />
          </div>
          <code className="demo-util-result">valor: {JSON.stringify(period)}</code>
        </Block>

        <Block title={t('pages.buttonGroups.sections.sizes')}>
          <div className="demo-line demo-line--center">
            {(['large', 'medium', 'small'] as const).map((t) => (
              <ButtonGroup key={t} label={tx('pages.buttonGroups.texts.group', { t })} severity="success" appearance="outline" format="rectangle" size={t}>
                <Button label={tx('pages.buttonGroups.texts.left')} />
                <Button label={tx('pages.buttonGroups.texts.center')} />
                <Button label={tx('pages.buttonGroups.texts.right')} />
              </ButtonGroup>
            ))}
          </div>
        </Block>

        <Block title={t('pages.buttonGroups.sections.vertical')}>
          <div className="demo-line" style={{ alignItems: 'flex-start', gap: '1.5rem' }}>
            <ButtonGroup orientation="vertical" label={t('pages.buttonGroups.texts.orderActions')}>
              <Button label={t('pages.buttonGroups.texts.edit')} icon="pencil" />
              <Button label={t('pages.buttonGroups.texts.duplicate')} icon="copy" />
              <Button label={t('pages.buttonGroups.texts.print')} icon="printer" />
              <Button label={t('pages.buttonGroups.texts.send')} icon="send" />
            </ButtonGroup>
            <ButtonGroup orientation="vertical" label={t('pages.buttonGroups.texts.export')} severity="info">
              <Button label={t('pages.buttonGroups.texts.pdf')} />
              <Button label={t('pages.buttonGroups.texts.excel')} />
              <Button label={t('pages.buttonGroups.texts.csv')} />
            </ButtonGroup>
            <ToggleGroup
              orientation="vertical"
              label={t('pages.buttonGroups.texts.textAlignment')}
              severity="danger"
              options={[
                { value: 'esq', label: t('pages.buttonGroups.texts.left') },
                { value: 'cen', label: t('pages.buttonGroups.texts.center') },
                { value: 'dir', label: t('pages.buttonGroups.texts.right') },
              ]}
              value={align}
              onChange={setAlign}
            />
          </div>
        </Block>

        <Block title={t('pages.buttonGroups.sections.toolbar')} description={t('pages.buttonGroups.texts.buttontoolbarGroupsSeveralGroups')}>
          <ButtonToolbar label={t('pages.buttonGroups.texts.paginationActions')}>
            <ToggleGroup
              label={t('pages.buttonGroups.texts.pages')}
              appearance="soft"
              format="rectangle"
              options={[1, 2, 3, 4].map((n) => ({ value: n, label: String(n) }))}
              value={page}
              onChange={setPage}
            />
            <ButtonGroup label={t('pages.buttonGroups.texts.morePages')} severity="accent" format="rectangle">
              <Button label="5" />
              <Button label="6" />
              <Button label="7" />
            </ButtonGroup>
            <Button label="8" severity="info" format="rectangle" />
          </ButtonToolbar>
          <ButtonToolbar label={t('pages.buttonGroups.texts.searchActions')} distribution="between">
            <ButtonGroup label={t('pages.buttonGroups.texts.actions')} severity="danger" appearance="outline" format="rectangle">
              <Button icon="pencil" tooltip={t('pages.buttonGroups.texts.edit')} aria-label={t('pages.buttonGroups.texts.edit')} />
              <Button icon="copy" tooltip={t('pages.buttonGroups.texts.duplicate')} aria-label={t('pages.buttonGroups.texts.duplicate')} />
              <Button icon="trash-2" tooltip={t('pages.buttonGroups.texts.delete')} aria-label={t('pages.buttonGroups.texts.delete')} onClick={() => toast.warning(t('pages.buttonGroups.texts.delete'))} />
            </ButtonGroup>
            <TextField label={t('pages.buttonGroups.texts.search')} variant="inline" prefix="@" placeholder={t('pages.buttonGroups.texts.customerOrder')} />
          </ButtonToolbar>
        </Block>

        <Block title={t('pages.buttonGroups.sections.nested')} description={t('pages.buttonGroups.texts.oneGroupInsideAnother')}>
          <div>
            <ButtonGroup label={t('pages.buttonGroups.texts.actionsMoreOptions')} format="rectangle">
              <Button label={t('pages.buttonGroups.texts.save')} icon="save" />
              <Button label={t('pages.buttonGroups.texts.saveSend')} icon="send" />
              <DropdownMenu
                icon="chevron-down"
                noArrow
                aria-label={t('pages.buttonGroups.texts.moreOptions')}
                align="end"
                items={[
                  { id: 'rascunho', label: t('pages.buttonGroups.texts.saveDraft'), icon: 'file-pen' },
                  { id: 'modelo', label: t('pages.buttonGroups.texts.saveTemplate'), icon: 'copy' },
                ]}
                onSelect={(id) => toast.info(t('pages.buttonGroups.texts.moreOptions'), id)}
              />
            </ButtonGroup>
          </div>
        </Block>
      </div>
    </div>
  );
}
