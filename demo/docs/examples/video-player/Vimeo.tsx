import { useState } from 'react';
import { Badge, VideoPlayer } from '../../../../src';

// in the app: src="https://vimeo.com/123456789" (or the player's address saved in the lesson);
// here, a stand-in that speaks the same messages as Vimeo's player, so it works without internet
const PLAYER = `${import.meta.env.BASE_URL}media/vimeo-player.html`;

export default function Example() {
  const [watched, setWatched] = useState(false);
  return (
    <div className="demo-stack">
      <VideoPlayer provider="vimeo" title="Aula 4: Rotas e controllers" src={PLAYER} resumeKey="exemplo-aula-4" onEnded={() => setWatched(true)} />
      <div className="demo-line">
        {watched ? <Badge color="success" label="Aula assistida" icon="circle-check" /> : <Badge color="neutral" label="Em andamento" />}
      </div>
    </div>
  );
}
