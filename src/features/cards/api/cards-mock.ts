import { env } from '@/config/env';
import { currentDemoAccountId } from '@/features/auth/api/auth-mock';
import {
  demoAccount,
  demoDelay,
  demoNow,
  findAccessibleCard,
  findAccessibleProfile,
  randomPublicId,
  saveDemoStore,
} from '@/mocks/demo-store';
import { aliasProblem } from '@/schemas/card';
import { ApiError } from '@/services/api/api-error';
import type { Card, CardLifecycleAction } from '@/types/card';
import type { CardsService } from './cards-service';

/**
 * Cartes de DÉMONSTRATION : mêmes règles que le backend (transitions d'état, alias, profil actif).
 */
function account() {
  const accountId = currentDemoAccountId();
  if (!accountId)
    throw new ApiError('Votre session a expiré. Veuillez vous reconnecter.', { status: 401 });
  return demoAccount(accountId);
}

function findCard(cardId: string): Card {
  account();
  const card = findAccessibleCard(currentDemoAccountId() ?? '', cardId);
  if (!card) throw new ApiError('Carte introuvable.', { status: 404, code: 'NOT_FOUND' });
  return card;
}

const rule = (code: string, message: string) => new ApiError(message, { status: 422, code });

function requireActiveProfile(card: Card) {
  account();
  const profile = findAccessibleProfile(currentDemoAccountId() ?? '', card.profileId);
  if (profile?.status !== 'ACTIVE') {
    throw rule('PROFILE_INACTIVE', 'Le profil affiché par cette carte est désactivé.');
  }
}

function aliasTaken(alias: string, exceptCardId?: string) {
  return account().cards.some((card) => card.alias === alias && card.id !== exceptCardId);
}

function validateAlias(alias: string, exceptCardId?: string) {
  const problem = aliasProblem(alias);
  if (problem)
    throw rule(problem.includes('réservé') ? 'ALIAS_RESERVED' : 'ALIAS_INVALID', problem);
  if (aliasTaken(alias, exceptCardId)) {
    throw new ApiError('Cet alias est déjà utilisé.', { status: 409, code: 'ALIAS_ALREADY_USED' });
  }
}

const aliasUrl = (alias?: string) => (alias ? `${env.publicAppUrl}/c/${alias}` : undefined);

function save(card: Card) {
  card.updatedAt = demoNow();
  saveDemoStore();
  return structuredClone(card);
}

function sorted(cards: Card[]) {
  return [...cards].sort(
    (a, b) => Number(b.primary) - Number(a.primary) || a.createdAt.localeCompare(b.createdAt),
  );
}

function invalidTransition() {
  return rule(
    'INVALID_CARD_TRANSITION',
    'Cette action n’est pas possible dans l’état actuel de la carte.',
  );
}

export const cardsMock: CardsService = {
  async list({ status, page = 0, size = 50 } = {}) {
    await demoDelay();
    const filtered = sorted(account().cards).filter((card) => !status || card.status === status);
    return {
      content: structuredClone(filtered.slice(page * size, (page + 1) * size)),
      page,
      size,
      totalElements: filtered.length,
      totalPages: Math.max(1, Math.ceil(filtered.length / size)),
    };
  },

  async get(cardId) {
    await demoDelay(200);
    return structuredClone(findCard(cardId));
  },

  async create({ profileId, label, headline, alias }) {
    await demoDelay();
    const data = account();
    if (!data.profiles.some((profile) => profile.id === profileId)) {
      throw rule('PROFILE_NOT_FOUND', 'Ce profil n’existe pas ou ne vous appartient pas.');
    }
    if (alias) validateAlias(alias);
    const publicId = randomPublicId();
    const now = demoNow();
    const card: Card = {
      id: crypto.randomUUID(),
      profileId,
      publicId,
      permanentUrl: `${env.publicAppUrl}/cards/${publicId}`,
      alias: alias || undefined,
      aliasUrl: aliasUrl(alias),
      label,
      headline: headline || undefined,
      status: 'DRAFT',
      // La première carte d'un compte devient sa carte principale.
      primary: !data.cards.some((item) => item.primary),
      createdAt: now,
      updatedAt: now,
    };
    data.cards.push(card);
    return save(card);
  },

  async update(cardId, { profileId, label, headline }) {
    await demoDelay();
    const card = findCard(cardId);
    if (card.status === 'ARCHIVED')
      throw rule('CARD_ARCHIVED', 'Une carte archivée ne peut plus être modifiée.');
    Object.assign(card, { profileId, label, headline: headline || undefined });
    return save(card);
  },

  async checkAlias(alias) {
    await demoDelay(250);
    const problem = aliasProblem(alias);
    if (problem)
      return {
        alias,
        available: false,
        reason: problem.includes('réservé') ? 'RESERVED' : 'INVALID_FORMAT',
      };
    if (aliasTaken(alias)) return { alias, available: false, reason: 'TAKEN' };
    return { alias, available: true };
  },

  async changeAlias(cardId, alias) {
    await demoDelay();
    const card = findCard(cardId);
    if (card.status === 'ARCHIVED')
      throw rule('CARD_ARCHIVED', 'Une carte archivée ne peut plus être modifiée.');
    validateAlias(alias, cardId);
    Object.assign(card, { alias, aliasUrl: aliasUrl(alias) });
    return save(card);
  },

  async removeAlias(cardId) {
    await demoDelay();
    const card = findCard(cardId);
    Object.assign(card, { alias: undefined, aliasUrl: undefined });
    return save(card);
  },

  async runAction(cardId, action: CardLifecycleAction) {
    await demoDelay();
    const card = findCard(cardId);
    const now = demoNow();
    const data = account();
    switch (action) {
      case 'publish':
        if (card.status !== 'DRAFT') throw invalidTransition();
        requireActiveProfile(card);
        Object.assign(card, { status: 'ACTIVE', publishedAt: now });
        return save(card);
      case 'suspend':
        if (card.status !== 'ACTIVE') throw invalidTransition();
        Object.assign(card, { status: 'SUSPENDED', suspendedAt: now });
        return save(card);
      case 'reactivate':
        if (card.status !== 'SUSPENDED') throw invalidTransition();
        requireActiveProfile(card);
        Object.assign(card, { status: 'ACTIVE', suspendedAt: undefined });
        return save(card);
      case 'archive':
        if (card.status === 'ARCHIVED') throw invalidTransition();
        Object.assign(card, {
          status: 'ARCHIVED',
          archivedAt: now,
          alias: undefined,
          aliasUrl: undefined,
          primary: false,
        });
        return save(card);
      case 'make-primary':
        if (card.status === 'ARCHIVED')
          throw rule('CARD_ARCHIVED', 'Une carte archivée ne peut plus être modifiée.');
        data.cards.forEach((item) => (item.primary = item.id === cardId));
        return save(card);
      case 'duplicate': {
        const publicId = randomPublicId();
        const copy: Card = {
          ...structuredClone(card),
          id: crypto.randomUUID(),
          publicId,
          permanentUrl: `${env.publicAppUrl}/cards/${publicId}`,
          alias: undefined,
          aliasUrl: undefined,
          label: `${card.label} (copie)`.slice(0, 100),
          status: 'DRAFT',
          primary: false,
          publishedAt: undefined,
          suspendedAt: undefined,
          archivedAt: undefined,
          createdAt: now,
          updatedAt: now,
        };
        data.cards.push(copy);
        return save(copy);
      }
    }
  },
};
