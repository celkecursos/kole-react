import { CourseCard, DropdownMenu } from '../../../../src';

export default function Example() {
  return (
    <div className="demo-grid">
      <CourseCard title="Laravel do zero ao projeto completo" subtitle="Turma 4" badge={{ label: 'Gratuito', color: 'success' }} progress={{ done: 0, total: 22 }} href="#/docs/components/course-card" />
      <CourseCard
        title="React com TypeScript na prática"
        subtitle="Turma 2"
        progress={{ done: 9, total: 30 }}
        href="#/docs/components/course-card"
        actions={<DropdownMenu icon="ellipsis" aria-label="Ações do curso" noArrow appearance="text" severity="secondary" size="small" align="end" items={[{ id: 'arquivar', label: 'Arquivar', icon: 'archive' }]} />}
      />
      <CourseCard title="PHP moderno e orientação a objetos" subtitle="Turma 1" progress={{ done: 18, total: 18 }} href="#/docs/components/course-card" />
      <CourseCard title="SQL e modelagem de dados" subtitle="Turma 3" badge={{ label: 'Aguardando pagamento', color: 'warning' }} muted actionLabel="Ver pagamento" href="#/docs/components/course-card" />
    </div>
  );
}
