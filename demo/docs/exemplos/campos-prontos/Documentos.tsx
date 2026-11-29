import { useState } from 'react';
import { CepField, CnpjField, CpfField, CpfCnpjField, EmailField, PhoneField } from '../../../../src';

export default function Example() {
  const [d, setD] = useState({ cpf: '529.982.247-24', cnpj: '', cpfCnpj: '', cep: '', email: '', mobile: '' });
  const change = (field: keyof typeof d) => (value: string) => setD({ ...d, [field]: value });

  return (
    // mask, placeholder and validation (including the check digit) come ready
    <div className="demo-grade-2">
      <CpfField label="CPF" value={d.cpf} onChange={change('cpf')} />
      <CnpjField label="CNPJ" value={d.cnpj} onChange={change('cnpj')} />
      <CpfCnpjField label="CPF ou CNPJ" value={d.cpfCnpj} onChange={change('cpfCnpj')} />
      <CepField label="CEP" value={d.cep} onChange={change('cep')} />
      <EmailField label="E-mail" value={d.email} onChange={change('email')} />
      <PhoneField label="Celular" type="mobile" value={d.mobile} onChange={change('mobile')} />
    </div>
  );
}
