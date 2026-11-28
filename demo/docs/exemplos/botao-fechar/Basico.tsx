import { CloseButton } from '../../../../src';

export default function Exemplo() {
  return (
    <div className="demo-linha">
      <CloseButton onClick={() => undefined} />
      <CloseButton size="small" label="Fechar aviso" />
      <CloseButton disabled />
      {/* light: on a dark background (header in the brand color, image) */}
      <span style={{ background: 'var(--navy)', padding: 8, borderRadius: 8, display: 'inline-flex' }}>
        <CloseButton variant="light" />
      </span>
    </div>
  );
}
