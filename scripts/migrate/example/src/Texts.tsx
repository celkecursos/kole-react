// Text dictionary keys: by path (the same 0.x key changes differently per section) and placeholders.
import type { ReactNode } from 'react';
import { ProvedorPreferencias, useTextos } from '@celke/kole-react';

export function Textos({ children }: { children: ReactNode }) {
  return (
    <ProvedorPreferencias
      textos={{ 'pt-BR': { tabela: { rotulo: 'Dados de {nome}' }, avaliacao: { de: '{valor} de {max}' }, periodo: { de: 'Desde' } } }}
    >
      {children}
    </ProvedorPreferencias>
  );
}

export function NovaConversa() {
  const t = useTextos();
  const { fechar } = t.comum;
  return <button aria-label={fechar}>{t.conversa.nova}</button>;
}

export function Item({ aberto }: { aberto: boolean }) {
  return <li className={['lp-cartao', aberto ? 'is-aberto' : ''].join(' ')}><span className={aberto ? 'is-aberto' : ''}>x</span></li>;
}
