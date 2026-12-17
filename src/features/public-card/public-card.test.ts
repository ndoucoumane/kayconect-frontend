import { publicCardMock } from './api/public-card-mock';

describe('page publique (démonstration)', () => {
  it('n’expose que les informations publiques d’une carte active', async () => {
    const card = await publicCardMock.get('k7Qm2xPa');
    expect(card.profile.fullName).toBe('Awa Diop');
    expect(card.actions).toMatchObject({
      call: 'tel:+221771234567',
      whatsapp: 'https://wa.me/221771234567',
      email: 'mailto:awa.diop@sahelconseil.sn',
    });
    // Adresse postale masquée par défaut : seules la ville et le pays sont publiés.
    expect(card.profile.address).toEqual({ line: undefined, city: 'Dakar', countryCode: 'SN' });
    expect(card.design?.config.layout).toBe('CLASSIC');
  });

  it('refuse les cartes en brouillon, suspendues, archivées ou inconnues', async () => {
    for (const publicId of ['R4vN8sLe', 'Hb2Tz9Wc', 'Pw6Jd3Yu', 'inconnu']) {
      await expect(publicCardMock.get(publicId)).rejects.toMatchObject({ status: 404 });
    }
  });

  it('produit la fiche contact au nom de l’identifiant du profil', async () => {
    const card = await publicCardMock.get('k7Qm2xPa');
    const { blob, filename } = await publicCardMock.vcardFile(card);
    expect(filename).toBe('awa-diop.vcf');
    const text = await blob.text();
    expect(text).toContain('FN:Awa Diop');
    expect(text).toContain('ORG:Sahel Conseil');
    expect(text).not.toContain('Rue Carnot');
  });
});
