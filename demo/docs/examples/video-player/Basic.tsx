import { VideoPlayer } from '../../../../src';

// the files are in the app (or on S3); here, the demo's sample video
const MEDIA = `${import.meta.env.BASE_URL}media/`;

export default function Example() {
  return (
    <VideoPlayer
      title="Vídeo de exemplo"
      src={`${MEDIA}video-sample.mp4`}
      poster={`${MEDIA}video-sample.jpg`}
      tracks={[
        { src: `${MEDIA}video-sample.pt-BR.vtt`, label: 'Português', srcLang: 'pt-BR', default: true },
        { src: `${MEDIA}video-sample.en.vtt`, label: 'English', srcLang: 'en' },
      ]}
    />
  );
}
