import { authService } from '@/features/auth/api';
import { DEMO_ACCOUNT } from '@/mocks/demo-accounts';
import { contactRequestSchema, contactFormSchema } from '@/schemas/contact';
import { tokenStore } from '@/services/api/token-store';
import { contactsMock } from './api/contacts-mock';

beforeEach(async () => {
  tokenStore.save(await authService.login(DEMO_ACCOUNT), true);
});

const minimal = { consentDeclared: false, marketingConsent: false };

describe('contacts (démonstration)', () => {
  it('recherche sans tenir compte des accents et combine les filtres', async () => {
    expect(
      (await contactsMock.list({ q: 'societe ivoirienne' })).content.map((c) => c.lastName),
    ).toEqual(['Ba']);
    const page = await contactsMock.list({ tag: 'Salon PME 2026', category: 'PROSPECT' });
    expect(page.content.map((c) => c.lastName).sort()).toEqual(['Sarr', 'Sow']);
    expect((await contactsMock.list()).content[0]?.lastName).toBe('Diallo');
  });

  it('applique les règles d’identité et de joignabilité du backend', async () => {
    await expect(contactsMock.create({ ...minimal, email: 'x@exemple.sn' })).rejects.toMatchObject({
      code: 'CONTACT_IDENTITY_REQUIRED',
    });
    await expect(contactsMock.create({ ...minimal, company: 'Exemple SA' })).rejects.toMatchObject({
      code: 'CONTACT_UNREACHABLE',
    });
    await expect(
      contactsMock.create({
        ...minimal,
        company: 'Exemple SA',
        phone: '+221770000000',
        tags: Array.from({ length: 21 }, (_, i) => `t${i}`),
      }),
    ).rejects.toMatchObject({ code: 'TOO_MANY_TAGS' });
  });

  it('normalise les tags comme le backend (minuscules, espaces réduits)', async () => {
    const created = await contactsMock.create({
      ...minimal,
      company: 'Bâtir Sénégal',
      phone: '+221770000001',
      tags: ['  Salon   BTP ', 'salon btp'],
    });
    expect(created.tags).toEqual(['salon btp']);
    const page = await contactsMock.list({ tag: 'Salon BTP' });
    expect(page.content.map((contact) => contact.id)).toContain(created.id);
  });

  it('enregistre un consentement déclaré puis efface le contact', async () => {
    const created = await contactsMock.create({
      company: 'Exemple SA',
      phone: '+221770000000',
      consentDeclared: true,
      marketingConsent: true,
    });
    // Comme le backend (ContactResponse) : le contact seul, sans notes ni activité.
    expect(created).not.toHaveProperty('notes');
    expect(created).toMatchObject({
      source: 'MANUAL',
      category: 'PROSPECT',
      leadStatus: 'NEW',
    });
    expect(created.consent).toMatchObject({
      given: true,
      origin: 'DECLARED',
      marketing: true,
    });
    await contactsMock.erase(created.id);
    await expect(contactsMock.get(created.id)).rejects.toMatchObject({ status: 404 });
  });

  it('liste les rappels échus non faits, les plus anciens d’abord', async () => {
    const { id } = await contactsMock.create({
      ...minimal,
      company: 'Rappel SA',
      phone: '+221770000001',
    });
    const late = await contactsMock.addReminder(id, {
      title: 'Relancer',
      dueAt: '2020-01-02T09:00:00Z',
    });
    await contactsMock.addReminder(id, { title: 'Plus tard', dueAt: '2999-01-01T09:00:00Z' });
    const older = await contactsMock.addReminder(id, {
      title: 'Appeler',
      dueAt: '2020-01-01T09:00:00Z',
    });
    const due = (await contactsMock.dueReminders()).filter((item) => item.contactId === id);
    expect(due.map((item) => item.id)).toEqual([older.id, late.id]);
    await contactsMock.setReminderDone(older.id, true);
    expect((await contactsMock.dueReminders()).map((item) => item.id)).not.toContain(older.id);
  });

  it('sépare les contacts personnels de ceux d’une organisation', async () => {
    const orgId = 'org-test';
    const created = await contactsMock.create({
      ...minimal,
      company: 'Entreprise SA',
      phone: '+221770000002',
      tags: ['Salon'],
      organizationId: orgId,
    });
    const shared = await contactsMock.list({ organizationId: orgId });
    expect(shared.content.map((c) => c.id)).toEqual([created.id]);
    expect((await contactsMock.list({ size: 100 })).content.map((c) => c.id)).not.toContain(
      created.id,
    );
    expect(await contactsMock.tags(orgId)).toEqual(['salon']);
  });

  it('exporte un CSV lisible par les tableurs et protégé contre les formules', async () => {
    await contactsMock.create({ ...minimal, company: '=HYPERLINK("x")', email: 'a@b.sn' });
    const { blob, filename } = await contactsMock.export('csv');
    const text = await blob.text();
    expect(filename).toBe('contacts-kayconnect.csv');
    // Blob.text() retire la marque d'ordre des octets : on la vérifie sur les octets bruts.
    expect([...new Uint8Array(await blob.arrayBuffer()).slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    expect(text).toContain('Prénom;Nom;Entreprise');
    expect(text).toContain(`"'=HYPERLINK(""x"")"`);
  });
});

describe('schémas de contact', () => {
  it('exige un nom ou une entreprise, et un moyen de contact', () => {
    const base = contactFormSchema.parse({
      firstName: '',
      lastName: '',
      company: 'Exemple SA',
      jobTitle: '',
      email: '',
      phone: '+221 77 000 00 00',
      website: '',
      city: '',
      countryCode: '',
      category: 'PROSPECT',
      leadStatus: 'NEW',
      metOn: '',
      metLocation: '',
      tags: [],
      consentDeclared: false,
      marketingConsent: false,
    });
    expect(base.phone).toBe('+221770000000');
  });

  it('impose le consentement dans le formulaire public', () => {
    const result = contactRequestSchema.safeParse({
      firstName: 'Awa',
      lastName: 'Diop',
      email: '',
      phone: '',
      company: '',
      jobTitle: '',
      message: '',
      consent: false,
      marketingConsent: false,
      website: '',
    });
    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual(
      expect.arrayContaining(['consent', 'email']),
    );
  });
});
