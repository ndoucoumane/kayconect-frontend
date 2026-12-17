/** Design d'une carte (backend : design.config.DesignConfig, schéma 1). Valeurs fermées ou couleurs #RRGGBB. */
export type Theme = 'LIGHT' | 'DARK';
export type FontFamily =
  | 'INTER'
  | 'POPPINS'
  | 'MONTSERRAT'
  | 'LATO'
  | 'ROBOTO'
  | 'OPEN_SANS'
  | 'PLAYFAIR_DISPLAY'
  | 'MERRIWEATHER';
export type FontScale = 'SMALL' | 'MEDIUM' | 'LARGE';
export type BackgroundType = 'SOLID' | 'GRADIENT';
export type ButtonShape = 'SQUARE' | 'ROUNDED' | 'PILL';
export type ButtonStyle = 'FILLED' | 'OUTLINE' | 'SOFT';
export type Layout = 'CLASSIC' | 'CENTERED' | 'BANNER';
export type SectionType =
  'CONTACT_ACTIONS' | 'BIO' | 'SOCIAL_LINKS' | 'LINKS' | 'PORTFOLIO' | 'DOCUMENTS';

export type DesignColors = {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  text: string;
  mutedText: string;
};

export type DesignTypography = { headingFont: FontFamily; bodyFont: FontFamily; scale: FontScale };

export type DesignBackground =
  | { type: 'SOLID'; color: string }
  | { type: 'GRADIENT'; gradientFrom: string; gradientTo: string; gradientAngle: number };

export type DesignButtons = { shape: ButtonShape; style: ButtonStyle };

export type DesignSection = { type: SectionType; visible: boolean };

export type DesignConfig = {
  theme: Theme;
  colors: DesignColors;
  typography: DesignTypography;
  background: DesignBackground;
  buttons: DesignButtons;
  layout: Layout;
  sections: DesignSection[];
};

/**
 * Personnalisation partielle (backend : DesignOverrides) : couleurs et typographie fusionnées champ par
 * champ ; fond, boutons et sections remplacés en bloc ; valeur absente = celle du modèle.
 */
export type DesignOverrides = {
  theme?: Theme | undefined;
  colors?: Partial<DesignColors> | undefined;
  typography?: Partial<DesignTypography> | undefined;
  background?: DesignBackground | undefined;
  buttons?: DesignButtons | undefined;
  layout?: Layout | undefined;
  sections?: DesignSection[] | undefined;
};

export type TemplateTier = 'FREE' | 'PREMIUM';

/** Modèle du catalogue (backend : TemplateResponse). */
export type DesignTemplate = {
  key: string;
  name: string;
  description?: string | undefined;
  category?: string | undefined;
  tier: TemplateTier;
  displayOrder: number;
  latestVersion: number;
  /** L'utilisateur peut choisir ce modèle avec son offre actuelle. */
  accessible?: boolean | undefined;
  /** Configuration de la dernière version. */
  design: DesignConfig;
};

/** Design d'une carte (backend : CardDesignResponse). */
export type CardDesign = {
  cardId: string;
  templateKey: string;
  templateName: string;
  templateTier: TemplateTier;
  templateVersion: number;
  upgradeAvailable: boolean;
  /** Faux : modèle par défaut, aucun design choisi. */
  customized: boolean;
  /** Carte d'entreprise : design imposé par l'organisation. */
  managedByOrganization: boolean;
  overrides?: DesignOverrides | undefined;
  /** Design effectif, tel qu'affiché sur la page publique. */
  design: DesignConfig;
};

export type CardDesignInput = {
  templateKey: string;
  overrides?: DesignOverrides | undefined;
  upgradeToLatest: boolean;
};
