import { z } from 'zod';

import { checkIdentifier, suggestIdentifier } from '@/lib/public-identifier';

/** Alias public d'une carte (/c/{alias}) : règles communes des identifiants publics. */
export const suggestAlias = suggestIdentifier;

/** Message d'erreur local pour un alias, ou null s'il est acceptable (sa disponibilité reste à vérifier). */
export function aliasProblem(alias: string): string | null {
  const problem = checkIdentifier(alias);
  if (!problem) return null;
  return problem.reason === 'RESERVED'
    ? 'Cet alias est réservé.'
    : `Alias invalide : ${problem.message.charAt(0).toLowerCase()}${problem.message.slice(1)}`;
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
