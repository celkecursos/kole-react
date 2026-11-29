import { useState } from 'react';
import { Button, PageHeader, Card, Loading, Spinner, Skeleton, type SpinnerColor, type ButtonSeverity } from '../../../src';
import { Block } from '../Block';
import { useT } from '../../i18n/useT';
import { rich } from '../../i18n/rich';

const COLORS: SpinnerColor[] = ['primary', 'secondary', 'success', 'danger', 'warning', 'info', 'accent', 'dark'];

export function SpinnersPage() {
  const { t } = useT();
  const [saving, setSaving] = useState(false);

  const save = () => {
    setSaving(true);
    window.setTimeout(() => setSaving(false), 2000);
  };

  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.spinners.title')} icon="loader-circle" breadcrumb />

      <div className="demo-columns">
        <Block title={t('pages.spinners.sections.ring')} description={t('pages.spinners.texts.spinsNonstopTextGoes')}>
          <div>
            <Spinner />
          </div>
        </Block>
        <Block title={t('pages.spinners.sections.ringColors')}>
          <div className="demo-line demo-line--center">
            {COLORS.map((c) => (
              <Spinner key={c} color={c} />
            ))}
          </div>
        </Block>

        <Block title={t('pages.spinners.sections.pulse')} description={t('pages.spinners.texts.growsFadesSubtlerWaits')}>
          <div>
            <Spinner type="pulse" />
          </div>
        </Block>
        <Block title={t('pages.spinners.sections.pulseColors')}>
          <div className="demo-line demo-line--center">
            {COLORS.map((c) => (
              <Spinner key={c} type="pulse" color={c} />
            ))}
          </div>
        </Block>

        <Block title={t('pages.spinners.sections.dots')} description={t('pages.spinners.texts.threeDotsBlinkingSequence')}>
          <div>
            <Spinner type="dots" />
          </div>
        </Block>
        <Block title={t('pages.spinners.sections.dotsColors')}>
          <div className="demo-line demo-line--center">
            {COLORS.map((c) => (
              <Spinner key={c} type="dots" color={c} size="small" />
            ))}
          </div>
        </Block>

        <Block title={t('pages.spinners.sections.alignmentFlex')} description={t('pages.spinners.texts.textOneSideSpinner')}>
          <div className="demo-spinner-flex">
            <Spinner />
          </div>
          <div className="demo-spinner-flex demo-spinner-flex--between">{rich(t('pages.spinners.texts.loading'))}<Spinner label={t('pages.spinners.texts.loadingList')} />
          </div>
        </Block>
        <Block title={t('pages.spinners.sections.floatingAlignment')}>
          <div className="demo-spinner-flow">
            <Spinner className="demo-spinner-right" />
          </div>
          <div className="demo-spinner-flow">
            <Spinner className="demo-spinner-left" />
          </div>
        </Block>

        <Block title={t('pages.spinners.sections.centered')}>
          <div className="demo-spinner-center">
            <Spinner />
          </div>
        </Block>
        <Block title={t('pages.spinners.sections.margin')} description={t('pages.spinners.texts.spaceAroundSeparatedContent')}>
          <div>
            <Spinner className="demo-spinner-margin" />
          </div>
        </Block>

        <Block title={t('pages.spinners.sections.sizes')} description={t('pages.spinners.texts.pequenoMedioGrandeAny')}>
          <div className="demo-line demo-line--center">
            <Spinner size="small" />
            <Spinner type="pulse" size="small" />
            <Spinner size="medium" />
            <Spinner type="pulse" size="medium" />
            <Spinner size="large" />
            <Spinner type="pulse" size="large" />
            <Spinner size="3.5rem" />
          </div>
        </Block>
        <Block title={t('pages.spinners.sections.visibleLabel')}>
          <div className="demo-line demo-line--center">
            <Spinner showLabel size="small" />
            <Spinner type="pulse" color="success" showLabel label={t('pages.spinners.texts.syncing')} size="small" />
            <Spinner type="dots" color="accent" showLabel label={t('pages.spinners.texts.typing')} size="small" />
          </div>
        </Block>
      </div>

      <Block title={t('pages.spinners.sections.buttons')} description={<>Use cor=&quot;atual&quot; para o girador herdar a cor do botão.</>}>
        <div className="demo-line demo-line--center">
          <Button icon={<Spinner size="0.875rem" color="current" />} appearance="soft" format="rectangle" aria-label={t('pages.spinners.texts.loading2')} disabled />
          <Button icon={<Spinner size="0.875rem" color="current" label="" />} label={t('pages.spinners.texts.loading3')} appearance="soft" format="rectangle" disabled />
          <Button icon={<Spinner type="pulse" size="0.875rem" color="current" />} appearance="soft" format="rectangle" aria-label={t('pages.spinners.texts.loading2')} disabled />
          {(['primary', 'secondary', 'success', 'info', 'warning', 'danger'] as ButtonSeverity[]).map((s) => (
            <Button key={s} icon={<Spinner type="pulse" size="0.875rem" color="current" label="" />} label={t('pages.spinners.texts.loading3')} severity={s} appearance="soft" format="rectangle" disabled />
          ))}
          <Button icon={<Spinner size="0.875rem" color="current" label="" />} label={t('pages.spinners.texts.loading3')} severity="dark" format="rectangle" disabled />
        </div>
        <div className="demo-line demo-line--center">
          <Button label={saving ? t('pages.spinners.texts.saving') : t('pages.spinners.texts.save')} icon="save" loading={saving} format="rectangle" onClick={save} />
          <span className="demo-block-desc demo-spinner-note">{t('pages.spinners.texts.buttonItselfHasLoading')}</span>
        </div>
      </Block>

      <div className="demo-columns">
        <Block title={t('pages.spinners.sections.skeletons')} description={t('pages.spinners.texts.skeletonTakesContentsPlace')}>
          <Card>
            <div className="demo-stack-p">
              <Skeleton width="60%" />
              <Skeleton />
              <Skeleton width="80%" />
              <Skeleton width="2.5rem" height="2.5rem" format="circle" />
            </div>
          </Card>
        </Block>
        <Block title={t('pages.spinners.sections.loading')} description={t('pages.spinners.texts.spinnerMessageWholeAreas')}>
          <Card>
            <Loading message={t('pages.spinners.texts.loading2')} />
          </Card>
        </Block>
      </div>
    </div>
  );
}
