import { useState } from 'react';
import { QaList, type QaQuestion } from '../../../../src';

const DAY = 86_400_000;
const NOW = Date.now();

const QUESTIONS: QaQuestion[] = [
  {
    id: 'p1',
    title: 'Erro ao rodar "composer install"',
    text: 'Aparece "Your requirements could not be resolved". O que pode ser?',
    author: { name: 'Ana Souza' },
    date: new Date(NOW - 2 * DAY),
    attachments: [{ name: 'erro-composer.png', href: '#/docs/components/qa-list' }],
    answers: [
      {
        id: 'r1',
        text: 'Confira a versão do PHP com "php -v": o projeto pede a 8.3. Depois rode "composer update".',
        author: { name: 'Cesar Szpak' },
        date: new Date(NOW - DAY),
        instructor: true,
      },
      { id: 'r2', text: 'Era isso mesmo, obrigada!', author: { name: 'Ana Souza' }, date: new Date(NOW - DAY + 3_600_000) },
    ],
  },
  { id: 'p2', title: 'Posso usar o MySQL no lugar do SQLite?', text: 'No vídeo aparece o SQLite, mas uso o MySQL do XAMPP.', author: { name: 'Bruno Lima' }, date: new Date(NOW - 3 * 3_600_000) },
];

export default function Example() {
  const [questions, setQuestions] = useState(QUESTIONS);
  return (
    <QaList
      questions={questions}
      defaultExpanded={['p1']}
      onAnswer={async (q, text) => {
        await new Promise((r) => setTimeout(r, 500));
        setQuestions((qs) => qs.map((x) => (x.id === q.id ? { ...x, answers: [...(x.answers ?? []), { id: `r${Date.now()}`, text, author: { name: 'Você' }, date: new Date() }] } : x)));
      }}
    />
  );
}
