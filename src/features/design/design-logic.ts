import { contrastRatio } from '@/lib/color';
import type {
  DesignBackground,
  DesignColors,
  DesignConfig,
  DesignOverrides,
  DesignSection,
  DesignTypography,
  SectionType,
} from '@/types/design';

export const MIN_TEXT_CONTRAST = 4.5;
export const MIN_MUTED_CONTRAST = 3;

export const sectionLabels: Record<SectionType, string> = {
  CONTACT_ACTIONS: 'Coordonnées',
  BIO: 'Description',
  SOCIAL_LINKS: 'Réseaux sociaux',
  LINKS: 'Liens',
  PORTFOLIO: 'Portfolio',
  DOCUMENTS: 'Documents',
};

/** Applique des personnalisations à un modèle (mêmes règles que DesignOverrides.applyTo). */
export function applyOverrides(base: DesignConfig, overrides?: DesignOverrides): DesignConfig {
  if (!overrides) return base;
  return {
    theme: overrides.theme ?? base.theme,
    colors: { ...base.colors, ...stripUndefined(overrides.colors) } as DesignColors,
    typography: { ...base.typography, ...stripUndefined(overrides.typography) } as DesignTypography,
    background: overrides.background ?? base.background,
    buttons: overrides.buttons ?? base.buttons,
    layout: overrides.layout ?? base.layout,
    sections: overrides.sections ?? base.sections,
  };
}

function stripUndefined<T extends object>(value: T | undefined): Partial<T> {
  if (!value) return {};
  return Object.fromEntries(
    Object.entries(value).filter(([, item]) => item !== undefined),
  ) as Partial<T>;
}

const sameBackground = (a: DesignBackground, b: DesignBackground) =>
  JSON.stringify(a) === JSON.stringify(b);
const sameSections = (a: DesignSection[], b: DesignSection[]) =>
  JSON.stringify(a) === JSON.stringify(b);

/**
 * Personnalisations minimales qui transforment `base` en `target` : seules les différences sont envoyées,
 * pour que la carte profite des valeurs du modèle sur tout ce qui n'a pas été modifié.
 */
export function diffOverrides(
  base: DesignConfig,
  target: DesignConfig,
): DesignOverrides | undefined {
  const overrides: DesignOverrides = {};
  if (target.theme !== base.theme) overrides.theme = target.theme;
  const colors = Object.fromEntries(
    (Object.keys(target.colors) as (keyof DesignColors)[])
      .filter((key) => target.colors[key].toUpperCase() !== base.colors[key].toUpperCase())
      .map((key) => [key, target.colors[key].toUpperCase()]),
  );
  if (Object.keys(colors).length > 0) overrides.colors = colors;
  const typography = Object.fromEntries(
    (Object.keys(target.typography) as (keyof DesignTypography)[])
      .filter((key) => target.typography[key] !== base.typography[key])
      .map((key) => [key, target.typography[key]]),
  );
  if (Object.keys(typography).length > 0) overrides.typography = typography;
  if (!sameBackground(target.background, base.background)) overrides.background = target.background;
  if (JSON.stringify(target.buttons) !== JSON.stringify(base.buttons))
    overrides.buttons = target.buttons;
  if (target.layout !== base.layout) overrides.layout = target.layout;
  if (!sameSections(target.sections, base.sections)) overrides.sections = target.sections;
  return Object.keys(overrides).length > 0 ? overrides : undefined;
}

/** Personnalisations « complètes » : déterminent le design quelle que soit la version du modèle. */
export function fullOverrides(design: DesignConfig): DesignOverrides {
  return structuredClone(design);
}

export type ReadabilityIssue = { id: string; message: string };

/** Lisibilité exigée par le backend (DesignValidator) : texte sur fond et surfaces, texte secondaire. */
export function readabilityIssues(design: DesignConfig): ReadabilityIssue[] {
  const issues: ReadabilityIssue[] = [];
  const { colors, background } = design;
  const pageBackgrounds =
    background.type === 'SOLID'
      ? [{ color: background.color, label: 'le fond' }]
      : [
          { color: background.gradientFrom, label: 'le début du dégradé' },
          { color: background.gradientTo, label: 'la fin du dégradé' },
        ];
  for (const page of pageBackgrounds) {
    const ratio = contrastRatio(colors.text, page.color);
    if (ratio < MIN_TEXT_CONTRAST) {
      issues.push({
        id: `text-${page.label}`,
        message: `Le texte est trop peu contrasté sur ${page.label} (${ratio.toFixed(1)}:1, minimum ${MIN_TEXT_CONTRAST}:1).`,
      });
    }
  }
  const surface = contrastRatio(colors.text, colors.surface);
  if (surface < MIN_TEXT_CONTRAST) {
    issues.push({
      id: 'text-surface',
      message: `Le texte est trop peu contrasté sur les blocs (${surface.toFixed(1)}:1, minimum ${MIN_TEXT_CONTRAST}:1).`,
    });
  }
  const muted = contrastRatio(colors.mutedText, colors.surface);
  if (muted < MIN_MUTED_CONTRAST) {
    issues.push({
      id: 'muted-surface',
      message: `Le texte secondaire est trop peu contrasté sur les blocs (${muted.toFixed(1)}:1, minimum ${MIN_MUTED_CONTRAST}:1).`,
    });
  }
  return issues;
}

/** Seuil conseillé pour la couleur principale utilisée comme texte (nom de l'entreprise, icônes). */
export const MIN_ACCENT_CONTRAST = 3;

/** Conseils non bloquants (le backend ne les impose pas) : couleur principale peu lisible sur les blocs. */
export function readabilityAdvice(design: DesignConfig): ReadabilityIssue[] {
  const ratio = contrastRatio(design.colors.primary, design.colors.surface);
  return ratio < MIN_ACCENT_CONTRAST
    ? [
        {
          id: 'accent-surface',
          message: `La couleur principale ressort peu sur les blocs (${ratio.toFixed(1)}:1) : le nom de l’entreprise et les icônes seront moins lisibles.`,
        },
      ]
    : [];
}

/** Palettes neutres de référence pour basculer entre thème clair et sombre (couleurs d'accent conservées). */
export const themeNeutrals: Record<
  DesignConfig['theme'],
  Pick<DesignColors, 'background' | 'surface' | 'text' | 'mutedText'>
> = {
  LIGHT: { background: '#F5F7FA', surface: '#FFFFFF', text: '#1F2933', mutedText: '#52606D' },
  DARK: { background: '#0B1120', surface: '#111827', text: '#F9FAFB', mutedText: '#9CA3AF' },
};

/** Change de thème en adaptant les couleurs neutres et le fond, sans toucher aux couleurs d'accent. */
export function switchTheme(design: DesignConfig, theme: DesignConfig['theme']): DesignConfig {
  const neutrals = themeNeutrals[theme];
  return {
    ...design,
    theme,
    colors: { ...design.colors, ...neutrals },
    background:
      design.background.type === 'SOLID'
        ? { type: 'SOLID', color: neutrals.background }
        : {
            ...design.background,
            gradientFrom: neutrals.background,
            gradientTo: theme === 'DARK' ? '#1E293B' : '#E4E9F2',
          },
  };
}

/** Déplace une section d'un cran vers le haut (-1) ou le bas (+1). */
export function moveSection(
  sections: DesignSection[],
  index: number,
  offset: -1 | 1,
): DesignSection[] {
  const target = index + offset;
  if (target < 0 || target >= sections.length) return sections;
  const next = [...sections];
  [next[index], next[target]] = [next[target]!, next[index]!];
  return next;
}
