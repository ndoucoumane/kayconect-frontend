import { z } from 'zod';

import {
  checkPassword,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  type PasswordCheck,
} from '@/lib/password-policy';

export { checkPassword, PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH, type PasswordCheck };

const email = z
  .string()
  .trim()
  .min(1, 'Saisissez votre adresse email.')
  .max(254, 'L’adresse email est trop longue.')
  .pipe(z.email('Saisissez une adresse email valide, par exemple nom@entreprise.sn.'));

const newPassword = z
  .string()
  .min(
    PASSWORD_MIN_LENGTH,
    `Le mot de passe doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères.`,
  )
  .max(
    PASSWORD_MAX_LENGTH,
    `Le mot de passe ne doit pas dépasser ${PASSWORD_MAX_LENGTH} caractères.`,
  );

/** Ajoute les règles de la politique de mot de passe qui dépendent de l'email. */
function refinePassword(password: string, emailValue: string, ctx: z.RefinementCtx, path: string) {
  const failed = checkPassword(password, emailValue).find(
    (check) => !check.ok && check.id !== 'length',
  );
  if (failed) {
    const messages: Record<PasswordCheck['id'], string> = {
      length: '',
      email: 'Le mot de passe ne doit pas reprendre votre adresse email.',
      variety: 'Le mot de passe est trop répétitif.',
      common: 'Ce mot de passe est trop courant.',
    };
    ctx.addIssue({ code: 'custom', path: [path], message: messages[failed.id] });
  }
}

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Saisissez votre mot de passe.').max(PASSWORD_MAX_LENGTH),
  remember: z.boolean(),
});
export type LoginFormValues = z.infer<typeof loginSchema>;

/** Téléphone facultatif, au format international (E.164), espaces et tirets tolérés à la saisie. */
const phone = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s.-]/g, ''))
  .refine((value) => value === '' || /^\+[1-9]\d{6,14}$/.test(value), {
    message: 'Saisissez le numéro au format international, par exemple +221 77 123 45 67.',
  });

export const registerSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(1, 'Saisissez votre prénom.')
      .max(100, 'Le prénom est trop long.'),
    lastName: z.string().trim().min(1, 'Saisissez votre nom.').max(100, 'Le nom est trop long.'),
    email,
    phone,
    password: newPassword,
    acceptTerms: z.boolean().refine((value) => value, {
      message: 'Vous devez accepter les conditions générales pour créer un compte.',
    }),
  })
  .superRefine((values, ctx) => refinePassword(values.password, values.email, ctx, 'password'));
export type RegisterFormInput = z.input<typeof registerSchema>;
export type RegisterFormValues = z.output<typeof registerSchema>;

export const emailOnlySchema = z.object({ email });
export type EmailOnlyFormValues = z.infer<typeof emailOnlySchema>;

export const resetPasswordSchema = z
  .object({
    password: newPassword,
    confirmPassword: z.string().min(1, 'Confirmez votre nouveau mot de passe.'),
  })
  .superRefine((values, ctx) => {
    refinePassword(values.password, '', ctx, 'password');
    if (values.confirmPassword && values.password !== values.confirmPassword) {
      ctx.addIssue({
        code: 'custom',
        path: ['confirmPassword'],
        message: 'Les deux mots de passe ne correspondent pas.',
      });
    }
  });
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
