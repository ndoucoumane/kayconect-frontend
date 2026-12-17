import { contrastRatio, isHexColor, readableOn, withAlpha } from './color';

describe('color', () => {
  it('calcule le contraste WCAG', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 0);
    expect(contrastRatio('#FFFFFF', '#FFFFFF')).toBeCloseTo(1, 5);
    expect(contrastRatio('#1F2933', '#F5F7FA')).toBeGreaterThan(4.5);
  });

  it('choisit un texte lisible sur une couleur', () => {
    expect(readableOn('#0A66C2')).toBe('#FFFFFF');
    expect(readableOn('#F5B942')).toBe('#101114');
  });

  it('valide le format #RRGGBB et ajoute une transparence', () => {
    expect(isHexColor('#2445D8')).toBe(true);
    expect(isHexColor('2445D8')).toBe(false);
    expect(isHexColor('#2445D')).toBe(false);
    expect(withAlpha('#2445D8', 0.5)).toBe('#2445D880');
  });
});
