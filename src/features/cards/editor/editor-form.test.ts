import { demoCards, demoProfiles } from '@/mocks/demo-data';
import type { Profile } from '@/types/profile';
import { cardEditorSchema, toEditorValues, toSocialLinks } from './editor-form';

const card = demoCards[0]!;
const profile: Profile = {
  ...demoProfiles[0]!,
  socialLinks: [
    { platform: 'LINKEDIN', url: 'https://www.linkedin.com/in/awa-diop', visibility: 'PUBLIC' },
    { platform: 'GITHUB', url: 'https://github.com/awa', visibility: 'PUBLIC' },
  ],
};

describe('editor-form', () => {
  it('prépare les six réseaux de l’éditeur et l’adresse masquée par défaut', () => {
    const values = toEditorValues(card, { ...profile, contactVisibility: undefined });
    expect(values.socialLinks.map((link) => link.platform)).toEqual([
      'LINKEDIN',
      'FACEBOOK',
      'INSTAGRAM',
      'X',
      'TIKTOK',
      'YOUTUBE',
    ]);
    expect(values.contactVisibility.address).toBe('PRIVATE');
    expect(values.contactVisibility.phone).toBe('PUBLIC');
  });

  it('conserve les réseaux que l’éditeur n’affiche pas et ignore les champs vides', () => {
    const values = cardEditorSchema.parse(toEditorValues(card, profile));
    const links = toSocialLinks(values, profile);
    expect(links.map((link) => link.platform)).toEqual(['LINKEDIN', 'GITHUB']);
  });
});
