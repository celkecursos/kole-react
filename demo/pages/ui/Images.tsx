import { Avatar, PageHeader, Figure, Photo, Image, Status, type Attachment } from '../../../src';
import { Block, scene, portrait } from '../Block';
import { useT, type DemoTranslator } from '../../i18n/useT';
import { rich } from '../../i18n/rich';

const PHOTOS: Attachment[] = [
  { name: 'frente.svg', size: 18_000, type: 'image/svg+xml', url: portrait('#0b1a36', 'AP') },
  { name: 'perfil.svg', size: 17_500, type: 'image/svg+xml', url: portrait('#1f5fe0', 'AP') },
  { name: 'lateral.svg', size: 17_900, type: 'image/svg+xml', url: portrait('#f7931e', 'AP') },
];

const IMG = {
  mar: scene('#1f5fe0', '#0b1a36'),
  afternoon: scene('#f7931e', '#7a2e0e', '#fff3c4'),
  field: scene('#4fb3e8', '#15803d'),
  night: scene('#0b1a36', '#1f2a44', '#e8eef8'),
  pink: scene('#e879a6', '#5b2140'),
  desert: scene('#f2c86b', '#a85d1e', '#fff8e1'),
  forest: scene('#7cc4a0', '#14532d', '#fef3c7'),
};

const TEXT = (t: DemoTranslator['t']) => (t('pages.images.texts.sampleTextFlowingAround'));

export function ImagesPage() {
  const { t } = useT();
  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.images.title')} icon="image" breadcrumb />

      <div className="demo-columns-3">
        <Block title={t('pages.images.sections.responsiveImage')} description={t('pages.images.texts.shrinksFitContainerNever')}>
          <div>
            <Image src={IMG.mar} alt={t('pages.images.texts.blueLandscapeSunHills')} ratio="1 / 1" width="12.5rem" />
          </div>
        </Block>
        <Block title={t('pages.images.sections.roundedCorners')} description={rich(t('pages.images.texts.roundedCornersDesc'))}>
          <div>
            <Image src={IMG.afternoon} alt={t('pages.images.texts.landscapeSunset')} corners="rounded" ratio="1 / 1" width="12.5rem" />
          </div>
        </Block>
        <Block title={t('pages.images.sections.roundImage')} description={rich(t('pages.images.texts.roundImageDesc'))}>
          <div>
            <Image src={IMG.field} alt={t('pages.images.texts.countrysideLandscape')} corners="circle" ratio="1 / 1" width="12.5rem" />
          </div>
        </Block>
      </div>

      <div className="demo-columns-3">
        <Block title={t('pages.images.sections.leftAligned')}>
          <div className="demo-img-flow">
            <Image src={IMG.pink} alt={t('pages.images.texts.pinkLandscape')} corners="rounded" align="left" ratio="1 / 1" width="8rem" />
            <p>{TEXT(t)}</p>
          </div>
        </Block>
        <Block title={t('pages.images.sections.centered')}>
          <div>
            <Image src={IMG.forest} alt={t('pages.images.texts.greenLandscape')} corners="rounded" align="center" ratio="1 / 1" width="12.5rem" />
          </div>
        </Block>
        <Block title={t('pages.images.sections.rightAligned')}>
          <div className="demo-img-flow">
            <Image src={IMG.desert} alt={t('pages.images.texts.desertLandscape')} corners="rounded" align="right" ratio="1 / 1" width="8rem" />
            <p>{TEXT(t)}</p>
          </div>
        </Block>
      </div>

      <div className="demo-columns-4">
        <div className="demo-span-2">
          <Block title={t('pages.images.sections.figures')} description={t('pages.images.texts.imageCaptionCaptionCan')}>
            <div className="demo-img-flow">
              <Figure src={IMG.night} alt={t('pages.images.texts.nightLandscape')} legend={t('pages.images.texts.captionImageAbove')} ratio="4 / 3" width="12rem" />
              <Figure
                src={IMG.mar}
                alt={t('pages.images.texts.blueLandscape')}
                legend={t('pages.images.texts.captionImageAbove')}
                legendAlign="end"
                align="right"
                ratio="4 / 3"
                width="12rem"
              />
            </div>
          </Block>
        </div>
        <Block title={t('pages.images.sections.thumbnail')} description={t('pages.images.texts.thinBorderPaddingAround')}>
          <div>
            <Image src={IMG.field} alt={t('pages.images.texts.countrysideLandscape')} thumbnail ratio="1 / 1" width="10rem" />
          </div>
        </Block>
        <Block title={t('pages.images.sections.roundThumbnail')}>
          <div>
            <Image src={IMG.afternoon} alt={t('pages.images.texts.landscapeSunset')} thumbnail corners="circle" ratio="1 / 1" width="10rem" />
          </div>
        </Block>
      </div>

      <Block title={t('pages.images.sections.aspectRatioCrop')} description={t('pages.images.texts.sameImageCroppedWithout')}>
        <div className="demo-line">
          {['1 / 1', '4 / 3', '16 / 9', '3 / 4'].map((p) => (
            <Figure key={p} src={IMG.desert} alt={t('pages.images.texts.crop', { p })} legend={p} legendAlign="center" ratio={p} width="11rem" />
          ))}
        </div>
      </Block>

      <div className="demo-columns">
        <Block title={t('pages.images.sections.avatars')} description={t('pages.images.texts.nameInitialsWhenTheres')}>
          <div className="demo-line demo-line--center">
            <Avatar name="Ana Pereira" />
            <Avatar name="Bruno Lima" tone="dark" />
            <Avatar name="Carla Dias" format="square" size="2.5rem" />
            <Avatar name="Daniel Moreira" photo={portrait('#15803d', 'DM')} size="3rem" />
          </div>
        </Block>
        <Block title={t('pages.images.sections.photo')} description={t('pages.images.texts.sizesSmMdLg')}>
          <div className="demo-line">
            <Photo name="Ana Pereira" photos={PHOTOS[0].url} size="sm" />
            <Photo
              name="Ana Pereira"
              photos={PHOTOS}
              zoomable
              overlay={
                <span style={{ position: 'absolute', left: 6, top: 6 }}>
                  <Status label={t('pages.images.texts.n3Photos')} severity="info" />
                </span>
              }
            />
            <Photo name="Ana Pereira" photos={PHOTOS[2]} size="lg" zoomable />
            <Photo name="Bruno Lima" />
            <Photo name="Carla Dias" noPhoto={<span style={{ fontSize: 'var(--fs-caption)', color: 'var(--t4)' }}>{t('pages.images.texts.photoUnavailable')}</span>} />
          </div>
        </Block>
      </div>
    </div>
  );
}
