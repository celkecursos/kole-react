import { Popover, Button } from '../../../../src';

export default function Exemplo() {
  return (
    <div className="demo-linha">
      <Popover title="Frete grátis" content="Pedidos acima de R$ 300 em Curitiba e região metropolitana.">
        <Button label="Sobre o frete" appearance="outline" />
      </Popover>
      <Popover appearance="header" color="accent" position="bottom" title="Novidade" content="Agora dá para exportar os pedidos em planilha.">
        <Button label="Cabeçalho colorido" severity="accent" appearance="outline" />
      </Popover>
      {/* gatilho="passar": abre no hover e no foco, como uma dica rica */}
      <Popover trigger="hover" position="right" content="Abre no hover e no foco.">
        <Button label="Passe o mouse" appearance="text" />
      </Popover>
    </div>
  );
}
