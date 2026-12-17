import type {
  AliasAvailability,
  Card,
  CardLifecycleAction,
  CardStatus,
  CreateCardInput,
  UpdateCardInput,
} from '@/types/card';
import type { Page } from '@/types/common';

export type CardListParams = { status?: CardStatus | undefined; page?: number; size?: number };

export type CardsService = {
  /** Mes cartes : la carte principale en premier, puis par date de création. */
  list(params?: CardListParams): Promise<Page<Card>>;
  get(cardId: string): Promise<Card>;
  create(input: CreateCardInput): Promise<Card>;
  update(cardId: string, input: UpdateCardInput): Promise<Card>;
  checkAlias(alias: string): Promise<AliasAvailability>;
  changeAlias(cardId: string, alias: string): Promise<Card>;
  removeAlias(cardId: string): Promise<Card>;
  /** Publier, suspendre, réactiver, archiver, dupliquer (renvoie la copie) ou rendre principale. */
  runAction(cardId: string, action: CardLifecycleAction): Promise<Card>;
};
