import { LicensePlate } from '../../../../src';

export default function Example() {
  return (
    <div className="demo-linha">
      <LicensePlate number="BRA2E19" />
      <LicensePlate number="RIO4A21" uf="RJ" />
      <LicensePlate number="ABC1D23" uf="SP" />
    </div>
  );
}
