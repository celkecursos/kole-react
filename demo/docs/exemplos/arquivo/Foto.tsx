import { Photo } from '../../../../src';

const retrato = (cor: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400"><rect width="300" height="400" fill="${cor}"/><circle cx="150" cy="150" r="70" fill="#fff" fill-opacity=".85"/><rect x="60" y="250" width="180" height="150" rx="90" fill="#fff" fill-opacity=".85"/></svg>`)}`;

export default function Exemplo() {
  return (
    <div className="demo-linha">
      <Photo name="Ana Paula Souza" photos={retrato('#1f5fe0')} zoomable />
      {/* várias fotos: setas para folhear */}
      <Photo name="Carlos Lima" photos={[retrato('#15803d'), retrato('#b45309')]} zoomable />
      {/* sem foto: as iniciais do nome */}
      <Photo name="Beatriz Rocha" size="sm" />
    </div>
  );
}
