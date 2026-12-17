import { useState } from 'react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { toApiError } from '@/services/api/api-error';
import type { Card } from '@/types/card';
import type { CardActionMeta } from '../card-actions';
import { useCardAction } from '../queries';

export type LifecycleFeedback = {
  tone: 'success' | 'danger';
  message: string;
  card?: Card | undefined;
};

/**
 * Exécute une action de cycle de vie (avec confirmation si nécessaire) et expose le résultat.
 * Renvoie aussi l'élément de dialogue à afficher.
 */
export function useCardLifecycle(onDone?: (feedback: LifecycleFeedback) => void) {
  const mutation = useCardAction();
  const [pending, setPending] = useState<{ card: Card; meta: CardActionMeta } | null>(null);

  async function execute(card: Card, meta: CardActionMeta) {
    try {
      const result = await mutation.mutateAsync({ cardId: card.id, action: meta.action });
      onDone?.({ tone: 'success', message: meta.success, card: result });
    } catch (error) {
      onDone?.({ tone: 'danger', message: toApiError(error).message });
    } finally {
      setPending(null);
    }
  }

  function run(card: Card, meta: CardActionMeta) {
    if (meta.confirm) setPending({ card, meta });
    else void execute(card, meta);
  }

  const dialog = pending?.meta.confirm ? (
    <ConfirmDialog
      open
      onClose={() => setPending(null)}
      onConfirm={() => void execute(pending.card, pending.meta)}
      pending={mutation.isPending}
      title={pending.meta.confirm.title}
      description={pending.meta.confirm.description}
      confirmLabel={pending.meta.confirm.confirmLabel}
      tone={pending.meta.confirm.tone}
    />
  ) : null;

  return { run, dialog, isPending: mutation.isPending };
}
