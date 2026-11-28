import { useState } from 'react';
import { PasswordField } from '../../../../src';

export default function Exemplo() {
  const [atual, setAtual] = useState('');
  const [nova, setNova] = useState('');
  const [confirmar, setConfirmar] = useState('');

  return (
    <div className="demo-grade-2">
      {/* login: only the reveal button */}
      <PasswordField label="Senha atual" value={atual} onChange={setAtual} />
      {/* password change: strength meter and policy */}
      <PasswordField
        label="Nova senha"
        strength
        policy={{ min: 10, requireUppercase: true, requireDigit: true, requireSymbol: true }}
        autoComplete="new-password"
        value={nova}
        onChange={setNova}
      />
      <PasswordField
        label="Confirmar nova senha"
        autoComplete="new-password"
        value={confirmar}
        onChange={setConfirmar}
        validate={(v) => (v === nova ? '' : 'As senhas não conferem')}
      />
    </div>
  );
}
