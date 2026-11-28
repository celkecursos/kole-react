import { useState } from 'react';
import { ChassisField, CnhField, ImeiField, LicensePlateField, RenavamField } from '../../../../src';

export default function Exemplo() {
  const [v, setV] = useState({ placa: '', renavam: '', chassi: '', cnh: '', imei: '' });
  const mudar = (campo: keyof typeof v) => (valor: string) => setV({ ...v, [campo]: valor });

  return (
    <div className="demo-grade-2">
      <LicensePlateField label="Placa" value={v.placa} onChange={mudar('placa')} />
      <RenavamField label="Renavam" value={v.renavam} onChange={mudar('renavam')} />
      <ChassisField label="Chassi" value={v.chassi} onChange={mudar('chassi')} />
      <CnhField label="CNH" value={v.cnh} onChange={mudar('cnh')} />
      <ImeiField label="IMEI" value={v.imei} onChange={mudar('imei')} />
    </div>
  );
}
