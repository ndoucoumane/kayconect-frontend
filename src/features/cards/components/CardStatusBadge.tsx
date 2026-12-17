import { Badge } from '@/components/ui/Badge';
import type { CardStatus } from '@/types/card';
import { cardStatusMeta } from '../card-status';

export function CardStatusBadge({ status }: { status: CardStatus }) {
  const meta = cardStatusMeta[status];
  return (
    <Badge tone={meta.tone} dot title={meta.description}>
      {meta.label}
    </Badge>
  );
}
