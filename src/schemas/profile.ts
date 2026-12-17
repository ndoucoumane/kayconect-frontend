import { z } from 'zod';
import { editableSocialPlatforms, matchesDomain } from '@/constants/social-platforms';

/** Champ texte facultatif : espaces retirés, chaîne vide acceptée (= champ effacé). */
const optionalText = (max: number, label: string) =>
  z.string().trim().max(max, `${label} ne doit pas dépasser ${max} caractères.`);

const optionalPhone = (label: string) =>
  z
    .string()
    .trim()
    .transform((value) => value.replace(/[\s.-]/g, ''))
    .refine((value) => value === '' || /^\+[1-9]\d{6,14}$/.test(value), {
      message: `${label} : saisissez le numéro au format international, par exemple +221 77 123 45 67.`,
    });

/** URL http(s) facultative ; « www.site.sn » est complété en « https://www.site.sn ». */
export const optionalUrl = (label: string, max = 255) =>
  z
    .string()
    .trim()
    .transform((value) => (value && !/^https?:\/\//i.test(value) ? `https://${value}` : value))
    .refine((value) => value === '' || /^https?:\/\/[^\s.]+\.\S+$/.test(value), {
      message: `${label} : saisissez une adresse web valide, par exemple https://www.votre-site.sn.`,
    })
    .refine((value) => value.length <= max, { message: `${label} est trop long.` });

const visibility = z.enum(['PUBLIC', 'PRIVATE']);

export const profileFormSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, 'Saisissez votre prénom.')
    .max(100, 'Le prénom est trop long.'),
  lastName: z.string().trim().min(1, 'Saisissez votre nom.').max(100, 'Le nom est trop long.'),
  jobTitle: optionalText(150, 'La fonction'),
  companyName: optionalText(150, 'Le nom de l’entreprise'),
  industry: optionalText(100, 'Le secteur'),
  bio: optionalText(2000, 'La description'),
  phone: optionalPhone('Téléphone'),
  whatsapp: optionalPhone('WhatsApp'),
  professionalEmail: z
    .string()
    .trim()
    .max(254, 'L’adresse email est trop longue.')
    .refine((value) => value === '' || z.email().safeParse(value).success, {
      message: 'Saisissez une adresse email valide, par exemple nom@entreprise.sn.',
    }),
  website: optionalUrl('Site web'),
  addressLine: optionalText(255, 'L’adresse'),
  city: optionalText(100, 'La ville'),
  countryCode: z
    .string()
    .trim()
    .regex(/^([A-Z]{2})?$/, 'Pays invalide.'),
  contactVisibility: z.object({
    phone: visibility,
    whatsapp: visibility,
    email: visibility,
    website: visibility,
    address: visibility,
  }),
  socialLinks: z
    .array(
      z.object({
        platform: z.enum([
          'LINKEDIN',
          'X',
          'FACEBOOK',
          'INSTAGRAM',
          'TIKTOK',
          'YOUTUBE',
          'GITHUB',
          'BEHANCE',
          'OTHER',
        ]),
        url: optionalUrl('Lien', 512),
        visibility,
      }),
    )
    .superRefine((links, ctx) => {
      links.forEach((link, index) => {
        const meta = editableSocialPlatforms.find((item) => item.platform === link.platform);
        if (link.url && meta && !matchesDomain(link.url, meta.domains)) {
          ctx.addIssue({
            code: 'custom',
            path: [index, 'url'],
            message: `Ce lien doit pointer vers ${meta.domains[0]}.`,
          });
        }
      });
    }),
});
export type ProfileFormInput = z.input<typeof profileFormSchema>;
export type ProfileFormValues = z.output<typeof profileFormSchema>;

export const profileLinkFormSchema = z.object({
  type: z.enum(['LINK', 'PORTFOLIO']),
  label: z.string().trim().min(1, 'Donnez un titre à ce lien.').max(100, 'Le titre est trop long.'),
  url: optionalUrl('Adresse', 512).refine((value) => value !== '', {
    message: 'Saisissez l’adresse du lien.',
  }),
  description: optionalText(500, 'La description'),
  visibility,
});
export type ProfileLinkFormInput = z.input<typeof profileLinkFormSchema>;
export type ProfileLinkFormValues = z.output<typeof profileLinkFormSchema>;
