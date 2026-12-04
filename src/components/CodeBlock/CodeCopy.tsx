import { useEffect, useRef, useState } from 'react';
import { Button } from '../Button/Button';
import { useOptionalToast } from '../Toast/Toast';
import { useMessages } from '../../i18n/context';

/**
 * Copy button of a code block and the "Code copied" for the screen reader (CodeBlock and the
 * code inside ArticleContent). `text` is read at the click: the highlighter's spans don't change it.
 */
export function useCodeCopy(text: () => string) {
  const t = useMessages();
  const toast = useOptionalToast();
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text());
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast?.danger(t.common.copyFailed, t.common.clipboardBlocked);
    }
  };

  const button = (
    <Button
      label={copied ? t.common.copied : t.common.copy}
      icon={copied ? 'check' : 'copy'}
      severity="secondary"
      appearance="text"
      size="small"
      aria-label={copied ? t.codeBlock.copied : t.codeBlock.copy}
      onClick={copy}
    />
  );

  return { button, announcement: copied ? t.codeBlock.copied : '' };
}
