import { useState, type FormEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import { relativeTime } from '../../utils/time';
import { useLanguage, useMessages } from '../../i18n/context';
import { pluralize } from '../../i18n/languages';
import { Avatar } from '../Avatar/Avatar';
import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';
import { EmptyState } from '../EmptyState/EmptyState';
import { TextareaField } from '../TextareaField/TextareaField';
import './QaList.css';

export interface QaAuthor {
  name: string;
  photo?: string;
}

export interface QaAttachment {
  name: string;
  href: string;
}

export interface QaAnswer {
  id: string;
  text: ReactNode;
  author: QaAuthor;
  /** When it was written: a date (shown as "2 days ago") or a ready text. */
  date: Date | string;
  /** Answer from the instructor/team: gets the "Professor" badge. */
  instructor?: boolean;
  attachments?: QaAttachment[];
}

export interface QaQuestion extends QaAnswer {
  title: string;
  answers?: QaAnswer[];
}

export interface QaListProps {
  questions: QaQuestion[];
  /** Shows "Responder" and the answer box; resolve the promise to close it (reject keeps the text). */
  onAnswer?: (question: QaQuestion, text: string, file?: File) => void | Promise<void>;
  /** Lets the answer carry one file (the `accept` of the file input, e.g. ".pdf,.zip,image/*"); `onAnswer` gets it. Default: no file. */
  answerAccept?: string;
  /** Questions that start with the answers open (ids). Default: none. */
  defaultExpanded?: string[];
  /** Text of the instructor badge. Default: "Professor". */
  instructorLabel?: string;
  /** Empty state: title, and the place for a "Fazer pergunta" button. */
  emptyTitle?: string;
  emptyAction?: ReactNode;
  label?: string;
  className?: string;
}

function When({ date }: { date: Date | string }) {
  const language = useLanguage();
  if (typeof date === 'string') return <span>{date}</span>;
  return <time dateTime={date.toISOString()}>{relativeTime(date, new Date(), language)}</time>;
}

function Post({ post, instructorLabel, children }: { post: QaAnswer; instructorLabel: string; children?: ReactNode }) {
  return (
    <div className="kl-qa-post">
      <Avatar name={post.author.name} photo={post.author.photo} size="2rem" />
      <div className="kl-qa-post-body">
        <div className="kl-qa-meta">
          <strong>{post.author.name}</strong>
          {post.instructor && <Badge color="primary" appearance="soft" format="pill" size="small" icon="shield-check" label={instructorLabel} />}
          <span className="kl-qa-date">
            <When date={post.date} />
          </span>
        </div>
        {children}
        <div className="kl-qa-text">{post.text}</div>
        {!!post.attachments?.length && (
          <ul className="kl-qa-files">
            {post.attachments.map((a) => (
              <li key={a.href}>
                <a href={a.href} download>
                  <Icon icon="paperclip" />
                  {a.name}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/** Questions and answers of a lesson or a forum: question, the answers (instructor marked) and the reply box. */
export function QaList({ questions, onAnswer, answerAccept, defaultExpanded = [], instructorLabel, emptyTitle, emptyAction, label, className }: QaListProps) {
  const t = useMessages().qaList;
  const language = useLanguage();
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(defaultExpanded));
  const [replying, setReplying] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | undefined>();
  const [sending, setSending] = useState(false);
  const badge = instructorLabel ?? t.instructor;

  if (!questions.length) {
    return (
      <div className={cx('kl-qa', className)} aria-label={label ?? t.label}>
        <EmptyState title={emptyTitle ?? t.empty} icon="message-circle">
          {emptyAction}
        </EmptyState>
      </div>
    );
  }

  const send = async (e: FormEvent, q: QaQuestion) => {
    e.preventDefault();
    if (!text.trim() || !onAnswer) return;
    setSending(true);
    try {
      await onAnswer(q, text.trim(), file);
      setText('');
      setFile(undefined);
      setReplying(null);
      setExpanded((x) => new Set(x).add(q.id));
    } catch {
      /* keeps the text so the person can try again */
    } finally {
      setSending(false);
    }
  };

  return (
    <ul className={cx('kl-qa', className)} aria-label={label ?? t.label}>
      {questions.map((q) => {
        const answers = q.answers ?? [];
        const open = expanded.has(q.id);
        const answered = answers.some((a) => a.instructor) || answers.length > 0;
        return (
          <li key={q.id} className="kl-qa-item">
            <Post post={q} instructorLabel={badge}>
              <h3 className="kl-qa-title">{q.title}</h3>
            </Post>
            <div className="kl-qa-actions">
              <Badge color={answered ? 'success' : 'warning'} appearance="soft" format="pill" size="small" label={answered ? t.answered : t.unanswered} />
              {answers.length > 0 && (
                <button
                  type="button"
                  className="kl-qa-link"
                  aria-expanded={open}
                  onClick={() =>
                    setExpanded((x) => {
                      const next = new Set(x);
                      if (next.has(q.id)) next.delete(q.id);
                      else next.add(q.id);
                      return next;
                    })
                  }
                >
                  <Icon icon={open ? 'chevron-up' : 'chevron-down'} />
                  {open ? t.hideAnswers : pluralize(language, answers.length, t.answers)}
                </button>
              )}
              {onAnswer && replying !== q.id && (
                <button
                  type="button"
                  className="kl-qa-link"
                  onClick={() => {
                    setReplying(q.id);
                    setFile(undefined);
                    setText('');
                  }}
                >
                  <Icon icon="message-circle" />
                  {t.answer}
                </button>
              )}
            </div>
            {open && answers.length > 0 && (
              <ul className="kl-qa-answers">
                {answers.map((a) => (
                  <li key={a.id} className={cx('kl-qa-answer', a.instructor && 'is-instructor')}>
                    <Post post={a} instructorLabel={badge} />
                  </li>
                ))}
              </ul>
            )}
            {replying === q.id && (
              <form className="kl-qa-reply" onSubmit={(e) => send(e, q)}>
                <TextareaField label={t.yourAnswer} rows={3} value={text} onChange={setText} autoFocus />
                {answerAccept !== undefined && (
                  <label className="kl-qa-attach">
                    <span>{t.attach}</span>
                    <input type="file" className="kl-qa-file" accept={answerAccept || undefined} onChange={(e) => setFile(e.target.files?.[0])} />
                  </label>
                )}
                <div className="kl-qa-reply-actions">
                  <Button label={t.cancel} severity="secondary" appearance="text" size="small" onClick={() => setReplying(null)} />
                  <Button type="submit" label={t.send} icon="send" size="small" loading={sending} disabled={!text.trim()} />
                </div>
              </form>
            )}
          </li>
        );
      })}
    </ul>
  );
}
