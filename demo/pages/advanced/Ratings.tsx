import { useState } from 'react';
import { Rating, PageHeader, Icon, useToast } from '../../../src';
import { Block } from '../Block';
import { useT, type DemoTranslator } from '../../i18n/useT';

const MESSAGES = (t: DemoTranslator['t']) => ([t('pages.ratings.texts.veryBad'), t('pages.ratings.texts.bad'), t('pages.ratings.texts.fair'), t('pages.ratings.texts.good'), t('pages.ratings.texts.excellent')]);

export function RatingsPage() {
  const { t } = useT();
  const toast = useToast();
  const [basic, setBasic] = useState(4);
  const [half, setHalf] = useState(2.5);
  const [message, setMessage] = useState(4);
  const [employee, setEmployee] = useState(2);
  const [passing, setPassing] = useState<number | null>(null);
  const [hoverRating, setHoverRating] = useState(3);
  const [clear, setClear] = useState(3);

  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.ratings.title')} icon="star" breadcrumb />

      <div className="demo-columns">
        <Block title={t('pages.ratings.sections.basic')}>
          <div className="demo-rating">
            <p>{t('pages.ratings.texts.showSome')}<Icon icon="heart" className="demo-rating-heart" />{t('pages.ratings.texts.rating')}</p>
            <Rating label={t('pages.ratings.texts.basicRating')} value={basic} onChange={setBasic} />
          </div>
        </Block>
        <Block title={t('pages.ratings.sections.halfStars')} description={t('pages.ratings.texts.step05Left')}>
          <div className="demo-rating">
            <p>{t('pages.ratings.texts.dontForgetRateProduct')}</p>
            <Rating label={t('pages.ratings.texts.productRating')} value={half} onChange={setHalf} step={0.5} />
            <code className="demo-util-result">valor: {half}</code>
          </div>
        </Block>

        <Block title={t('pages.ratings.sections.messagesRating')}>
          <div className="demo-rating">
            <p>{t('pages.ratings.texts.yourRatingMattersLot')}</p>
            <Rating label={t('pages.ratings.texts.ratingMessage')} value={message} onChange={setMessage} messages={MESSAGES(t)} />
          </div>
        </Block>
        <Block title={t('pages.ratings.sections.savingServer')} description={t('pages.ratings.texts.onchangeReturnsPromiseComponent')}>
          <div className="demo-rating">
            <p>{t('pages.ratings.texts.thanksRating')}</p>
            <Rating
              label={t('pages.ratings.texts.ratingSavedServer')}
              value={employee}
              busyText={t('pages.ratings.texts.sendingYourRating')}
              onChange={(v) =>
                // fake server: answers in 1.5 s
                new Promise<void>((ok) =>
                  window.setTimeout(() => {
                    setEmployee(v);
                    toast.success(t('pages.ratings.texts.ratingRecorded'), t('pages.ratings.texts.n5', { v }));
                    ok();
                  }, 1500),
                )
              }
            />
          </div>
        </Block>

        <Block title={t('pages.ratings.sections.hover')} description={t('pages.ratings.texts.onhoverReportsRatingUnder')}>
          <div className="demo-rating">
            <p>{t('pages.ratings.texts.giveYourRating')}<strong className="demo-rating-num">{passing ?? hoverRating}</strong>
            </p>
            <Rating label={t('pages.ratings.texts.ratingHoverEvent')} value={hoverRating} onChange={setHoverRating} onHover={setPassing} icon="heart" />
          </div>
        </Block>
        <Block title={t('pages.ratings.sections.clear')} description={t('pages.ratings.texts.clearableShowsButtonReset')}>
          <div className="demo-rating">
            <p>{t('pages.ratings.texts.thankYouSoMuch')}</p>
            <Rating label={t('pages.ratings.texts.ratingCanCleared')} value={clear} onChange={setClear} clearable />
          </div>
        </Block>
      </div>

      <Block title={t('pages.ratings.sections.readOnlyManyStars')} description={t('pages.ratings.texts.acceptsFractionsEG')}>
        <div className="demo-rating demo-rating--read">
          <Rating label={t('pages.ratings.texts.supplierRating')} value={7.5} max={10} readOnly />
          <Rating label={t('pages.ratings.texts.averageRating')} value={3.7} readOnly size="large" />
          <Rating label={t('pages.ratings.texts.deliveryRating')} value={4.2} readOnly size="small" />
        </div>
      </Block>
    </div>
  );
}
