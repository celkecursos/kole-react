import { useState } from 'react';
import { PermissionMatrix, type PermissionGroup, type PermissionValue } from '../../../../src';

const ROLES = [
  { id: 'super', name: 'Super admin', locked: true },
  { id: 'admin', name: 'Administrador' },
  { id: 'suporte', name: 'Suporte' },
  { id: 'aluno', name: 'Aluno' },
];

const GROUPS: PermissionGroup[] = [
  {
    id: 'usuarios',
    label: 'Usuários',
    permissions: [
      { id: 'users.view', label: 'Listar e ver', description: 'users.view' },
      { id: 'users.create', label: 'Cadastrar', description: 'users.create' },
      { id: 'users.edit', label: 'Editar', description: 'users.edit' },
      { id: 'users.delete', label: 'Excluir', description: 'users.delete' },
    ],
  },
  {
    id: 'cursos',
    label: 'Cursos',
    permissions: [
      { id: 'courses.view', label: 'Listar e ver', description: 'courses.view' },
      { id: 'courses.edit', label: 'Cadastrar e editar', description: 'courses.edit' },
    ],
  },
  { id: 'certificados', label: 'Certificados', permissions: [{ id: 'certificates.issue', label: 'Emitir', description: 'certificates.issue' }] },
];

export default function Example() {
  const [value, setValue] = useState<PermissionValue>({
    admin: ['users.view', 'users.create', 'users.edit', 'courses.view', 'courses.edit', 'certificates.issue'],
    suporte: ['users.view', 'courses.view'],
    aluno: [],
  });
  return <PermissionMatrix roles={ROLES} groups={GROUPS} value={value} onChange={setValue} />;
}
