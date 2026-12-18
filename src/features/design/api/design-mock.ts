import { currentDemoAccountId } from '@/features/auth/api/auth-mock';
import { demoAccount, demoDelay, findAccessibleCard, saveDemoStore } from '@/mocks/demo-store';
import { demoTemplates } from '@/mocks/demo-templates';
import { ApiError } from '@/services/api/api-error';
import type { CardDesign } from '@/types/design';
import { DEFAULT_TEMPLATE_KEY } from '../default-design';
import { applyOverrides, readabilityIssues } from '../design-logic';
import type { DesignService } from './design-service';

/** Les comptes de démonstration ont l'offre gratuite : les modèles premium se prévisualisent mais ne s'enregistrent pas. */
const PREMIUM_ALLOWED = false;

function account() {
  const accountId = currentDemoAccountId();
  if (!accountId)
    throw new ApiError('Votre session a expiré. Veuillez vous reconnecter.', { status: 401 });
  return demoAccount(accountId);
}

const rule = (code: string, message: string) => new ApiError(message, { status: 422, code });

function requireCard(cardId: string) {
  account();
  const card = findAccessibleCard(currentDemoAccountId() ?? '', cardId);
  if (!card) throw new ApiError('Carte introuvable.', { status: 404, code: 'NOT_FOUND' });
  return card;
}

function template(key: string) {
  const found = demoTemplates.find((item) => item.key === key);
  if (!found) throw rule('TEMPLATE_UNAVAILABLE', 'Ce modèle n’est pas disponible.');
  return found;
}

function view(cardId: string): CardDesign {
  const card = requireCard(cardId);
  const stored = account().designs?.[cardId];
  const selected = template(stored?.templateKey ?? DEFAULT_TEMPLATE_KEY);
  return {
    cardId,
    templateKey: selected.key,
    templateName: selected.name,
    templateTier: selected.tier,
    templateVersion: stored?.version ?? selected.latestVersion,
    upgradeAvailable: Boolean(stored && stored.version < selected.latestVersion),
    customized: Boolean(stored),
    managedByOrganization: Boolean(card.organizationId),
    overrides: stored?.overrides,
    design: applyOverrides(selected.design, stored?.overrides),
  };
}

export const designMock: DesignService = {
  async listTemplates() {
    await demoDelay(250);
    return demoTemplates
      .map((item) => ({
        ...structuredClone(item),
        accessible: item.tier === 'FREE' || PREMIUM_ALLOWED,
      }))
      .sort((a, b) => a.displayOrder - b.displayOrder);
  },

  async getCardDesign(cardId) {
    await demoDelay(200);
    return structuredClone(view(cardId));
  },

  async saveCardDesign(cardId, { templateKey, overrides }) {
    await demoDelay();
    const card = requireCard(cardId);
    if (card.organizationId) {
      throw rule(
        'DESIGN_MANAGED_BY_ORGANIZATION',
        'Le design de cette carte est géré par votre organisation.',
      );
    }
    if (card.status === 'ARCHIVED')
      throw rule('CARD_ARCHIVED', 'Une carte archivée ne peut plus être modifiée.');
    const selected = template(templateKey);
    if (selected.tier === 'PREMIUM' && !PREMIUM_ALLOWED) {
      throw rule('TEMPLATE_PREMIUM', 'Ce modèle est réservé aux offres premium.');
    }
    const issues = readabilityIssues(applyOverrides(selected.design, overrides));
    if (issues.length > 0) {
      throw rule(
        'INVALID_DESIGN',
        `Design invalide : ${issues.map((issue) => issue.message).join(' ')}`,
      );
    }
    const data = account();
    data.designs = {
      ...data.designs,
      [cardId]: { templateKey, version: selected.latestVersion, overrides },
    };
    saveDemoStore();
    return structuredClone(view(cardId));
  },

  async resetCardDesign(cardId) {
    await demoDelay();
    requireCard(cardId);
    const data = account();
    if (data.designs) delete data.designs[cardId];
    saveDemoStore();
    return structuredClone(view(cardId));
  },
};
