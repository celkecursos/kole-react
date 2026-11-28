import { useState } from 'react';
import { PillFilter, TaskList, dueStatus, type TaskItem } from '../../../../src';

const dia = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const INICIAL: TaskItem[] = [
  { id: '1', title: 'Revisar o layout da página inicial', status: 'in-progress', priority: 'high', dueDate: dia(0), tags: [{ label: 'Design', color: 'chart-4' }], assignees: [{ name: 'Ana Souza' }], subtasks: { done: 2, total: 4 } },
  { id: '2', title: 'Pagar a fatura da hospedagem', priority: 'high', dueDate: dia(-1), tags: [{ label: 'Financeiro', color: 'chart-5' }] },
  { id: '3', title: 'Configurar o certificado do domínio', status: 'locked', priority: 'medium', dueDate: dia(2), assignees: [{ name: 'Diego Rocha' }] },
  { id: '4', title: 'Agendar a revisão do carro', priority: 'low', dueDate: dia(9) },
  { id: '5', title: 'Enviar o relatório semanal', done: true, dueDate: dia(-2), assignees: [{ name: 'Ana Souza' }] },
];

export default function Exemplo() {
  const [tarefas, setTarefas] = useState(INICIAL);
  const [visao, setVisao] = useState<'todas' | 'pendentes' | 'atrasadas'>('todas');
  const [aberta, setAberta] = useState<string>();

  return (
    <div className="demo-pilha">
      <PillFilter
        label="Visão"
        value={visao}
        onChange={setVisao}
        options={[
          { value: 'todas', label: 'Todas' },
          { value: 'pendentes', label: 'Pendentes' },
          { value: 'atrasadas', label: 'Atrasadas' },
        ]}
      />
      <TaskList
        tasks={tarefas}
        filter={
          visao === 'todas'
            ? undefined
            : (t) => !t.done && (visao === 'pendentes' || (!!t.dueDate && dueStatus(t.dueDate).status === 'overdue'))
        }
        onComplete={(t, concluida) => setTarefas((ts) => ts.map((x) => (x.id === t.id ? { ...x, done: concluida } : x)))}
        // the list in the new order, on drop (save the order to the server here)
        onReorder={setTarefas}
        onOpen={(t) => setAberta(t.id)}
        selected={aberta}
        emptyTitle="Nada por aqui"
        emptyDescription="Nenhuma tarefa nesta visão."
      />
    </div>
  );
}
