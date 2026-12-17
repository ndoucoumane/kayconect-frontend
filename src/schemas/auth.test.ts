import { checkPassword, registerSchema, resetPasswordSchema } from './auth';

const validRegistration = {
  firstName: 'Awa',
  lastName: 'Diop',
  email: 'awa.diop@sahelconseil.sn',
  phone: '',
  password: 'Teranga-Connexion-26',
  acceptTerms: true,
};

describe('checkPassword', () => {
  it('applique les règles de la politique du backend', () => {
    const byId = (password: string, email?: string) =>
      Object.fromEntries(checkPassword(password, email).map((c) => [c.id, c.ok]));

    expect(byId('court')).toMatchObject({ length: false });
    expect(byId('awa.diop-2026!', 'awa.diop@sahelconseil.sn')).toMatchObject({ email: false });
    expect(byId('aaaaaaaaaaab')).toMatchObject({ variety: false });
    expect(byId('Azerty1234')).toMatchObject({ common: false });
    expect(Object.values(byId('Teranga-Connexion-26', 'awa@x.sn')).every(Boolean)).toBe(true);
  });
});

describe('registerSchema', () => {
  it('accepte une inscription valide et normalise le téléphone', () => {
    const result = registerSchema.parse({ ...validRegistration, phone: '+221 77 123-45 67' });
    expect(result.phone).toBe('+221771234567');
  });

  it('refuse un téléphone hors format international', () => {
    const result = registerSchema.safeParse({ ...validRegistration, phone: '77 123 45 67' });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['phone']);
  });

  it('exige l’acceptation des conditions et un mot de passe conforme', () => {
    const result = registerSchema.safeParse({
      ...validRegistration,
      acceptTerms: false,
      password: 'motdepasse123',
    });
    const paths = result.error?.issues.map((issue) => issue.path[0]);
    expect(paths).toEqual(expect.arrayContaining(['acceptTerms', 'password']));
  });
});

describe('resetPasswordSchema', () => {
  it('signale des mots de passe différents', () => {
    const result = resetPasswordSchema.safeParse({
      password: 'Teranga-Connexion-26',
      confirmPassword: 'Teranga-Connexion-27',
    });
    expect(result.error?.issues[0]?.path).toEqual(['confirmPassword']);
  });
});
