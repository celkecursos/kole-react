import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="videoPlayer"
      icon="play"
      component="VideoPlayer"
      importValue={['formatVideoTime', 'vimeoPlayerUrl', 'type VideoSource', 'type VideoTrack']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.videoPlayer.texts.nativeVideoNoLibrary'))}</li>
          <li>{rich(t('docs.videoPlayer.texts.resumeKeyRemembers'))}</li>
          <li>{rich(t('docs.videoPlayer.texts.keyboardShortcuts'))}</li>
          <li>{rich(t('docs.videoPlayer.texts.onEndedMarksWatched'))}</li>
          <li>{rich(t('docs.videoPlayer.texts.vimeoMode'))}</li>
          <li>{rich(t('docs.videoPlayer.texts.vimeoCsp'))}</li>
        </ul>
      }
    >
      <Example id="video-player/Basic" title={t('docs.videoPlayer.sections.captions')} />
      <Example id="video-player/Lesson" title={t('docs.videoPlayer.sections.lesson')} />
      <Example id="video-player/Vimeo" title={t('docs.videoPlayer.sections.vimeo')} />
    </ComponentPage>
  );
}
