import { useState } from 'react';
import { CepField, CnpjField, CpfField, CpfCnpjField, EmailField, PhoneField } from '../../../../src';

export default function Exemplo() {
  const [d, setD] = useState({ cpf: '529.982.247-24', cnpj: '', cpfCnpj: '', cep: '', email: '', celular: '' });
  const mudar = (campo: keyof typeof d) => (valor: string) => setD({ ...d, [campo]: valor });

  return (
    // máscara, placeholder e validação (inclusive dígito verificador) já vêm prontos
    <div className="demo-grade-2">
      <CpfField label="CPF" value={d.cpf} onChange={mudar('cpf')} />
      <CnpjField label="CNPJ" value={d.cnpj} onChange={mudar('cnpj')} />
      <CpfCnpjField label="CPF ou CNPJ" value={d.cpfCnpj} onChange={mudar('cpfCnpj')} />
      <CepField label="CEP" value={d.cep} onChange={mudar('cep')} />
      <EmailField label="E-mail" value={d.email} onChange={mudar('email')} />
      <PhoneField label="Celular" type="mobile" value={d.celular} onChange={mudar('celular')} />
    </div>
  );
}
