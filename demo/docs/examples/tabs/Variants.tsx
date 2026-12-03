import { useState } from 'react';
import { Tab, Tabs } from '../../../../src';

export default function Example() {
  const [tab, setTab] = useState('month');

  return (
    <div className="demo-stack">
      <Tabs label="Período" variant="pills" active={tab} onChange={setTab}>
        <Tab value="day" label="Hoje">Pedidos de hoje.</Tab>
        <Tab value="week" label="Semana">Pedidos da semana.</Tab>
        <Tab value="month" label="Mês">Pedidos do mês.</Tab>
      </Tabs>
      <Tabs label="Etapas do cadastro" variant="segmented" panel="box">
        <Tab value="details" label="Dados">Primeira etapa.</Tab>
        <Tab value="address" label="Endereço">Segunda etapa.</Tab>
        <Tab value="review" label="Revisão">Terceira etapa.</Tab>
      </Tabs>
    </div>
  );
}
