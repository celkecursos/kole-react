import { Tab, Tabs, Avatar, Badge, PageHeader, Details, ListItem, List } from '../../../src';
import { Block, portrait } from '../Block';
import { useT, type DemoTranslator } from '../../i18n/useT';

const TEXTS = (t: DemoTranslator['t']) => ([
  t('pages.tabs.texts.howGoodServiceHelps'),
  t('pages.tabs.texts.whyStockControlMatters'),
  t('pages.tabs.texts.tipsOrganizeTeamClear'),
  t('pages.tabs.texts.howPlanPromotionsWithout'),
]);

function Text({ n = 0, paragraphs = 1 }: { n?: number; paragraphs?: number }) {
  const { t } = useT();
  return (
    <div className="demo-tabs-text">
      {Array.from({ length: paragraphs }, (_, i) => (
        <p key={i}>{TEXTS(t)[(n + i) % TEXTS(t).length]}</p>
      ))}
    </div>
  );
}

/** The 4 sample tabs (Home, About, Services, Contact), each with a text. */
function defaultTabs(icons = false, paragraphs = 1) {
  return [
    ['inicio', 'Início', 'house'],
    ['sobre', 'Sobre', 'info'],
    ['servicos', 'Serviços', 'briefcase'],
    ['contato', 'Contato', 'phone'],
  ].map(([value, label, icon], i) => (
    <Tab key={value} value={value} label={label} icon={icons ? icon : undefined}>
      <Text n={i} paragraphs={paragraphs} />
    </Tab>
  ));
}

export function NavigationTabsPage() {
  const { t, tc } = useT();
  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.tabs.title')} icon="panel-right" breadcrumb />

      <div className="demo-columns">
        <Block title={t('pages.tabs.sections.staticTabs')} description={t('pages.tabs.texts.justBarNoPanel')}>
          <Tabs variant="classic" label={t('pages.tabs.texts.staticTabs')}>
            <Tab value="ativa" label={t('pages.tabs.texts.active')} />
            <Tab value="link1" label={t('pages.tabs.texts.link')} />
            <Tab value="link2" label={t('pages.tabs.texts.anotherLink')} />
            <Tab value="desab" label={t('pages.tabs.texts.disabled')} disabled />
          </Tabs>
        </Block>
        <Block title={t('pages.tabs.sections.staticPills')}>
          <Tabs variant="pills" label={t('pages.tabs.texts.staticPills')}>
            <Tab value="ativa" label={t('pages.tabs.texts.active')} />
            <Tab value="link1" label={t('pages.tabs.texts.link')} />
            <Tab value="link2" label={t('pages.tabs.texts.anotherLink')} />
            <Tab value="desab" label={t('pages.tabs.texts.disabled')} disabled />
          </Tabs>
        </Block>

        <Block title={t('pages.tabs.sections.pillsBadges')}>
          <Tabs variant="pills" panel="box" label={t('pages.tabs.texts.store')}>
            <Tab value="produtos" label={t('pages.tabs.texts.products')}>
              <Text n={0} />
            </Tab>
            <Tab value="carrinho" label={t('pages.tabs.texts.cart')} badge={<Badge color="danger" format="pill" label="32" />}>
              <Text n={1} />
            </Tab>
            <Tab value="pedidos" label={t('pages.tabs.texts.orders')} badge={<Badge color="success" format="pill" label="4" />}>
              <Text n={2} />
            </Tab>
            <Tab value="ofertas" label={t('pages.tabs.texts.deals')}>
              <Text n={3} />
            </Tab>
          </Tabs>
        </Block>
        <Block title={t('pages.tabs.sections.justifiedOutline')} description={t('pages.tabs.texts.allTabsSameWidth')}>
          <Tabs variant="outline" align="justified" panel="box" label={t('pages.tabs.texts.store')}>
            <Tab value="produtos" label={t('pages.tabs.texts.products')}>
              <Text n={1} />
            </Tab>
            <Tab value="carrinho" label={t('pages.tabs.texts.cart')} badge={<Badge color="info" appearance="soft" label={t('pages.tabs.texts.full')} />}>
              <Text n={2} />
            </Tab>
            <Tab value="pedidos" label={t('pages.tabs.texts.orders')}>
              <Text n={3} />
            </Tab>
            <Tab value="ofertas" label={t('pages.tabs.texts.deals')} pendingCount={7}>
              <Text n={0} />
            </Tab>
          </Tabs>
        </Block>

        <Block title={t('pages.tabs.sections.centered')}>
          <Tabs variant="soft" align="center" panel="box" label={t('pages.tabs.texts.centered')}>
            {defaultTabs()}
          </Tabs>
        </Block>
        <Block title={t('pages.tabs.sections.rightAligned')}>
          <Tabs variant="underline" align="end" panel="box" label={t('pages.tabs.texts.rightAligned')}>
            {defaultTabs()}
          </Tabs>
        </Block>

        <Block title={t('pages.tabs.sections.tabsHeader')} description={t('pages.tabs.texts.titleTabsSameLine')}>
          <Tabs variant="soft" header={t('pages.tabs.texts.report')} panel="box" label={t('pages.tabs.texts.reportSections')}>
            <Tab value="inicio" label={t('pages.tabs.texts.home')}>
              <Text n={0} paragraphs={2} />
            </Tab>
            <Tab value="sobre" label={t('pages.tabs.texts.about')}>
              <Text n={1} paragraphs={2} />
            </Tab>
            <Tab value="servicos" label={t('pages.tabs.texts.services')}>
              <Text n={2} paragraphs={2} />
            </Tab>
          </Tabs>
        </Block>
        <Block title={t('pages.tabs.sections.tabsFooter')} description={t('pages.tabs.texts.barSitsBelowPanel')}>
          <Tabs variant="outline" align="end" barPosition="base" panel="box" label={t('pages.tabs.texts.tabsFooter')}>
            <Tab value="inicio" label={t('pages.tabs.texts.home')}>
              <Text n={3} />
            </Tab>
            <Tab value="sobre" label={t('pages.tabs.texts.about')}>
              <Text n={0} />
            </Tab>
            <Tab value="servicos" label={t('pages.tabs.texts.services')}>
              <Text n={1} />
            </Tab>
          </Tabs>
        </Block>

        <Block title={t('pages.tabs.sections.classicTabs')} description={t('pages.tabs.texts.activeTabMergesPanels')}>
          <Tabs variant="classic" panel="box" label={t('pages.tabs.texts.classicTabs')}>
            {defaultTabs()}
          </Tabs>
        </Block>
        <Block title={t('pages.tabs.sections.justified')}>
          <Tabs variant="soft" align="justified" panel="box" label={t('pages.tabs.texts.justified')}>
            {defaultTabs()}
          </Tabs>
        </Block>

        <Block title={t('pages.tabs.sections.vertical')}>
          <Tabs variant="soft" orientation="vertical" panel="box" label={t('pages.tabs.texts.vertical')}>
            {defaultTabs(false, 2)}
          </Tabs>
        </Block>
        <Block title={t('pages.tabs.sections.verticalIcons')}>
          <Tabs variant="pills" orientation="vertical" panel="box" label={t('pages.tabs.texts.verticalIcons')}>
            {defaultTabs(true, 2)}
          </Tabs>
        </Block>

        <Block title={t('pages.tabs.sections.verticalBlocks')} description={t('pages.tabs.texts.iconTopArrowPointing')}>
          <Tabs variant="blocks" orientation="vertical" panel="box" label={t('pages.tabs.texts.verticalBlocks')}>
            <Tab value="inicio" label={t('pages.tabs.texts.home')} icon="house">
              <Text n={0} paragraphs={2} />
            </Tab>
            <Tab value="sobre" label={t('pages.tabs.texts.about')} icon="phone">
              <Text n={1} paragraphs={2} />
            </Tab>
            <Tab value="servicos" label={t('pages.tabs.texts.services')} icon="briefcase">
              <Text n={2} paragraphs={2} />
            </Tab>
          </Tabs>
        </Block>
        <Block title={t('pages.tabs.sections.verticalOutlineIconAbove')}>
          <Tabs variant="outline" orientation="vertical" iconOnTop panel="box" label={t('pages.tabs.texts.teamCustomers')}>
            <Tab value="func" label={t('pages.tabs.texts.employees')} icon="map-pin">
              <Text n={3} paragraphs={2} />
            </Tab>
            <Tab value="clientes" label={t('pages.tabs.texts.customers')} icon="users">
              <Text n={0} paragraphs={2} />
            </Tab>
            <Tab value="produtos" label={t('pages.tabs.texts.products')} icon="package">
              <Text n={1} paragraphs={2} />
            </Tab>
          </Tabs>
        </Block>
      </div>

      <Block title={t('pages.tabs.sections.segmented')} description={t('pages.tabs.texts.grayTrackActiveTab')}>
        <Tabs variant="segmented" panel="box" label={t('pages.tabs.texts.orderStatus')}>
          <Tab value="pedidos" label={t('pages.tabs.texts.orders')}>
            <Text n={0} />
          </Tab>
          <Tab value="aceitos" label={t('pages.tabs.texts.accepted')}>
            <Text n={1} />
          </Tab>
          <Tab value="recusados" label={t('pages.tabs.texts.declined')}>
            <Text n={2} />
          </Tab>
        </Tabs>
      </Block>

      <div className="demo-columns">
        <Block title={t('pages.tabs.sections.steps')} description={t('pages.tabs.texts.numberedCirclesSteps')}>
          <Tabs variant="steps" align="center" panel="box" label={t('pages.tabs.texts.steps')}>
            <Tab value="inicio" label={t('pages.tabs.texts.home')}>
              <Text n={0} />
            </Tab>
            <Tab value="sobre" label={t('pages.tabs.texts.about')}>
              <Text n={1} />
            </Tab>
            <Tab value="servicos" label={t('pages.tabs.texts.services')}>
              <Text n={2} />
            </Tab>
          </Tabs>
        </Block>
        <Block title={t('pages.tabs.sections.underlinedIconAbove')}>
          <Tabs variant="underline" align="justified" iconOnTop panel="box" label={t('pages.tabs.texts.deliveryStatus')}>
            <Tab value="pedido" label={t('pages.tabs.texts.order')} icon="shopping-cart">
              <Text n={0} />
            </Tab>
            <Tab value="confirmado" label={t('pages.tabs.texts.confirmed')} icon="circle-check">
              <Text n={1} />
            </Tab>
            <Tab value="enviado" label={t('pages.tabs.texts.shipped')} icon="package">
              <Text n={2} />
            </Tab>
            <Tab value="entregue" label={t('pages.tabs.texts.delivered')} icon="truck">
              <Text n={3} />
            </Tab>
          </Tabs>
        </Block>
      </div>

      <div className="demo-columns-3">
        <Block title={t('pages.tabs.sections.pillsIcons')}>
          <Tabs variant="pills" label={t('pages.tabs.texts.catalog')}>
            {(
              [
                ['produtos', tc('Produtos'), 'package'],
                ['vendas', tc('Vendas'), 'chart-line'],
                ['lucro', tc('Lucro'), 'wallet'],
                ['despesas', tc('Despesas'), 'credit-card'],
              ] as const
            ).map(([value, label, icon], i) => (
              <Tab key={value} value={value} label={label} icon={icon}>
                <List>
                  {[
                    [tc('Relógio de parede'), tc('Decoração'), 'R$ 129,00'],
                    [tc('Câmera compacta'), tc('Eletrônicos'), 'R$ 1.249,00'],
                    [tc('Tênis de corrida'), tc('Calçados'), 'R$ 399,00'],
                  ]
                    .slice(i % 2)
                    .map(([name, cat, price]) => (
                      <ListItem key={name} title={name} end={<strong>{price}</strong>}>
                        {cat}
                      </ListItem>
                    ))}
                </List>
              </Tab>
            ))}
          </Tabs>
        </Block>
        <div className="demo-span-2">
          <Block title={t('pages.tabs.sections.verticalProfile')}>
            <Tabs variant="pills" orientation="vertical" label={t('pages.tabs.texts.account')}>
              <Tab value="perfil" label={t('pages.tabs.texts.profile')} icon="user">
                <div className="demo-tabs-profile">
                  <Avatar name="Adão Silva" photo={portrait('#1f5fe0', 'A')} format="square" size="5rem" />
                  <div>
                    <h3>{t('pages.tabs.texts.adaoSilva')}</h3>
                    <Details label={t('pages.tabs.texts.role')} value={tc('Designer de interfaces')} layout="row" />
                    <Details label={t('pages.tabs.texts.phone')} value="(11) 91234-5678" layout="row" />
                    <Details label={t('pages.tabs.texts.email')} value="adao@exemplo.com" layout="row" />
                  </div>
                </div>
              </Tab>
              <Tab value="senha" label={t('pages.tabs.texts.password')} icon="lock">
                <Text n={1} />
              </Tab>
              <Tab value="equipe" label={t('pages.tabs.texts.team')} icon="users">
                <Text n={2} />
              </Tab>
              <Tab value="cobranca" label={t('pages.tabs.texts.billing')} icon="credit-card">
                <Text n={3} />
              </Tab>
              <Tab value="email" label={t('pages.tabs.texts.email')} icon="mail">
                <Text n={0} />
              </Tab>
            </Tabs>
          </Block>
        </div>
      </div>

      <div className="demo-columns">
        <Block title={t('pages.tabs.sections.card')} description={t('pages.tabs.texts.activeTabPanelSame')}>
          <Tabs variant="card" align="justified" label={t('pages.tabs.texts.card')}>
            {defaultTabs()}
          </Tabs>
        </Block>
        <Block title={t('pages.tabs.sections.justifiedSegmented')}>
          <Tabs variant="segmented" align="justified" panel="box" label={t('pages.tabs.texts.justifiedSegmented')}>
            {defaultTabs()}
          </Tabs>
        </Block>

        <Block title={t('pages.tabs.sections.tabsMenu')} description={t('pages.tabs.texts.neighboringTabsSameGroup')}>
          <Tabs variant="classic" panel="box" label={t('pages.tabs.texts.tabsMenu')}>
            <Tab value="inicio" label={t('pages.tabs.texts.home')}>
              <Text n={0} />
            </Tab>
            <Tab value="sobre" label={t('pages.tabs.texts.aboutUs')} group={tc("Empresa")}>
              <Text n={1} />
            </Tab>
            <Tab value="equipe" label={t('pages.tabs.texts.team')} group={tc("Empresa")}>
              <Text n={2} />
            </Tab>
            <Tab value="produtos" label={t('pages.tabs.texts.products')}>
              <Text n={3} />
            </Tab>
            <Tab value="servicos" label={t('pages.tabs.texts.services')} disabled />
          </Tabs>
        </Block>
        <Block title={t('pages.tabs.sections.pillsMenu')}>
          <Tabs variant="pills" panel="box" label={t('pages.tabs.texts.pillsMenu')}>
            <Tab value="produtos" label={t('pages.tabs.texts.products')}>
              <Text n={3} />
            </Tab>
            <Tab value="carrinho" label={t('pages.tabs.texts.items')} group={tc("Carrinho")}>
              <Text n={0} />
            </Tab>
            <Tab value="frete" label={t('pages.tabs.texts.shipping')} group={tc("Carrinho")}>
              <Text n={1} />
            </Tab>
            <Tab value="pedidos" label={t('pages.tabs.texts.orders')}>
              <Text n={2} />
            </Tab>
            <Tab value="ofertas" label={t('pages.tabs.texts.deals')} disabled />
          </Tabs>
        </Block>

        <Block title={t('pages.tabs.sections.fill')} description={t('pages.tabs.texts.theyTakeFullWidth')}>
          <Tabs variant="pills" align="fill" label={t('pages.tabs.texts.fill')}>
            <Tab value="ativa" label={t('pages.tabs.texts.active')} />
            <Tab value="longo" label={t('pages.tabs.texts.muchLongerLink')} />
            <Tab value="link" label={t('pages.tabs.texts.link')} />
            <Tab value="desab" label={t('pages.tabs.texts.disabled')} disabled />
          </Tabs>
        </Block>
        <Block title={t('pages.tabs.sections.justified2')} description={t('pages.tabs.texts.theyTakeFullWidth2')}>
          <Tabs variant="pills" align="justified" label={t('pages.tabs.texts.justified2')}>
            <Tab value="ativa" label={t('pages.tabs.texts.active')} />
            <Tab value="longo" label={t('pages.tabs.texts.muchLongerLink')} />
            <Tab value="link" label={t('pages.tabs.texts.link')} />
            <Tab value="desab" label={t('pages.tabs.texts.disabled')} disabled />
          </Tabs>
        </Block>
      </div>

      <Block title={t('pages.tabs.sections.responsive')} description={t('pages.tabs.texts.stackedPhonesSideSide')}>
        <Tabs variant="pills" orientation="responsive" align="fill" label={t('pages.tabs.texts.responsive')}>
          <Tab value="ativa" label={t('pages.tabs.texts.active')} />
          <Tab value="longo" label={t('pages.tabs.texts.muchLongerLink')} />
          <Tab value="link" label={t('pages.tabs.texts.link')} />
          <Tab value="desab" label={t('pages.tabs.texts.disabled')} disabled />
        </Tabs>
      </Block>
    </div>
  );
}
