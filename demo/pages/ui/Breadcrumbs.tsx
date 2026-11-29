import { Button, PageHeader, ChoiceGroup, Breadcrumb, type BreadcrumbItem, type BreadcrumbStyle } from '../../../src';
import { Block } from '../Block';
import { useT, type DemoTranslator } from '../../i18n/useT';

/** Ready-made styles — the same ones the "Use in the system" picker applies. */
export const BREADCRUMB_TEMPLATES: { id: string; name: string; template: BreadcrumbStyle; code: string }[] = [
  { id: 'padrao', name: 'Padrão (›)', template: {}, code: '{}' },
  { id: 'barra', name: 'Barra (/)', template: { separator: 'bar', icons: 'none' }, code: "{ separator: 'bar', icons: 'none' }" },
  { id: 'duplo', name: 'Duplo (»)', template: { separator: 'double', icons: 'none' }, code: "{ separator: 'double', icons: 'none' }" },
  { id: 'til', name: 'Til (~)', template: { separator: 'tilde', icons: 'none' }, code: "{ separator: 'tilde', icons: 'none' }" },
  { id: 'seta', name: 'Seta (→)', template: { separator: 'arrow', icons: 'none' }, code: "{ separator: 'arrow', icons: 'none' }" },
  { id: 'icones', name: 'Com ícones', template: { icons: 'all' }, code: "{ icons: 'all' }" },
  { id: 'fundo', name: 'Com fundo', template: { appearance: 'background' }, code: "{ appearance: 'background' }" },
];

// sample steps take the `t` of whoever draws them: the labels live in the dictionary
const levelsOf = (t: DemoTranslator['t']): BreadcrumbItem[][] => {
  const start: BreadcrumbItem = { label: t('pages.breadcrumb.texts.home'), route: '/', icon: 'house' };
  const orders: BreadcrumbItem = { label: t('pages.breadcrumb.texts.orders'), route: '/orders', icon: 'shopping-cart' };
  const order: BreadcrumbItem = { label: 'PED-2026-0042', icon: 'file-text' };
  return [[start], [start, orders], [start, orders, order]];
};

/** The three levels (1, 2 and 3 steps), in one style — without inheriting the system style. */
function Levels({ separator = 'chevron', icons = 'start', appearance = 'simple' }: BreadcrumbStyle) {
  const { t } = useT();
  return (
    <div className="demo-breadcrumbs">
      {levelsOf(t).map((items) => (
        <Breadcrumb key={items.length} items={items} showSingle separator={separator} icons={icons} appearance={appearance} />
      ))}
    </div>
  );
}

export function BreadcrumbsPage({
  currentTemplate,
  onTemplateChange,
  navigate,
}: {
  currentTemplate: string;
  onTemplateChange: (id: string) => void;
  navigate: (r: string) => void;
}) {
  const { t, tc } = useT();
  const chosen = BREADCRUMB_TEMPLATES.find((m) => m.id === currentTemplate) ?? BREADCRUMB_TEMPLATES[0];

  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.breadcrumb.title')} icon="list" breadcrumb />

      <Block
        title={t('pages.breadcrumb.sections.useSystem')}
        description={t('pages.breadcrumb.texts.chosenStyleAppliesBreadcrumbs')}
      >
        <div className="demo-line demo-line--center">
          <ChoiceGroup label={t('pages.breadcrumb.texts.style')} options={BREADCRUMB_TEMPLATES.map((m) => ({ value: m.id, label: tc(m.name) }))} value={chosen.id} onChange={onTemplateChange} />
          <Button label={t('pages.breadcrumb.texts.seeOrders')} icon="arrow-right" iconPosition="right" severity="secondary" onClick={() => navigate('/orders')} />
        </div>
        <code className="demo-util-result">{`<AppShell breadcrumbTemplate={${chosen.code}} … />`}</code>
      </Block>

      <div className="demo-columns">
        <Block title={t('pages.breadcrumb.sections.default')} description={t('pages.breadcrumb.texts.separatorIconOnlyHome')}>
          <Levels />
        </Block>
        <Block title={t('pages.breadcrumb.sections.slash')}>
          <Levels separator="bar" icons="none" />
        </Block>
        <Block title={t('pages.breadcrumb.sections.double')}>
          <Levels separator="double" icons="none" />
        </Block>
        <Block title={t('pages.breadcrumb.sections.tilde')}>
          <Levels separator="tilde" icons="none" />
        </Block>
        <Block title={t('pages.breadcrumb.sections.arrow')}>
          <Levels separator="arrow" icons="none" />
        </Block>
        <Block title={t('pages.breadcrumb.sections.icons')} description={t('pages.breadcrumb.texts.iconsAllEachStep')}>
          <Levels icons="all" />
        </Block>
        <Block title={t('pages.breadcrumb.sections.background')}>
          <Levels appearance="background" />
        </Block>
        <Block title={t('pages.breadcrumb.sections.custom')} description={t('pages.breadcrumb.texts.separatorAcceptsAnyContent')}>
          <Levels separator="|" icons="none" appearance="background" />
        </Block>
      </div>
    </div>
  );
}
