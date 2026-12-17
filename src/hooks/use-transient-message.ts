import { useCallback, useEffect, useRef, useState } from 'react';

/** Valeur qui revient à null après un délai (ex. message « Lien copié »). */
export function useTransientMessage(durationMs = 2500) {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const show = useCallback(
    (text: string) => {
      window.clearTimeout(timer.current);
      setMessage(text);
      timer.current = window.setTimeout(() => setMessage(null), durationMs);
    },
    [durationMs],
  );

  useEffect(() => () => window.clearTimeout(timer.current), []);
  return [message, show] as const;
}
