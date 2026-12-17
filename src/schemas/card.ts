import { z } from 'zod';

/** Alias public (/c/{alias}) : mêmes règles que PublicSlugs côté backend. */
export const ALIAS_MIN_LENGTH = 3;
export const ALIAS_MAX_LENGTH = 63;
const RESERVED_ALIASES = new Set([
  'admin',
  'api',
  'app',
  'assets',
  'auth',
  'c',
  'card',
  'cards',
  'contact',
  'dashboard',
  'docs',
  'help',
  'kayconect',
  'login',
  'logout',
  'me',
  'nfc',
  'org',
  'organization',
  'organizations',
  'p',
  'platform',
  'pricing',
  'privacy',
  'profile',
  'profiles',
  'qr',
  'register',
  'settings',
  'signup',
  'static',
  'support',
  'terms',
  'u',
  'user',
  'users',
  'www',
]);

/** Proposition d'alias à partir d'un nom : « Awa Diop » → « awa-diop ». */
export function suggestAlias(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, ALIAS_MAX_LENGTH);
}

/** Message d'erreur local pour un alias, ou null s'il est acceptable (sa disponibilité reste à vérifier). */
export function aliasProblem(alias: string): string | null {
  if (alias.length < ALIAS_MIN_LENGTH)
    return `L’alias doit contenir au moins ${ALIAS_MIN_LENGTH} caractères.`;
  if (alias.length > ALIAS_MAX_LENGTH)
    return `L’alias ne doit pas dépasser ${ALIAS_MAX_LENGTH} caractères.`;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(alias)) {
    return 'Utilisez uniquement des lettres minuscules sans accent, des chiffres et des tirets.';
  }
  if (RESERVED_ALIASES.has(alias)) return 'Cet alias est réservé.';
  return null;
}

const alias = z
  .string()
  .trim()
  .toLowerCase()
  .superRefine((value, ctx) => {
    const problem = value === '' ? null : aliasProblem(value);
    if (problem) ctx.addIssue({ code: 'custom', message: problem });
  });

export const cardFormSchema = z.object({
  label: z.string().trim().min(1, 'Donnez un nom à cette carte.').max(100, 'Le nom est trop long.'),
  headline: z.string().trim().max(150, 'L’accroche ne doit pas dépasser 150 caractères.'),
});
export type CardFormValues = z.infer<typeof cardFormSchema>;

export const createCardSchema = cardFormSchema
  .extend({
    profileMode: z.enum(['existing', 'new']),
    profileId: z.string(),
    firstName: z.string().trim().max(100, 'Le prénom est trop long.'),
    lastName: z.string().trim().max(100, 'Le nom est trop long.'),
    jobTitle: z.string().trim().max(150, 'La fonction est trop longue.'),
    companyName: z.string().trim().max(150, 'Le nom de l’entreprise est trop long.'),
    alias,
  })
  .superRefine((values, ctx) => {
    if (values.profileMode === 'existing' && !values.profileId) {
      ctx.addIssue({
        code: 'custom',
        path: ['profileId'],
        message: 'Choisissez le profil à afficher.',
      });
    }
    if (values.profileMode === 'new') {
      if (!values.firstName)
        ctx.addIssue({ code: 'custom', path: ['firstName'], message: 'Saisissez le prénom.' });
      if (!values.lastName)
        ctx.addIssue({ code: 'custom', path: ['lastName'], message: 'Saisissez le nom.' });
    }
  });
export type CreateCardFormInput = z.input<typeof createCardSchema>;
export type CreateCardFormValues = z.output<typeof createCardSchema>;
