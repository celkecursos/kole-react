import { useState, type ReactNode } from 'react';
import { Accordion, Button, PageHeader, AccordionItem, Collapsible, type AccordionProps } from '../../../src';
import { Block } from '../Block';
import { useT, type DemoTranslator } from '../../i18n/useT';
import { rich } from '../../i18n/rich';

const TEXT = (t: DemoTranslator['t']) => ((
  <>{rich(t('pages.accordions.texts.bodyFirstItemShows'))}</>
));

/** The 3 sample items, with the first one open. */
function Example(props: Omit<AccordionProps, 'children'> & { icons?: boolean }) {
  const { t } = useT();
  const { icons, ...rest } = props;
  return (
    <Accordion defaultOpenItems={['um']} {...rest}>
      <AccordionItem value="um" title={t('pages.accordions.texts.accordionItem1')} icon={icons ? 'package' : undefined}>
        {TEXT(t)}
      </AccordionItem>
      <AccordionItem value="dois" title={t('pages.accordions.texts.accordionItem2')} icon={icons ? 'truck' : undefined}>{t('pages.accordions.texts.contentSecondItemOpen')}</AccordionItem>
      <AccordionItem value="tres" title={t('pages.accordions.texts.accordionItem3')} icon={icons ? 'wallet' : undefined}>{t('pages.accordions.texts.contentThirdItem')}</AccordionItem>
    </Accordion>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <h2 className="demo-section-title">{title}</h2>
      {children}
    </>
  );
}

export function AccordionsPage() {
  const { t } = useT();
  const [link, setLink] = useState(false);
  const [first, setFirst] = useState(false);
  const [second, setSecond] = useState(false);
  const [side, setSide] = useState(false);

  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.accordions.title')} icon="list" breadcrumb />

      <div className="demo-columns">
        <Block title={t('pages.accordions.sections.basicAccordion')} description={t('pages.accordions.texts.openingOneItemCloses')}>
          <Example />
        </Block>
        <Block title={t('pages.accordions.sections.alwaysOpen')} description={t('pages.accordions.texts.multipleOpeningItemDoesnt')}>
          <Example multiple />
        </Block>
      </div>

      <Block title={t('pages.accordions.sections.noBorder')} description={t('pages.accordions.texts.flushContainerUseInside')}>
        <Example variant="no-border" />
      </Block>

      <Section title={t('pages.accordions.sections.solidColors')}>
        <div className="demo-columns">
          <Block title={t('pages.accordions.sections.primary')}>
            <Example variant="solid" />
          </Block>
          <Block title={t('pages.accordions.sections.accent')}>
            <Example variant="solid" color="accent" />
          </Block>
        </div>
      </Section>

      <Section title={t('pages.accordions.sections.softColors')}>
        <div className="demo-columns">
          <Block title={t('pages.accordions.sections.primary')}>
            <Example variant="soft" />
          </Block>
          <Block title={t('pages.accordions.sections.accent')}>
            <Example variant="soft" color="accent" />
          </Block>
        </div>
      </Section>

      <div className="demo-columns">
        <Block title={t('pages.accordions.sections.plusMinusIcon')} description={t('pages.accordions.texts.separateItems')}>
          <Example separated icon="more" />
        </Block>
        <Block title={t('pages.accordions.sections.oneColorPerItem')} description={t('pages.accordions.texts.itemsColorWinsOver')}>
          <Accordion separated variant="soft" defaultOpenItems={['um']}>
            <AccordionItem value="um" title={t('pages.accordions.texts.accordionItem1')} color="primary">
              {TEXT(t)}
            </AccordionItem>
            <AccordionItem value="dois" title={t('pages.accordions.texts.accordionItem2')} color="danger">{t('pages.accordions.texts.contentSecondItem')}</AccordionItem>
            <AccordionItem value="tres" title={t('pages.accordions.texts.accordionItem3')} color="accent">{t('pages.accordions.texts.contentThirdItem')}</AccordionItem>
          </Accordion>
        </Block>
      </div>

      <Section title={t('pages.accordions.sections.coloredBorders')}>
        <div className="demo-columns">
          <Block title={t('pages.accordions.sections.primary')}>
            <Example variant="outline" separated />
          </Block>
          <Block title={t('pages.accordions.sections.success')}>
            <Example variant="outline" separated color="success" />
          </Block>
        </div>
      </Section>

      <div className="demo-columns">
        <Block title={t('pages.accordions.sections.iconLeft')} description={t('pages.accordions.texts.iconTitleToo')}>
          <Example separated iconPosition="start" icons />
        </Block>
        <Block title={t('pages.accordions.sections.noIcon')}>
          <Example separated icon="none" />
        </Block>
      </div>

      <Section title={t('pages.accordions.sections.collapsible')}>
        <div className="demo-columns">
          <Block title={t('pages.accordions.sections.example')} description={t('pages.accordions.texts.anyContentCanOpen')}>
            <div className="demo-line">
              <Button label={t('pages.accordions.texts.linkCollapsible')} appearance="text" format="rectangle" onClick={() => setLink((v) => !v)} aria-expanded={link} />
              <Button label={t('pages.accordions.texts.buttonCollapsible')} format="rectangle" onClick={() => setLink((v) => !v)} aria-expanded={link} />
            </div>
            <Collapsible open={link}>
              <div className="demo-collapsible-box">{t('pages.accordions.texts.sampleContentCollapsibleAppears')}</div>
            </Collapsible>
          </Block>
          <Block title={t('pages.accordions.sections.severalTargets')} description={t('pages.accordions.texts.oneButtonCanControl')}>
            <div className="demo-line">
              <Button label={t('pages.accordions.texts.toggleFirst')} format="rectangle" onClick={() => setFirst((v) => !v)} aria-expanded={first} />
              <Button label={t('pages.accordions.texts.toggleSecond')} severity="secondary" format="rectangle" onClick={() => setSecond((v) => !v)} aria-expanded={second} />
              <Button
                label={t('pages.accordions.texts.toggleBoth')}
                severity="success"
                format="rectangle"
                onClick={() => {
                  setFirst((v) => !v);
                  setSecond((v) => !v);
                }}
              />
            </div>
            <div className="demo-columns">
              <Collapsible open={first}>
                <div className="demo-collapsible-box">{t('pages.accordions.texts.firstCollapsibleOpensFirst')}</div>
              </Collapsible>
              <Collapsible open={second}>
                <div className="demo-collapsible-box">{t('pages.accordions.texts.secondCollapsibleOpensSecond')}</div>
              </Collapsible>
            </div>
          </Block>
        </div>
      </Section>

      <Block title={t('pages.accordions.sections.horizontalCollapsible')} description={<>orientacao=&quot;horizontal&quot; anima a largura em vez da altura.</>}>
        <div>
          <Button label={t('pages.accordions.texts.toggleWidth')} format="rectangle" onClick={() => setSide((v) => !v)} aria-expanded={side} />
        </div>
        <div className="demo-collapsible-band">
          <Collapsible open={side} orientation="horizontal">
            <div className="demo-collapsible-box demo-collapsible-box--width">{t('pages.accordions.texts.contentAppearsOpeningSideways')}</div>
          </Collapsible>
        </div>
      </Block>
    </div>
  );
}
