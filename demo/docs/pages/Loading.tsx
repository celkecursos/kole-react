import { Table } from '../../../src';
import { Icon } from '../../../src/utils/Icon';
import { Example } from '../Example';
import { GuidePage, Section } from '../DocPage';
import { useT, type DemoTranslator } from '../../i18n/useT';
import { rich } from '../../i18n/rich';

const WHICH_TO_USE = (t: DemoTranslator['t']) => ([
  { id: 1, status: t('docs.loadingGuide.texts.savingForm'), use: t('docs.loadingGuide.texts.formSaving'), why: t('docs.loadingGuide.texts.saveSpinsRefusesRepeated') },
  { id: 2, status: t('docs.loadingGuide.texts.buttonAction'), use: t('docs.loadingGuide.texts.buttonRowactionLoading'), why: t('docs.loadingGuide.texts.buttonStaysFocusableDoesnt') },
  { id: 3, status: t('docs.loadingGuide.texts.openingPageCard'), use: t('docs.loadingGuide.texts.skeleton'), why: t('docs.loadingGuide.texts.skeletonHasContentsShape') },
  { id: 4, status: t('docs.loadingGuide.texts.firstLoadList'), use: t('docs.loadingGuide.texts.tableCardlistLoading'), why: t('docs.loadingGuide.texts.skeletonsPlaceRowsReady') },
  { id: 5, status: t('docs.loadingGuide.texts.pagingSortingFiltering'), use: t('docs.loadingGuide.texts.tableCardlistRefreshing'), why: t('docs.loadingGuide.texts.keepsCurrentDataDimmed') },
  { id: 6, status: t('docs.loadingGuide.texts.areaNoKnownShape'), use: t('docs.loadingGuide.texts.loading'), why: t('docs.loadingGuide.texts.messageAnimationPlaceArea') },
  { id: 7, status: t('docs.loadingGuide.texts.nothingScreenCanUsed'), use: t('docs.loadingGuide.texts.blockingLoading'), why: t('docs.loadingGuide.texts.coversScreenHoldsFocus') },
  { id: 8, status: t('docs.loadingGuide.texts.youKnowHowMuch'), use: t('docs.loadingGuide.texts.progress'), why: t('docs.loadingGuide.texts.uploadImportPersonSees') },
  { id: 9, status: t('docs.loadingGuide.texts.dashboardCardsCharts'), use: t('docs.loadingGuide.texts.statChartsLoading'), why: t('docs.loadingGuide.texts.eachCardLoadsOwn') },
  { id: 10, status: t('docs.loadingGuide.texts.smallInlineBit'), use: t('docs.loadingGuide.texts.spinner'), why: t('docs.loadingGuide.texts.standaloneIndicatorLabelScreen') },
]);

export function LoadingDoc() {
  const { t } = useT();
  return (
    <GuidePage
      page="loadingGuide"
      icon="loader-circle"
    >
      <Section id="which-one" title={t('docs.loadingGuide.sections.whichOneUse')}>
        <Table
          label={t('docs.loadingGuide.texts.whichLoadingStateUse')}
          rows={WHICH_TO_USE(t)}
          columns={[
            { field: 'status', label: t('docs.loadingGuide.texts.situation'), featured: true },
            { field: 'use', label: t('docs.loadingGuide.texts.use') },
            { field: 'why', label: t('docs.loadingGuide.texts.why') },
          ]}
        />
        <p className="doc-p">{t('docs.loadingGuide.texts.ruleThumbPreferMost')}</p>
      </Section>

      <Section id="form" title={t('docs.loadingGuide.sections.save')}>
        <Example id="loading-guide/Form" title={t('docs.loadingGuide.sections.formSaving')}>{rich(t('docs.loadingGuide.texts.clickSaveSavingHolds'))}</Example>
        <Example id="loading-guide/Button" title={t('docs.loadingGuide.sections.buttonRowAction')}>{rich(t('docs.loadingGuide.texts.actionsOutsideFormLoading'))}</Example>
      </Section>

      <Section id="page" title={t('docs.loadingGuide.sections.whenOpeningPage')}>
        <Example id="loading-guide/Page" title={t('docs.loadingGuide.sections.contentSkeleton')}>{rich(t('docs.loadingGuide.texts.skeletonShapeDataAria'))}</Example>
        <Example id="loading-guide/Area" title={t('docs.loadingGuide.sections.areaFullScreen')}>{rich(t('docs.loadingGuide.texts.loadingAreaWhenTheres'))}</Example>
      </Section>

      <Section id="lists" title={t('docs.loadingGuide.sections.lists')}>
        <Example id="loading-guide/List" title={t('docs.loadingGuide.sections.firstLoadPagination')}>{rich(t('docs.loadingGuide.texts.loadingOnlyFirstTime'))}</Example>
      </Section>

      <Section id="progress" title={t('docs.loadingGuide.sections.progressDashboards')}>
        <Example id="loading-guide/Progress" title={t('docs.loadingGuide.sections.progress')}>{t('docs.loadingGuide.texts.whenCanMeasuredUpload')}</Example>
        <Example id="loading-guide/Panel" title={t('docs.loadingGuide.sections.indicatorsSpinner')} />
      </Section>

      <Section id="more-examples" title={t('docs.loadingGuide.sections.moreExamples')}>
        <p className="doc-p">{t('docs.loadingGuide.texts.moreExamplesDesc')}</p>
        <div className="demo-line">
          {/* plain links to the demo pages, with the button look */}
          <a className="kl-btn kl-btn--outline" href="#/ui/progress">
            <Icon icon="chart-column" />
            {t('docs.loadingGuide.texts.seeProgress')}
          </a>
          <a className="kl-btn kl-btn--outline" href="#/ui/spinners">
            <Icon icon="loader-circle" />
            {t('docs.loadingGuide.texts.seeSpinners')}
          </a>
        </div>
      </Section>

      <Section id="accessibility" title={t('docs.loadingGuide.sections.accessibility')}>
        <ul className="doc-list">
          <li>{rich(t('docs.loadingGuide.texts.loadingSpinnerHaveRole'))}</li>
          <li>{rich(t('docs.loadingGuide.texts.skeletonDecorativeMarkArea'))}</li>
          <li>{rich(t('docs.loadingGuide.texts.buttonLoadingGetsAria'))}</li>
          <li>{t('docs.loadingGuide.texts.afterLoadingReportResult')}</li>
        </ul>
      </Section>
    </GuidePage>
  );
}
