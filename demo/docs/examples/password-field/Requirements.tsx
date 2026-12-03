import { useState } from 'react';
import { PasswordField, type PasswordPolicy } from '../../../../src';

// the same rule the server checks: 8 to 50 characters, one of each and only these symbols
const policy: PasswordPolicy = {
  min: 8,
  max: 50,
  requireLowercase: true,
  requireUppercase: true,
  requireDigit: true,
  requireSymbol: true,
  symbols: '#%+:$@&',
};

export default function Example() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  return (
    <div className="demo-grid-2">
      <PasswordField label="Senha" requirements policy={policy} autoComplete="new-password" value={password} onChange={setPassword} required />
      <PasswordField
        label="Confirmar senha"
        autoComplete="new-password"
        value={confirm}
        onChange={setConfirm}
        validate={(v) => (v === password ? '' : 'As senhas não conferem')}
        required
      />
    </div>
  );
}
