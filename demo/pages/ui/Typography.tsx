import { PageHeader, Quote, type QuoteColor } from '../../../src';
import { Block } from '../Block';
import { useT, type DemoTranslator } from '../../i18n/useT';
import { rich } from '../../i18n/rich';

/** The project's type scale (tokens.css), from largest to smallest. */
const SCALE = (t: DemoTranslator['t']) => ([
  ['--fs-display-2', '34px', t('pages.typography.texts.heroLoginGreeting')],
  ['--fs-display', '24px', t('pages.typography.texts.dashboardNumbersHighlights')],
  ['--fs-title', '20px', t('pages.typography.texts.pageTitleOneOnly')],
  ['--fs-title-section', '16px', t('pages.typography.texts.formSectionDialogTitle')],
  ['--fs-body', '14px', t('pages.typography.texts.appReadingBody')],
  ['--fs-body-2', '13px', t('pages.typography.texts.denseSecondaryMenuTable')],
  ['--fs-caption', '12px', t('pages.typography.texts.fieldLabelHintError')],
  ['--fs-micro', '11px', t('pages.typography.texts.structuralUppercaseCounters')],
] as const);

const PHRASE = (t: DemoTranslator['t']) => (t('pages.typography.texts.greatestGloryLivingLies'));

const QUOTES = (t: DemoTranslator['t']): Array<[QuoteColor, string]> => ([
  ['primary', t('pages.typography.texts.primary')],
  ['secondary', t('pages.typography.texts.secondary')],
  ['warning', t('pages.typography.texts.warning')],
  ['success', t('pages.typography.texts.success')],
  ['info', 'informativa'],
  ['danger', t('pages.typography.texts.danger')],
]);

export function TypographyPage() {
  const { t: tx, tc } = useT();
  const { t } = useT();
  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.typography.title')} icon="file-type" breadcrumb />

      <div className="demo-columns">
        <Block title={t('pages.typography.sections.headingsH1H6')}>
          <div className="demo-type-titles">
            <h1>{t('pages.typography.texts.h1LibraryHeading')}</h1>
            <h2>{t('pages.typography.texts.h2LibraryHeading')}</h2>
            <h3>{t('pages.typography.texts.h3LibraryHeading')}</h3>
            <h4>{t('pages.typography.texts.h4LibraryHeading')}</h4>
            <h5>{t('pages.typography.texts.h5LibraryHeading')}</h5>
            <h6>{t('pages.typography.texts.h6LibraryHeading')}</h6>
          </div>
        </Block>
        <Block title={t('pages.typography.sections.displayHeadings')} description={t('pages.typography.texts.heroesLargeNumbers')}>
          <div className="demo-type-display">
            {[4.5, 4, 3.5, 3, 2.5, 2].map((t, i) => (
              <p key={t} style={{ fontSize: `${t}rem` }}>{tx('pages.typography.texts.display')}{i + 1}
              </p>
            ))}
          </div>
        </Block>

        <Block title={t('pages.typography.sections.textElements')}>
          <div className="demo-type-text">
            <p>{rich(t('pages.typography.texts.useMarkTagHighlight'))}</p>
            <p>
              <del>{t('pages.typography.texts.lineTreatedDeletedText')}</del>
            </p>
            <p>{rich(t('pages.typography.texts.lineTreatedTextNo'))}</p>
            <p>
              <ins>{t('pages.typography.texts.lineTreatedAdditionDocument')}</ins>
            </p>
            <p>{rich(t('pages.typography.texts.lineAppearsUnderlined'))}</p>
            <p>{rich(t('pages.typography.texts.lineTreatedFinePrint'))}</p>
            <p>{rich(t('pages.typography.texts.lineAppearsBold'))}</p>
            <p>{rich(t('pages.typography.texts.lineAppearsItalics'))}</p>
          </div>
        </Block>
        <Block title={t('pages.typography.sections.projectScale')} description={t('pages.typography.texts.sizesComeFsTokens')}>
          <div className="demo-type-scale">
            {SCALE(t).map(([token, px, uso]) => (
              <div key={token} className="demo-type-scale-line">
                <span style={{ fontSize: `var(${token})` }}>{t('pages.typography.texts.sampleText')}</span>
                <code>
                  {token} · {px}
                </code>
                <small>{uso}</small>
              </div>
            ))}
          </div>
        </Block>
      </div>

      <Block title={t('pages.typography.sections.leadParagraph')} description={t('pages.typography.texts.littleLargerLighterThan')}>
        <div className="demo-type-text">
          <p className="demo-type-lead">{t('pages.typography.texts.leadParagraphStandsOut')}</p>
          <p>{t('pages.typography.texts.thereManyVariationsPassages')}</p>
        </div>
      </Block>

      <div className="demo-columns">
        <Block title={t('pages.typography.sections.definitionList')}>
          <dl className="demo-type-dl">
            <dt>{t('pages.typography.texts.definitionList')}</dt>
            <dd>{t('pages.typography.texts.perfectDefiningTerms')}</dd>
            <dt>{t('pages.typography.texts.term')}</dt>
            <dd>
              <p>{t('pages.typography.texts.definitionTerm')}</p>
              <p>{t('pages.typography.texts.anotherDefinition')}</p>
            </dd>
            <dt>{t('pages.typography.texts.anotherTerm')}</dt>
            <dd>{t('pages.typography.texts.definitionShortNoExtra')}</dd>
            <dt className="demo-type-truncate">{t('pages.typography.texts.longTermGetsTruncated')}</dt>
            <dd>{t('pages.typography.texts.useTextOverflowEllipsis')}</dd>
          </dl>
        </Block>
        <Block title={t('pages.typography.sections.unstyledList')}>
          <ul className="demo-type-list-plain">
            <li>{t('pages.typography.texts.list')}</li>
            <li>{t('pages.typography.texts.appearsNoStylingAll')}</li>
            <li>{t('pages.typography.texts.structureStillList')}</li>
            <li>{t('pages.typography.texts.butStyleOnlyApplies')}<ul>
                <li>{t('pages.typography.texts.listsInside')}</li>
                <li>{t('pages.typography.texts.notAffected')}</li>
                <li>{t('pages.typography.texts.keepTheirBullet')}</li>
              </ul>
            </li>
            <li>{t('pages.typography.texts.canUsefulSomeCases')}</li>
          </ul>
        </Block>

        <Block title={t('pages.typography.sections.leftAlignedQuote')}>
          <Quote author="Nelson Mandela">{PHRASE(t)}</Quote>
        </Block>
        <Block title={t('pages.typography.sections.rightAlignedQuote')}>
          <Quote author="Nelson Mandela" align="end" color="accent">
            {PHRASE(t)}
          </Quote>
        </Block>
      </div>

      <h2 className="demo-section-title">{t('pages.typography.texts.quotesCard')}</h2>
      <div className="demo-columns-3">
        {QUOTES(t).map(([color, name]) => (
          <Block key={color} title={t('pages.typography.sections.quote', { name })}>
            <Quote color={color} appearance="card" align="center" author="Eleanor Roosevelt">{t('pages.typography.texts.futureBelongsThoseWho')}</Quote>
          </Block>
        ))}
      </div>

      <div className="demo-columns">
        <Block title={t('pages.typography.sections.abbreviations')}>
          <div className="demo-type-text">
            <p>
              <abbr title={t('pages.typography.texts.attribute')}>{t('pages.typography.texts.attr')}</abbr>
            </p>
            <p>
              <abbr title={t('pages.typography.texts.hypertextMarkupLanguage')} className="demo-type-abbr">{t('pages.typography.texts.html')}</abbr>
            </p>
          </div>
        </Block>
        <Block title={t('pages.typography.sections.horizontalRules')}>
          <div className="demo-type-text">
            <p>{t('pages.typography.texts.paragraphBeforeRuleShow')}</p>
            <hr className="demo-type-hr" />
            <p>{t('pages.typography.texts.anotherParagraphAfterAlready')}</p>
            <hr className="demo-type-hr demo-type-hr--thick" />
          </div>
        </Block>
      </div>

      <div className="demo-columns-4">
        <Block title={t('pages.typography.sections.monospace')}>
          <p className="demo-type-mono">{t('pages.typography.texts.textMonospaceFont')}</p>
        </Block>
        <Block title={t('pages.typography.sections.inheritedColor')}>
          <p className="demo-type-muted">{t('pages.typography.texts.mutedText')}<a href="#/ui/typography">{t('pages.typography.texts.linkInheritsColor')}</a>.
          </p>
        </Block>
        <Block title={t('pages.typography.sections.visibleText')}>
          <p className="demo-type-text-p">{t('pages.typography.texts.textVisible')}</p>
        </Block>
        <Block title={t('pages.typography.sections.invisibleText')} description={t('pages.typography.texts.takesUpSpaceBut')}>
          <p className="demo-type-text-p demo-type-invisible">{t('pages.typography.texts.textInvisible')}</p>
        </Block>
      </div>

      <div className="demo-columns">
        <Block title={t('pages.typography.sections.textCase')}>
          <div className="demo-type-text">
            <p className="demo-type-lowercase">{t('pages.typography.texts.lowercasedText')}</p>
            <p className="demo-type-uppercase">{t('pages.typography.texts.uppercasedText')}</p>
            <p className="demo-type-capitalized">{t('pages.typography.texts.capitalizedText')}</p>
          </div>
        </Block>
        <Block title={t('pages.typography.sections.textDecoration')}>
          <div className="demo-type-text">
            <p className="demo-type-underline">{t('pages.typography.texts.textHasLineUnderneath')}</p>
            <p className="demo-type-strikethrough">{t('pages.typography.texts.textHasLineThrough')}</p>
            <p>
              <a href="#/ui/typography" className="demo-type-no-line">{t('pages.typography.texts.linkHasNoUnderline')}</a>
            </p>
          </div>
        </Block>

        <Block title={t('pages.typography.sections.weightItalics')}>
          <div className="demo-type-text">
            {[
              [800, tc('Texto extranegrito.')],
              [700, tc('Texto em negrito.')],
              [600, tc('Texto seminegrito.')],
              [500, tc('Texto médio.')],
              [400, tc('Texto normal.')],
              [300, tc('Texto leve.')],
            ].map(([weight, txt]) => (
              <p key={weight} style={{ fontWeight: weight }}>
                {txt} <code>{weight}</code>
              </p>
            ))}
            <p>{rich(t('pages.typography.texts.italicText'))}</p>
          </div>
        </Block>
        <Block title={t('pages.typography.sections.lineHeight')}>
          <div className="demo-type-text">
            {[1, 1.25, 1.5, 2].map((a) => (
              <p key={a} style={{ lineHeight: a }} className="demo-type-leading">
                <code>line-height: {a}</code>{t('pages.typography.texts.longParagraphWrittenShow')}</p>
            ))}
          </div>
        </Block>

        <Block title={t('pages.typography.sections.alignment')}>
          <div className="demo-type-text">
            <p style={{ textAlign: 'start' }}>{t('pages.typography.texts.textAlignedStart')}</p>
            <p style={{ textAlign: 'center' }}>{t('pages.typography.texts.centeredText')}</p>
            <p style={{ textAlign: 'end' }}>{t('pages.typography.texts.textAlignedEnd')}</p>
            <p style={{ textAlign: 'justify' }}>{t('pages.typography.texts.justifiedTextLinesTake')}</p>
          </div>
        </Block>
        <Block title={t('pages.typography.sections.textWrappingTruncation')}>
          <div className="demo-type-text">
            <div className="demo-type-box" style={{ width: '9rem' }}>{t('pages.typography.texts.textWraps')}</div>
            <div className="demo-type-box" style={{ width: '9rem', whiteSpace: 'nowrap' }}>{t('pages.typography.texts.textDoesntWrapOverflows')}</div>
            <div className="demo-type-box demo-type-truncate" style={{ width: '12rem' }}>{t('pages.typography.texts.textTruncatedEllipsisEnd')}</div>
            <div className="demo-type-box" style={{ width: '9rem', overflowWrap: 'anywhere' }}>{t('pages.typography.texts.endlesswordsthatbreakatanypoint')}</div>
          </div>
        </Block>
      </div>
    </div>
  );
}
