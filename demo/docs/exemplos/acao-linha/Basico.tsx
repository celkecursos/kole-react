import { RowAction, useToast } from '../../../../src';

export default function Exemplo() {
  const toast = useToast();

  return (
    <div className="demo-linha">
      <RowAction icon="eye" label="Visualizar" severity="primary" onClick={() => toast.info('Visualizar')} />
      <RowAction icon="pencil" label="Editar" severity="accent" onClick={() => toast.info('Editar')} />
      <RowAction icon="trash-2" label="Excluir" severity="danger" onClick={() => toast.danger('Excluir')} />
      <RowAction icon="download" label="Baixando" loading />
    </div>
  );
}
