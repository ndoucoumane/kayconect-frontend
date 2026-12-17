/** Couleurs #RRGGBB et contraste WCAG 2.x (mêmes calculs que common.color.ColorContrast côté backend). */
export const HEX_COLOR = /^#[0-9A-Fa-f]{6}$/;

export const isHexColor = (value: string) => HEX_COLOR.test(value);

function channel(value: number) {
  const srgb = value / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

/** Luminance relative d'une couleur #RRGGBB. */
export function luminance(hex: string): number {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** Rapport de contraste entre deux couleurs (1 à 21). */
export function contrastRatio(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

/** Texte lisible (blanc ou encre) posé sur une couleur de fond. */
export function readableOn(background: string): '#FFFFFF' | '#101114' {
  return contrastRatio('#FFFFFF', background) >= contrastRatio('#101114', background)
    ? '#FFFFFF'
    : '#101114';
}

/** Couleur avec transparence, pour les fonds « doux ». */
export function withAlpha(hex: string, alpha: number): string {
  const value = Math.round(Math.min(1, Math.max(0, alpha)) * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hex}${value}`;
}
