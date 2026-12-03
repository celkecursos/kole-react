import { useState } from 'react';
import { LessonList, useToast, type LessonModule } from '../../../../src';

const MODULES: LessonModule[] = [
  {
    id: 'm1',
    title: 'Introdução ao Laravel',
    lessons: [
      { id: 'a1', title: 'Apresentação do curso', duration: '4 min', watched: true, tag: 'Grátis' },
      { id: 'a2', title: 'Requisitos do curso', duration: '6 min', watched: true },
    ],
  },
  {
    id: 'm2',
    title: 'Criar sistema de login',
    lessons: [
      { id: 'a3', title: 'Instalar o XAMPP', duration: '9 min', watched: true },
      { id: 'a4', title: 'Instalar o Composer', duration: '12 min' },
      { id: 'a5', title: 'Instalar o Node.js', duration: '8 min' },
      { id: 'a6', title: 'Configurar o VS Code', duration: '11 min' },
    ],
  },
  { id: 'm3', title: 'Integrar o layout', lessons: [{ id: 'a7', title: 'Layout com o kole', duration: '15 min' }] },
];

export default function Example() {
  const toast = useToast();
  const [modules, setModules] = useState(MODULES);
  const [current, setCurrent] = useState('a4');
  return (
    <div className="demo-narrow">
      <LessonList
        modules={modules}
        current={current}
        onSelect={(lesson) => setCurrent(lesson.id)}
        onToggleWatched={(lesson, watched) => {
          setModules((ms) => ms.map((m) => ({ ...m, lessons: m.lessons.map((l) => (l.id === lesson.id ? { ...l, watched } : l)) })));
          toast.success(watched ? 'Aula marcada como assistida' : 'Aula desmarcada', lesson.title);
        }}
      />
    </div>
  );
}
