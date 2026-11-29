import { KanbanCard, DropdownMenu, Progress, useToast } from '../../../../src';

// dates from today on, in YYYY-MM-DD format
const day = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const cover = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="280"><rect width="640" height="280" fill="#4fb3e8"/><circle cx="470" cy="100" r="44" fill="#ffd27a"/><path d="M0 220 C160 150 300 190 640 170 L640 280 L0 280Z" fill="#15803d"/></svg>')}`;

export default function Example() {
  const toast = useToast();
  return (
    <div className="demo-grade-2">
      <KanbanCard
        title="Layout da página inicial"
        description="Faixa principal, destaques de produto e depoimentos."
        cover={cover}
        tags={[
          { label: 'Design', color: 'chart-4' },
          { label: 'Urgente', color: 'warning' },
        ]}
        priority="critical"
        dueDate={day(-1)}
        subtasks={{ done: 2, total: 4 }}
        attachments={3}
        comments={2}
        assignees={[{ name: 'Ana Souza' }, { name: 'Bruno Lima' }, { name: 'Carla Mendes' }, { name: 'Diego Rocha' }]}
        onOpen={() => toast.info('Abrir o detalhe do cartão')}
        actions={
          <DropdownMenu
            icon="ellipsis"
            aria-label="Ações do cartão"
            noArrow
            appearance="text"
            severity="secondary"
            size="small"
            align="end"
            items={[
              { id: 'editar', label: 'Editar', icon: 'pencil' },
              { id: 'excluir', label: 'Excluir', icon: 'trash-2', destructive: true },
            ]}
            onSelect={(id) => toast.info(`Ação: ${id}`)}
          />
        }
      />
      <KanbanCard
        title="Carrinho e checkout"
        tags={[{ label: 'Front-end', color: 'primary' }]}
        priority="high"
        dueDate={day(0)}
        subtasks={{ done: 3, total: 3 }}
        assignees={[{ name: 'Bruno Lima' }]}
        color="info"
      />
      <KanbanCard title="Identidade visual" dueDate={day(-6)} done assignees={[{ name: 'Elisa Prado' }]} />
      {/* CRM version: the `extra` slot takes whatever your business needs */}
      <KanbanCard
        title="Integração com o ERP"
        priority="high"
        dueDate={day(3)}
        assignees={[{ name: 'Fábio Nunes' }]}
        extra={
          <div className="demo-negocio">
            <span>Distribuidora Litoral</span>
            <strong>R$ 46.000</strong>
            <Progress value={75} height="xs" color="success" label="Chance de fechar" />
            <small>75% de chance</small>
          </div>
        }
      />
    </div>
  );
}
