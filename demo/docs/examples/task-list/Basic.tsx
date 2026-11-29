import { useState } from 'react';
import { PillFilter, TaskList, dueStatus, type TaskItem } from '../../../../src';

const day = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const INITIAL: TaskItem[] = [
  { id: '1', title: 'Revisar o layout da página inicial', status: 'in-progress', priority: 'high', dueDate: day(0), tags: [{ label: 'Design', color: 'chart-4' }], assignees: [{ name: 'Ana Souza' }], subtasks: { done: 2, total: 4 } },
  { id: '2', title: 'Pagar a fatura da hospedagem', priority: 'high', dueDate: day(-1), tags: [{ label: 'Financeiro', color: 'chart-5' }] },
  { id: '3', title: 'Configurar o certificado do domínio', status: 'locked', priority: 'medium', dueDate: day(2), assignees: [{ name: 'Diego Rocha' }] },
  { id: '4', title: 'Agendar a revisão do carro', priority: 'low', dueDate: day(9) },
  { id: '5', title: 'Enviar o relatório semanal', done: true, dueDate: day(-2), assignees: [{ name: 'Ana Souza' }] },
];

export default function Example() {
  const [tasks, setTasks] = useState(INITIAL);
  const [view, setView] = useState<'todas' | 'pendentes' | 'atrasadas'>('todas');
  const [open, setOpen] = useState<string>();

  return (
    <div className="demo-stack">
      <PillFilter
        label="Visão"
        value={view}
        onChange={setView}
        options={[
          { value: 'todas', label: 'Todas' },
          { value: 'pendentes', label: 'Pendentes' },
          { value: 'atrasadas', label: 'Atrasadas' },
        ]}
      />
      <TaskList
        tasks={tasks}
        filter={
          view === 'todas'
            ? undefined
            : (t) => !t.done && (view === 'pendentes' || (!!t.dueDate && dueStatus(t.dueDate).status === 'overdue'))
        }
        onComplete={(t, done) => setTasks((ts) => ts.map((x) => (x.id === t.id ? { ...x, done } : x)))}
        // the list in the new order, on drop (save the order to the server here)
        onReorder={setTasks}
        onOpen={(t) => setOpen(t.id)}
        selected={open}
        emptyTitle="Nada por aqui"
        emptyDescription="Nenhuma tarefa nesta visão."
      />
    </div>
  );
}
