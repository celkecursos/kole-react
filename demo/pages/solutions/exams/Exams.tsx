import { EXAMS, isExams } from './routes';
import { Answers, Dashboard, MyExams, NewExam, Ranking } from './Candidate';
import { DeckPage, Decks, Statistics, Study } from './Flashcards';
import { Club, MyPlan, Profile } from './Account';
import { Questions, Stages } from './Manager';
import type { Navigate } from './text';
import './exams.css';

export { isExams };

/** Exams solution: the logged-in area of the candidate (exams, answer sheet, ranking, flashcards…), one screen per route. */
export function ExamsPage({ route, navigate }: { route: string; navigate: Navigate }) {
  switch (route) {
    case EXAMS.myExams:
      return <MyExams navigate={navigate} />;
    case EXAMS.newExam:
      return <NewExam navigate={navigate} />;
    case EXAMS.answers:
      return <Answers navigate={navigate} />;
    case EXAMS.ranking:
      return <Ranking navigate={navigate} />;
    case EXAMS.decks:
      return <Decks navigate={navigate} />;
    case EXAMS.deck:
      return <DeckPage navigate={navigate} />;
    case EXAMS.study:
      return <Study navigate={navigate} />;
    case EXAMS.statistics:
      return <Statistics navigate={navigate} />;
    case EXAMS.club:
      return <Club navigate={navigate} />;
    case EXAMS.plan:
      return <MyPlan navigate={navigate} />;
    case EXAMS.profile:
      return <Profile navigate={navigate} />;
    case EXAMS.stages:
      return <Stages navigate={navigate} />;
    case EXAMS.questions:
      return <Questions navigate={navigate} />;
  }
  return <Dashboard navigate={navigate} />;
}
