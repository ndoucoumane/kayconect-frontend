import { z } from 'zod';
import { MAX_CONTACT_TAGS, MAX_TAG_LENGTH } from '@/types/contact';
import { optionalUrl } from './profile';

const text = (max: number, label: string) =>
  z.string().trim().max(max, `${label} ne doit pas dépasser ${max} caractères.`);

const phone = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s.-]/g, ''))
  .refine((value) => value === '' || /^\+[1-9]\d{6,14}$/.test(value), {
    message: 'Saisissez le numéro au format international, par exemple +221 77 123 45 67.',
  });

const email = z
  .string()
  .trim()
  .max(254, 'L’adresse email est trop longue.')
  .refine((value) => value === '' || z.email().safeParse(value).success, {
    message: 'Saisissez une adresse email valide.',
  });

/** Règles du backend : un nom, un prénom ou une entreprise ; un email ou un téléphone. */
export const contactFormSchema = z
  .object({
    firstName: text(100, 'Le prénom'),
    lastName: text(100, 'Le nom'),
    company: text(150, 'L’entreprise'),
    jobTitle: text(150, 'La fonction'),
    email,
    phone,
    website: optionalUrl('Site web'),
    city: text(100, 'La ville'),
    countryCode: z.string().trim(),
    category: z.enum(['PROSPECT', 'CLIENT', 'PARTNER', 'SUPPLIER', 'OTHER']),
    leadStatus: z.enum(['NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'WON', 'LOST']),
    metOn: z
      .string()
      .refine((value) => value === '' || value <= new Date().toISOString().slice(0, 10), {
        message: 'La date de rencontre ne peut pas être dans le futur.',
      }),
    metLocation: text(150, 'Le lieu'),
    tags: z
      .array(
        z
          .string()
          .trim()
          .min(1)
          .max(MAX_TAG_LENGTH, `Un tag fait ${MAX_TAG_LENGTH} caractères au plus.`),
      )
      .max(MAX_CONTACT_TAGS, `${MAX_CONTACT_TAGS} tags au maximum.`),
    consentDeclared: z.boolean(),
    marketingConsent: z.boolean(),
  })
  .superRefine((values, ctx) => {
    if (!values.firstName && !values.lastName && !values.company) {
      ctx.addIssue({
        code: 'custom',
        path: ['lastName'],
        message: 'Indiquez au moins un nom ou une entreprise.',
      });
    }
    if (!values.email && !values.phone) {
      ctx.addIssue({
        code: 'custom',
        path: ['email'],
        message: 'Indiquez au moins un email ou un téléphone.',
      });
    }
  });
export type ContactFormInput = z.input<typeof contactFormSchema>;
export type ContactFormValues = z.output<typeof contactFormSchema>;

/** Formulaire public « Laisser mes coordonnées » (backend : PublicContactRequest). */
export const contactRequestSchema = z
  .object({
    firstName: z.string().trim().min(1, 'Saisissez votre prénom.').max(100),
    lastName: z.string().trim().min(1, 'Saisissez votre nom.').max(100),
    email,
    phone,
    company: text(150, 'L’entreprise'),
    jobTitle: text(150, 'La fonction'),
    message: text(1000, 'Le message'),
    consent: z.boolean().refine((value) => value, {
      message: 'Votre accord est nécessaire pour transmettre vos coordonnées.',
    }),
    marketingConsent: z.boolean(),
    /** Champ anti-robot, invisible pour les personnes. */
    website: z.string(),
  })
  .superRefine((values, ctx) => {
    if (!values.email && !values.phone) {
      ctx.addIssue({
        code: 'custom',
        path: ['email'],
        message: 'Indiquez un email ou un téléphone pour être recontacté.',
      });
    }
  });
export type ContactRequestFormInput = z.input<typeof contactRequestSchema>;
export type ContactRequestFormValues = z.output<typeof contactRequestSchema>;
