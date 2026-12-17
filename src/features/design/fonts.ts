import type { FontFamily } from '@/types/design';

/** Polices autorisées par le backend, hébergées dans l'application et chargées à la demande. */
export const fontOptions: {
  value: FontFamily;
  label: string;
  css: string;
  category: 'sans' | 'serif';
}[] = [
  { value: 'INTER', label: 'Inter', css: "'Inter Variable', sans-serif", category: 'sans' },
  { value: 'POPPINS', label: 'Poppins', css: "'Poppins', sans-serif", category: 'sans' },
  {
    value: 'MONTSERRAT',
    label: 'Montserrat',
    css: "'Montserrat Variable', sans-serif",
    category: 'sans',
  },
  { value: 'LATO', label: 'Lato', css: "'Lato', sans-serif", category: 'sans' },
  { value: 'ROBOTO', label: 'Roboto', css: "'Roboto Variable', sans-serif", category: 'sans' },
  {
    value: 'OPEN_SANS',
    label: 'Open Sans',
    css: "'Open Sans Variable', sans-serif",
    category: 'sans',
  },
  {
    value: 'PLAYFAIR_DISPLAY',
    label: 'Playfair Display',
    css: "'Playfair Display Variable', serif",
    category: 'serif',
  },
  {
    value: 'MERRIWEATHER',
    label: 'Merriweather',
    css: "'Merriweather Variable', serif",
    category: 'serif',
  },
];

export const fontCss = (family: FontFamily) =>
  fontOptions.find((font) => font.value === family)?.css ?? 'sans-serif';

const loaders: Record<FontFamily, () => Promise<unknown>> = {
  INTER: () => import('@fontsource-variable/inter'),
  POPPINS: () =>
    Promise.all([
      import('@fontsource/poppins/400.css'),
      import('@fontsource/poppins/600.css'),
      import('@fontsource/poppins/700.css'),
    ]),
  MONTSERRAT: () => import('@fontsource-variable/montserrat'),
  LATO: () => Promise.all([import('@fontsource/lato/400.css'), import('@fontsource/lato/700.css')]),
  ROBOTO: () => import('@fontsource-variable/roboto'),
  OPEN_SANS: () => import('@fontsource-variable/open-sans'),
  PLAYFAIR_DISPLAY: () => import('@fontsource-variable/playfair-display'),
  MERRIWEATHER: () => import('@fontsource-variable/merriweather'),
};

const loaded = new Set<FontFamily>();

/** Charge une police une seule fois (son CSS et ses fichiers ne sont téléchargés qu'à la première utilisation). */
export function loadFont(family: FontFamily) {
  if (loaded.has(family)) return;
  loaded.add(family);
  void loaders[family]().catch(() => loaded.delete(family));
}

export const fontScaleFactor = { SMALL: 0.92, MEDIUM: 1, LARGE: 1.1 } as const;
