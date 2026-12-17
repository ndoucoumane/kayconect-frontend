import { buildVCard } from './vcard';

describe('buildVCard', () => {
  it('produit une vCard 3.0 avec les informations fournies', () => {
    const vcard = buildVCard({
      firstName: 'Awa',
      lastName: 'Diop',
      organization: 'Sahel Conseil',
      title: 'Directrice commerciale',
      phone: '+221771234567',
      email: 'awa.diop@sahelconseil.sn',
      website: 'https://sahelconseil.sn',
      address: { city: 'Dakar', country: 'Sénégal' },
    });
    const lines = vcard.trimEnd().split('\r\n');
    expect(lines[0]).toBe('BEGIN:VCARD');
    expect(lines).toContain('VERSION:3.0');
    expect(lines).toContain('N:Diop;Awa;;;');
    expect(lines).toContain('FN:Awa Diop');
    expect(lines).toContain('TEL;TYPE=CELL,VOICE:+221771234567');
    expect(lines).toContain('ADR;TYPE=WORK:;;;Dakar;;;Sénégal');
    expect(lines.at(-1)).toBe('END:VCARD');
  });

  it('échappe les séparateurs du format', () => {
    const vcard = buildVCard({
      firstName: 'Awa',
      lastName: 'Diop',
      organization: 'Diop; Fils, et Cie',
    });
    expect(vcard).toContain('ORG:Diop\\; Fils\\, et Cie');
  });

  it('replie les lignes trop longues', () => {
    const vcard = buildVCard({ firstName: 'Awa', lastName: 'Diop', note: 'x'.repeat(200) });
    for (const line of vcard.split('\r\n'))
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  });
});
