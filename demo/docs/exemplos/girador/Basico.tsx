import { Spinner } from '../../../../src';

export default function Example() {
  return (
    <div className="demo-linha">
      <Spinner />
      <Spinner type="pulse" color="accent" />
      <Spinner type="dots" color="success" />
      <Spinner size="small" color="secondary" />
      <Spinner size="large" />
      <Spinner label="Sincronizando" showLabel color="info" />
    </div>
  );
}
