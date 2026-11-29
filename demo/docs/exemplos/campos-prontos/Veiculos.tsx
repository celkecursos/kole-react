import { useState } from 'react';
import { ChassisField, CnhField, ImeiField, LicensePlateField, RenavamField } from '../../../../src';

export default function Example() {
  const [v, setV] = useState({ plate: '', renavam: '', chassis: '', cnh: '', imei: '' });
  const change = (field: keyof typeof v) => (value: string) => setV({ ...v, [field]: value });

  return (
    <div className="demo-grade-2">
      <LicensePlateField label="Placa" value={v.plate} onChange={change('plate')} />
      <RenavamField label="Renavam" value={v.renavam} onChange={change('renavam')} />
      <ChassisField label="Chassi" value={v.chassis} onChange={change('chassis')} />
      <CnhField label="CNH" value={v.cnh} onChange={change('cnh')} />
      <ImeiField label="IMEI" value={v.imei} onChange={change('imei')} />
    </div>
  );
}
