import { useState } from 'react';
import { Tab, Tabs } from '../../../../src';

export default function Example() {
  const [tab, setTab] = useState('mes');

  return (
    <div className="demo-stack">
      <Tabs label="Período" variant="pills" active={tab} onChange={setTab}>
        <Tab value="dia" label="Hoje">Pedidos de hoje.</Tab>
        <Tab value="semana" label="Semana">Pedidos da semana.</Tab>
        <Tab value="mes" label="Mês">Pedidos do mês.</Tab>
      </Tabs>
      <Tabs label="Etapas do cadastro" variant="segmented" panel="box">
        <Tab value="dados" label="Dados">Primeira etapa.</Tab>
        <Tab value="endereco" label="Endereço">Segunda etapa.</Tab>
        <Tab value="revisao" label="Revisão">Terceira etapa.</Tab>
      </Tabs>
    </div>
  );
}
