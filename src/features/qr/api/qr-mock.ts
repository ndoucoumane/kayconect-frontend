import { currentDemoAccountId } from '@/features/auth/api/auth-mock';
import {
  demoAccount,
  demoDelay,
  demoNow,
  findAccessibleCard,
  saveDemoStore,
} from '@/mocks/demo-store';
import { ApiError } from '@/services/api/api-error';
import { DEFAULT_QR_SETTINGS, QR_PNG_MAX_SIZE, QR_PNG_MIN_SIZE, type QrCode } from '@/types/qr';
import { qrColorProblem, renderQrPng, renderQrSvg } from '../qr-render';
import type { QrService } from './qr-service';

/** QR Code de DÉMONSTRATION : généré par le navigateur, mêmes règles que le backend. */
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

function view(cardId: string): QrCode {
  const card = requireCard(cardId);
  const stored = account().qrCodes?.[cardId];
  return {
    cardId,
    // Comme le backend : URL permanente + source « qr » pour distinguer les scans des liens.
    encodedUrl: `${card.permanentUrl}?src=qr`,
    ...DEFAULT_QR_SETTINGS,
    renderVersion: 1,
    ...stored,
  };
}

export const qrMock: QrService = {
  generatedInBrowser: true,

  async get(cardId) {
    await demoDelay(200);
    return view(cardId);
  },

  async update(cardId, settings) {
    await demoDelay();
    const card = requireCard(cardId);
    if (card.status === 'ARCHIVED')
      throw rule('CARD_ARCHIVED', 'Une carte archivée ne peut plus être modifiée.');
    const problem = qrColorProblem(settings);
    if (problem)
      throw rule(
        problem.includes('plus foncé') ? 'QR_COLORS_INVERTED' : 'QR_CONTRAST_TOO_LOW',
        problem,
      );
    const data = account();
    const previous = view(cardId);
    data.qrCodes = {
      ...data.qrCodes,
      [cardId]: {
        ...settings,
        renderVersion: previous.renderVersion + 1,
        regeneratedAt: demoNow(),
      },
    };
    saveDemoStore();
    return view(cardId);
  },

  async download(cardId, format, size = 1024) {
    const card = requireCard(cardId);
    if (card.status === 'ARCHIVED')
      throw rule('CARD_ARCHIVED', 'Une carte archivée ne peut plus être modifiée.');
    const qr = view(cardId);
    const filename = `kayconnect-qr-${card.publicId}-v${qr.renderVersion}.${format}`;
    if (format === 'svg') {
      return {
        blob: new Blob([await renderQrSvg(qr.encodedUrl, qr)], { type: 'image/svg+xml' }),
        filename,
      };
    }
    if (size < QR_PNG_MIN_SIZE || size > QR_PNG_MAX_SIZE) {
      throw rule(
        'QR_SIZE_OUT_OF_RANGE',
        `La taille doit être comprise entre ${QR_PNG_MIN_SIZE} et ${QR_PNG_MAX_SIZE} pixels.`,
      );
    }
    return { blob: await renderQrPng(qr.encodedUrl, qr, size), filename };
  },
};
