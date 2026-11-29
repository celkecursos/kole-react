import { useState } from 'react';
import { Button, PageHeader, ButtonGroup, Progress, type ProgressColor } from '../../../src';
import { Block } from '../Block';
import { useT } from '../../i18n/useT';

const VALUES = [10, 25, 50, 75, 100];
const COLORS: ProgressColor[] = ['primary', 'accent', 'success', 'info', 'warning'];
const COLORS_2: ProgressColor[] = ['secondary', 'warning', 'info', 'success', 'danger'];

export function ProgressPage() {
  const { t, tc } = useT();
  const [round, setRound] = useState(0);
  const [shipping, setShipping] = useState(40);

  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.progress.title')} icon="chart-column" breadcrumb />

      <div className="demo-columns">
        <Block title={t('pages.progress.sections.basic')}>
          <div className="demo-progress-stack">
            {VALUES.map((v) => (
              <Progress key={v} value={v} label={t('pages.progress.texts.example', { v })} />
            ))}
          </div>
        </Block>
        <Block title={t('pages.progress.sections.colors')}>
          <div className="demo-progress-stack">
            {COLORS_2.map((c, i) => (
              <Progress key={c} value={VALUES[i]} color={c} label={t('pages.progress.texts.example2', { c })} />
            ))}
          </div>
        </Block>

        <Block title={t('pages.progress.sections.striped')}>
          <div className="demo-progress-stack">
            {COLORS.map((c, i) => (
              <Progress key={c} value={VALUES[i]} color={c} appearance="striped" height="lg" label={t('pages.progress.texts.striped', { c })} />
            ))}
          </div>
        </Block>
        <Block title={t('pages.progress.sections.heights')} description={t('pages.progress.texts.xsSmMdDefault')}>
          <div className="demo-progress-stack">
            {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((a, i) => (
              <Progress key={a} value={VALUES[i]} height={a} label={t('pages.progress.texts.height', { a })} />
            ))}
          </div>
        </Block>

        <Block title={t('pages.progress.sections.animatedStripes')}>
          <div className="demo-progress-stack">
            {COLORS.map((c, i) => (
              <Progress key={c} value={VALUES[i]} color={c} appearance="striped" animated height="lg" label={t('pages.progress.texts.animated', { c })} />
            ))}
          </div>
        </Block>
        <Block title={t('pages.progress.sections.gradient')}>
          <div className="demo-progress-stack">
            {COLORS.map((c, i) => (
              <Progress key={c} value={VALUES[i]} color={c} appearance="gradient" height="lg" label={t('pages.progress.texts.gradient', { c })} />
            ))}
          </div>
        </Block>

        <Block title={t('pages.progress.sections.valueInsideBar')}>
          <div className="demo-progress-stack">
            {COLORS.map((c, i) => (
              <Progress key={c} value={VALUES[i] === 100 ? 90 : VALUES[i] + 10} color={c} height="xl" showValue="inside" label={t('pages.progress.texts.label', { c })} />
            ))}
          </div>
        </Block>
        <Block title={t('pages.progress.sections.severalBars')} description={t('pages.progress.texts.segmentsStackedSameTrack')}>
          <div className="demo-progress-stack">
            {(['xs', 'sm', 'lg', 'xl'] as const).map((a, i) => (
              <Progress
                key={a}
                height={a}
                label={t('pages.progress.texts.distribution')}
                showValue={a === 'xl' ? 'inside' : 'none'}
                segments={[
                  { value: 10 + i * 5, color: 'primary', label: t('pages.progress.texts.orders') },
                  { value: 15 + i * 3, color: 'success', label: t('pages.progress.texts.paid') },
                  { value: 10 + i * 4, color: i % 2 ? 'warning' : 'danger', label: t('pages.progress.texts.pending') },
                ]}
              />
            ))}
          </div>
        </Block>

        <Block
          title={t('pages.progress.sections.animatedEntrance')}
          description={
            <>
              {tc('A barra cresce do zero ao aparecer.')}{' '}
              <button type="button" className="demo-progress-repeat" onClick={() => setRound((r) => r + 1)}>
                {tc('Repetir')}
              </button>
            </>
          }
        >
          <div className="demo-progress-stack" key={round}>
            {COLORS.map((c, i) => (
              <Progress key={c} value={VALUES[i]} color={c} appearance="gradient" animateIn label={t('pages.progress.texts.entrance', { c })} />
            ))}
          </div>
        </Block>
        <Block title={t('pages.progress.sections.labelMarkerBubble')}>
          <div className="demo-progress-stack demo-progress-stack--gap">
            {(
              [
                [tc('Celulares'), 50, 'primary'],
                [tc('Relógios'), 60, 'accent'],
                [tc('Camisetas'), 70, 'success'],
              ] as const
            ).map(([tag, v, c]) => (
              <Progress key={tag} tag={tag} value={v} color={c} height="sm" marker showValue="popover" />
            ))}
          </div>
        </Block>

        <Block title={t('pages.progress.sections.milestones')} description={t('pages.progress.texts.pointsAlongTrackOnes')}>
          <div className="demo-progress-stack demo-progress-stack--gap-p">
            {COLORS.map((c, i) => (
              <Progress key={c} value={[50, 60, 70, 80, 90][i]} color={c} height="xs" milestones={[25, 50, 75]} label={t('pages.progress.texts.steps', { c })} />
            ))}
          </div>
        </Block>
        <Block title={t('pages.progress.sections.pillTip')}>
          <div className="demo-progress-stack demo-progress-stack--gap">
            {(['primary', 'accent', 'success'] as const).map((c, i) => (
              <Progress key={c} value={[50, 60, 70][i]} color={c} height="xs" showValue="pill" label={t('pages.progress.texts.pill', { c })} />
            ))}
          </div>
        </Block>

        <Block title={t('pages.progress.sections.coloredTrackValueEnd')}>
          <div className="demo-progress-stack">
            {[...COLORS, 'danger' as const].map((c, i) => (
              <Progress key={c} value={[10, 20, 40, 60, 80, 100][i]} color={c} appearance="gradient" height="lg" coloredTrack showValue="end" label={t('pages.progress.texts.track', { c })} />
            ))}
          </div>
        </Block>
        <Block title={t('pages.progress.sections.projectDependencies')}>
          <div className="demo-progress-stack">
            <Progress
              height="xl"
              showValue="inside"
              label={t('pages.progress.texts.projectDependencies')}
              segments={[
                { value: 25, color: 'primary', label: t('pages.progress.texts.html') },
                { value: 35, color: 'accent', label: t('pages.progress.texts.css') },
                { value: 40, color: 'danger', label: t('pages.progress.texts.javascript') },
              ]}
            />
            <div className="demo-progress-legend">
              {(
                [
                  ['HTML', 25, 'primary'],
                  ['CSS', 35, 'accent'],
                  ['JavaScript', 40, 'danger'],
                ] as const
              ).map(([name, v, c]) => (
                <div key={name} className="demo-progress-legend-item">
                  <span>{name}</span>
                  <Progress value={v} color={c} height="xs" showValue="end" label={name} />
                </div>
              ))}
            </div>
          </div>
        </Block>
      </div>

      <Block title={t('pages.progress.sections.dynamicValue')} description={t('pages.progress.texts.barAnimatesWhenValue')}>
        <div className="demo-progress-stack">
          <Progress value={shipping} color={shipping >= 100 ? 'success' : 'primary'} height="lg" appearance="striped" animated={shipping < 100} showValue="end" label={t('pages.progress.texts.fileUpload')} />
          <div>
            <ButtonGroup label={t('pages.progress.texts.uploadControl')} appearance="outline" format="rectangle" size="small">
              <Button icon="minus" aria-label={t('pages.progress.texts.decrease10')} tooltip="−10%" onClick={() => setShipping((v) => Math.max(0, v - 10))} />
              <Button label={t('pages.progress.texts.reset')} onClick={() => setShipping(0)} />
              <Button icon="plus" aria-label={t('pages.progress.texts.increase10')} tooltip="+10%" onClick={() => setShipping((v) => Math.min(100, v + 10))} />
            </ButtonGroup>
          </div>
        </div>
      </Block>
    </div>
  );
}
