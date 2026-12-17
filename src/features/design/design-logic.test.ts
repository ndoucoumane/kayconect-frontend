import { demoTemplates } from '@/mocks/demo-templates';
import type { DesignConfig } from '@/types/design';
import { DEFAULT_DESIGN } from './default-design';
import {
  applyOverrides,
  diffOverrides,
  moveSection,
  readabilityIssues,
  switchTheme,
} from './design-logic';

const nuit = demoTemplates[1]!.design;

describe('applyOverrides', () => {
  it('fusionne couleurs et typographie champ par champ, remplace le reste en bloc', () => {
    const result = applyOverrides(DEFAULT_DESIGN, {
      colors: { primary: '#2445D8' },
      typography: { headingFont: 'PLAYFAIR_DISPLAY' },
      buttons: { shape: 'PILL', style: 'OUTLINE' },
    });
    expect(result.colors).toEqual({ ...DEFAULT_DESIGN.colors, primary: '#2445D8' });
    expect(result.typography).toEqual({
      ...DEFAULT_DESIGN.typography,
      headingFont: 'PLAYFAIR_DISPLAY',
    });
    expect(result.buttons).toEqual({ shape: 'PILL', style: 'OUTLINE' });
    expect(result.layout).toBe('CLASSIC');
  });

  it('renvoie le modèle tel quel sans personnalisation', () => {
    expect(applyOverrides(DEFAULT_DESIGN, undefined)).toBe(DEFAULT_DESIGN);
  });
});

describe('diffOverrides', () => {
  it('n’envoie que les différences', () => {
    const target: DesignConfig = {
      ...DEFAULT_DESIGN,
      colors: { ...DEFAULT_DESIGN.colors, primary: '#2445d8' },
      layout: 'BANNER',
    };
    expect(diffOverrides(DEFAULT_DESIGN, target)).toEqual({
      colors: { primary: '#2445D8' },
      layout: 'BANNER',
    });
    expect(diffOverrides(DEFAULT_DESIGN, DEFAULT_DESIGN)).toBeUndefined();
  });

  it('redonne exactement le design visé une fois appliqué', () => {
    const target = applyOverrides(nuit, {
      sections: [...DEFAULT_DESIGN.sections].reverse(),
      colors: { text: '#FFFFFF' },
    });
    const overrides = diffOverrides(nuit, target);
    expect(applyOverrides(nuit, overrides)).toEqual({
      ...target,
      colors: { ...target.colors, text: '#FFFFFF' },
    });
  });
});

describe('readabilityIssues', () => {
  it('accepte les modèles installés', () => {
    expect(readabilityIssues(DEFAULT_DESIGN)).toEqual([]);
    expect(readabilityIssues(nuit)).toEqual([]);
  });

  it('signale un texte illisible sur le fond, les blocs ou une extrémité du dégradé', () => {
    const pale = { ...DEFAULT_DESIGN, colors: { ...DEFAULT_DESIGN.colors, text: '#E5E7EB' } };
    expect(readabilityIssues(pale).map((issue) => issue.id)).toEqual([
      'text-le fond',
      'text-surface',
    ]);

    const gradient: DesignConfig = {
      ...nuit,
      background: {
        type: 'GRADIENT',
        gradientFrom: '#0B1120',
        gradientTo: '#F9FAFB',
        gradientAngle: 90,
      },
    };
    expect(readabilityIssues(gradient).map((issue) => issue.id)).toEqual([
      'text-la fin du dégradé',
    ]);
  });
});

describe('switchTheme et moveSection', () => {
  it('adapte les couleurs neutres en conservant les couleurs d’accent', () => {
    const dark = switchTheme(DEFAULT_DESIGN, 'DARK');
    expect(dark.theme).toBe('DARK');
    expect(dark.colors.primary).toBe(DEFAULT_DESIGN.colors.primary);
    expect(readabilityIssues(dark)).toEqual([]);
  });

  it('déplace une section sans sortir de la liste', () => {
    const moved = moveSection(DEFAULT_DESIGN.sections, 1, -1);
    expect(moved.map((section) => section.type).slice(0, 2)).toEqual(['BIO', 'CONTACT_ACTIONS']);
    expect(moveSection(DEFAULT_DESIGN.sections, 0, -1)).toBe(DEFAULT_DESIGN.sections);
  });
});
