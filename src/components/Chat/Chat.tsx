import { Children, isValidElement, useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Button } from '../Button/Button';
import { EmptyState } from '../EmptyState/EmptyState';
import './Chat.css';
import { useMessages } from '../../i18n/context';

export interface ChatProps {
  /** The messages (`Message`), from oldest to newest. */
  children?: ReactNode;
  /** Shown when there are no messages. Default: a `EmptyState`. */
  empty?: ReactNode;
  /** Send field fixed below the scroll area (usually a `MessageInput`). */
  field?: ReactNode;
  /** Maximum width of the messages and the field, centered (e.g. `48rem` on a full page). */
  maxWidth?: string;
  /** Chat name for screen readers. */
  label?: string;
  goToEndLabel?: string;
  className?: string;
}

/** distance from the end (px) that still counts as "at the end" */
const THRESHOLD = 24;

/**
 * Scrollable area of a conversation. Follows the end when messages arrive or the
 * last one grows (streaming); if the person scrolls up, it stops pulling and
 * shows "Go to end". Takes the parent container's height.
 */
export function Chat({
  children,
  empty,
  field,
  maxWidth,
  label: labelProp,
  goToEndLabel: goToEndLabelProp,
  className,
}: ChatProps) {
  const t = useMessages();
  const label = labelProp ?? t.chat.label;
  const goToEndLabel = goToEndLabelProp ?? t.chat.goToEnd;
  const scroll = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  // ref for the logic (the ResizeObserver doesn't see new state); state for the button
  const atEnd = useRef(true);
  const [away, setAway] = useState(false);
  const childList = Children.toArray(children);
  const withoutMessages = childList.length === 0;
  const renderedCount = useRef(childList.length);
  // a message the person just sent always scrolls to the end
  const newFromUser =
    childList.length > renderedCount.current &&
    childList.slice(renderedCount.current).some((f) => isValidElement<{ author?: string }>(f) && f.props.author === 'user');

  const goToEnd = useCallback(() => {
    const el = scroll.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
    atEnd.current = true;
    setAway(false);
  }, []);

  // content or box changed size: if it was at the end, it stays at the end
  useLayoutEffect(() => {
    const el = scroll.current;
    const ls = list.current;
    if (!el || !ls) return;
    goToEnd();
    const ro = new ResizeObserver(() => {
      if (atEnd.current) el.scrollTop = el.scrollHeight;
    });
    ro.observe(el);
    ro.observe(ls);
    return () => ro.disconnect();
  }, [goToEnd, withoutMessages]);

  useLayoutEffect(() => {
    renderedCount.current = childList.length;
    if (newFromUser) goToEnd();
  });

  const onScroll = () => {
    const el = scroll.current;
    if (!el) return;
    const end = el.scrollHeight - el.scrollTop - el.clientHeight <= THRESHOLD;
    atEnd.current = end;
    setAway(!end);
  };

  const style = maxWidth ? ({ '--chat-width': maxWidth } as CSSProperties) : undefined;

  return (
    <div className={cx('kl-chat', className)} style={style}>
      <div className="kl-chat-area">
        <div ref={scroll} className="kl-chat-scroll" tabIndex={0} aria-label={label} onScroll={onScroll}>
          <div ref={list} className="kl-chat-messages" role="log" aria-live="polite">
            {withoutMessages ? (
              <div className="kl-chat-empty">
                {empty ?? <EmptyState title={t.chat.emptyTitle} description={t.chat.emptyDescription} icon="message-square" />}
              </div>
            ) : (
              children
            )}
          </div>
        </div>
        {away && !withoutMessages && (
          <Button
            className="kl-chat-end"
            label={goToEndLabel}
            icon="arrow-down"
            severity="secondary"
            size="small"
            shadow="medium"
            onClick={goToEnd}
          />
        )}
      </div>
      {field && <div className="kl-chat-field">{field}</div>}
    </div>
  );
}
