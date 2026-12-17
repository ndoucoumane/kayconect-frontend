import type { Card, CardLifecycleAction } from '@/types/card';

export type CardActionMeta = {
  action: CardLifecycleAction;
  label: string;
  /** Message affiché une fois l'action réussie. */
  success: string;
  /** Demande une confirmation explicite avant l'action. */
  confirm?: {
    title: string;
    description: string;
    confirmLabel: string;
    tone: 'default' | 'danger';
  };
};

const meta: Record<CardLifecycleAction, CardActionMeta> = {
  publish: {
    action: 'publish',
    label: 'Publier la carte',
    success: 'La carte est publiée : vos contacts peuvent la consulter.',
  },
  suspend: {
    action: 'suspend',
    label: 'Suspendre',
    success: 'La carte est suspendue : elle n’est plus accessible jusqu’à sa réactivation.',
    confirm: {
      title: 'Suspendre cette carte ?',
      description:
        'Son lien et son QR Code afficheront « Carte indisponible » jusqu’à ce que vous la réactiviez. Utile, par exemple, si une carte NFC a été perdue.',
      confirmLabel: 'Suspendre la carte',
      tone: 'danger',
    },
  },
  reactivate: {
    action: 'reactivate',
    label: 'Réactiver',
    success: 'La carte est de nouveau accessible.',
  },
  'make-primary': {
    action: 'make-primary',
    label: 'Définir comme carte principale',
    success: 'C’est désormais votre carte principale.',
  },
  duplicate: {
    action: 'duplicate',
    label: 'Dupliquer',
    success: 'Une copie a été créée en brouillon, avec un nouveau lien.',
  },
  archive: {
    action: 'archive',
    label: 'Archiver',
    success: 'La carte est archivée.',
    confirm: {
      title: 'Archiver cette carte ?',
      description:
        'Cette action est définitive : son lien et son QR Code ne fonctionneront plus jamais, et son alias sera libéré. Vous pourrez toujours la dupliquer.',
      confirmLabel: 'Archiver définitivement',
      tone: 'danger',
    },
  },
};

/** Actions autorisées pour une carte, selon les règles du backend (transitions d'état). */
export function availableActions(card: Card): CardActionMeta[] {
  if (card.platformSuspendedAt) return [meta.duplicate];
  const actions: CardActionMeta[] = [];
  if (card.status === 'DRAFT') actions.push(meta.publish);
  if (card.status === 'ACTIVE') actions.push(meta.suspend);
  if (card.status === 'SUSPENDED') actions.push(meta.reactivate);
  if (card.status !== 'ARCHIVED' && !card.primary && !card.organizationId)
    actions.push(meta['make-primary']);
  actions.push(meta.duplicate);
  if (card.status !== 'ARCHIVED') actions.push(meta.archive);
  return actions;
}
