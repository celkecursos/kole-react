import { Button, useToast } from '../../../../src';

export default function Exemplo() {
  const toast = useToast();

  return (
    <div className="demo-linha">
      <Button
        label="Sólido, embaixo"
        appearance="outline"
        onClick={() => toast.show({ severity: 'success', title: 'Backup concluído', appearance: 'solid', position: 'bottom-center' })}
      />
      {/* duration: 0 = only closes with the × */}
      <Button
        label="Fixo até fechar"
        appearance="outline"
        onClick={() => toast.show({ severity: 'warning', title: 'Sessão expira em 5 minutos', duration: 0 })}
      />
      <Button
        label="Cor da marca"
        appearance="outline"
        onClick={() => toast.show({ title: 'Novo recurso disponível', color: 'accent', icon: 'star', position: 'top-center' })}
      />
    </div>
  );
}
