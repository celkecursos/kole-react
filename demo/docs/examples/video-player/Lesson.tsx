import { useState } from 'react';
import { Badge, Button, VideoPlayer } from '../../../../src';

const MEDIA = `${import.meta.env.BASE_URL}media/`;

export default function Example() {
  const [watched, setWatched] = useState(false);
  return (
    <div className="demo-stack">
      {/* resumeKey: continues where the person stopped (one key per lesson) */}
      <VideoPlayer
        title="Aula 3: Instalar o Composer"
        src={`${MEDIA}video-sample.mp4`}
        poster={`${MEDIA}video-sample.jpg`}
        resumeKey="exemplo-aula-3"
        speeds={[0.75, 1, 1.25, 1.5, 1.75, 2]}
        onEnded={() => setWatched(true)}
      />
      <div className="demo-line">
        {watched ? <Badge color="success" label="Aula assistida" icon="circle-check" /> : <Badge color="neutral" label="Em andamento" />}
        <Button label="Próxima aula" icon="arrow-right" iconPosition="right" disabled={!watched} />
      </div>
    </div>
  );
}
