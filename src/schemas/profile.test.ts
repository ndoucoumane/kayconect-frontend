import { profileFormSchema, profileLinkFormSchema } from './profile';

const base = {
  firstName: 'Awa',
  lastName: 'Diop',
  jobTitle: '',
  companyName: '',
  industry: '',
  bio: '',
  phone: '',
  whatsapp: '',
  professionalEmail: '',
  website: '',
  addressLine: '',
  city: '',
  countryCode: '',
  contactVisibility: {
    phone: 'PUBLIC',
    whatsapp: 'PUBLIC',
    email: 'PUBLIC',
    website: 'PUBLIC',
    address: 'PRIVATE',
  },
  socialLinks: [] as { platform: 'LINKEDIN'; url: string; visibility: 'PUBLIC' }[],
} as const;

describe('profileFormSchema', () => {
  it('normalise le téléphone et complète l’adresse du site', () => {
    const result = profileFormSchema.parse({
      ...base,
      phone: '+221 77 123-45 67',
      website: 'www.sahelconseil.sn',
    });
    expect(result.phone).toBe('+221771234567');
    expect(result.website).toBe('https://www.sahelconseil.sn');
  });

  it('refuse un lien qui ne correspond pas au réseau choisi', () => {
    const result = profileFormSchema.safeParse({
      ...base,
      socialLinks: [
        { platform: 'LINKEDIN', url: 'https://facebook.com/awa', visibility: 'PUBLIC' },
      ],
    });
    expect(result.error?.issues[0]?.path).toEqual(['socialLinks', 0, 'url']);
    expect(result.error?.issues[0]?.message).toMatch(/linkedin\.com/);
  });

  it('accepte un sous-domaine du réseau et un réseau vide', () => {
    expect(
      profileFormSchema.safeParse({
        ...base,
        socialLinks: [
          { platform: 'LINKEDIN', url: 'https://sn.linkedin.com/in/awa', visibility: 'PUBLIC' },
          { platform: 'LINKEDIN', url: '', visibility: 'PUBLIC' },
        ],
      }).success,
    ).toBe(true);
  });

  it('signale un email et un numéro invalides', () => {
    const result = profileFormSchema.safeParse({
      ...base,
      professionalEmail: 'awa@',
      whatsapp: '771234567',
    });
    const paths = result.error?.issues.map((issue) => issue.path[0]);
    expect(paths).toEqual(expect.arrayContaining(['professionalEmail', 'whatsapp']));
  });
});

describe('profileLinkFormSchema', () => {
  it('exige un titre et une adresse', () => {
    const result = profileLinkFormSchema.safeParse({
      type: 'LINK',
      label: '',
      url: '',
      description: '',
      visibility: 'PUBLIC',
    });
    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual(['label', 'url']);
  });
});
