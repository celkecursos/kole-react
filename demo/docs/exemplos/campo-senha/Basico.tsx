import { useState } from 'react';
import { PasswordField } from '../../../../src';

export default function Example() {
  const [current, setCurrent] = useState('');
  const [next, setNew] = useState('');
  const [confirm, setConfirm] = useState('');

  return (
    <div className="demo-grade-2">
      {/* login: only the reveal button */}
      <PasswordField label="Senha atual" value={current} onChange={setCurrent} />
      {/* password change: strength meter and policy */}
      <PasswordField
        label="Nova senha"
        strength
        policy={{ min: 10, requireUppercase: true, requireDigit: true, requireSymbol: true }}
        autoComplete="new-password"
        value={next}
        onChange={setNew}
      />
      <PasswordField
        label="Confirmar nova senha"
        autoComplete="new-password"
        value={confirm}
        onChange={setConfirm}
        validate={(v) => (v === next ? '' : 'As senhas não conferem')}
      />
    </div>
  );
}
