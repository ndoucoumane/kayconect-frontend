import { contrastRatio, luminance } from '@/lib/color';
import type { QrSettings } from '@/types/qr';

/** Mêmes règles que le backend (QrColors) : modules plus foncés que le fond, contraste ≥ 4,5:1. */
export function qrColorProblem({
  foregroundColor,
  backgroundColor,
}: Pick<QrSettings, 'foregroundColor' | 'backgroundColor'>) {
  if (luminance(foregroundColor) >= luminance(backgroundColor)) {
    return 'Le QR Code doit être plus foncé que son fond pour rester lisible par tous les téléphones.';
  }
  if (contrastRatio(foregroundColor, backgroundColor) < 4.5) {
    return 'Le contraste entre le QR Code et son fond est insuffisant pour être scanné de façon fiable.';
  }
  return null;
}

/**
 * Rendu du QR Code DANS LE NAVIGATEUR (bibliothèque chargée à la demande).
 * Réservé à la démonstration : en production, le QR Code est produit par le backend.
 */
async function qrcodeLib() {
  return (await import('qrcode')).default;
}

const options = (settings: QrSettings) => ({
  errorCorrectionLevel: settings.errorCorrection,
  margin: settings.margin,
  color: { dark: settings.foregroundColor, light: settings.backgroundColor },
});

export async function renderQrSvg(content: string, settings: QrSettings): Promise<string> {
  return (await qrcodeLib()).toString(content, { ...options(settings), type: 'svg' });
}

export async function renderQrPng(
  content: string,
  settings: QrSettings,
  size: number,
): Promise<Blob> {
  const dataUrl = await (
    await qrcodeLib()
  ).toDataURL(content, { ...options(settings), width: size, type: 'image/png' });
  return (await fetch(dataUrl)).blob();
}
