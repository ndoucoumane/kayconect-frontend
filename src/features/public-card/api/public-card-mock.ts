import { countries } from '@/constants/countries';
import { applyOverrides } from '@/features/design/design-logic';
import { DEFAULT_DESIGN, DEFAULT_TEMPLATE_KEY } from '@/features/design/default-design';
import { buildVCard } from '@/lib/vcard';
import { recordDemoContactRequest } from '@/features/contacts/api/contacts-mock';
import { demoDelay, demoNow, findDemoCardByPublicId } from '@/mocks/demo-store';
import { demoTemplates } from '@/mocks/demo-templates';
import { ApiError } from '@/services/api/api-error';
import type { PublicCardService } from './public-card-service';

const isPublic = (visibility: string | undefined, fallback = 'PUBLIC') =>
  (visibility ?? fallback) === 'PUBLIC';
const digits = (phone: string) => phone.replace(/\D/g, '');

/** Page publique de DÉMONSTRATION : mêmes règles d'exposition que le backend. */
export const publicCardMock: PublicCardService = {
  async get(publicId) {
    await demoDelay(300);
    const found = findDemoCardByPublicId(publicId);
    const profile = found?.data.profiles.find((item) => item.id === found.card.profileId);
    if (!found || found.card.status !== 'ACTIVE' || profile?.status !== 'ACTIVE') {
      throw new ApiError('Carte introuvable ou indisponible.', {
        status: 404,
        code: 'CARD_NOT_FOUND',
      });
    }
    const { card } = found;
    const visibility = profile.contactVisibility ?? {};
    const phone = isPublic(visibility.phone) ? profile.phone : undefined;
    const whatsapp = isPublic(visibility.whatsapp) ? profile.whatsapp : undefined;
    const email = isPublic(visibility.email) ? profile.professionalEmail : undefined;
    const website = isPublic(visibility.website) ? profile.website : undefined;
    const stored = found.data.designs?.[card.id];
    const template = demoTemplates.find(
      (item) => item.key === (stored?.templateKey ?? DEFAULT_TEMPLATE_KEY),
    );
    const share = card.aliasUrl ?? card.permanentUrl;
    return {
      publicId: card.publicId,
      permanentUrl: card.permanentUrl,
      alias: card.alias,
      aliasUrl: card.aliasUrl,
      headline: card.headline,
      profile: {
        slug: profile.slug,
        firstName: profile.firstName,
        lastName: profile.lastName,
        fullName: `${profile.firstName} ${profile.lastName}`,
        jobTitle: profile.jobTitle,
        companyName: profile.companyName,
        industry: profile.industry,
        bio: profile.bio,
        phone,
        whatsapp,
        email,
        website,
        address:
          profile.city || profile.countryCode || profile.addressLine
            ? {
                line: isPublic(visibility.address, 'PRIVATE') ? profile.addressLine : undefined,
                city: profile.city,
                countryCode: profile.countryCode,
              }
            : undefined,
        photoUrl: profile.photo?.url,
        socialLinks: profile.socialLinks
          .filter((link) => isPublic(link.visibility))
          .map((link) => ({ platform: link.platform, url: link.url })),
        links: profile.links
          .filter((link) => isPublic(link.visibility))
          .sort((a, b) => a.position - b.position)
          .map((link) => ({
            type: link.type,
            label: link.label,
            url: link.url,
            description: link.description,
          })),
        documents: profile.documents
          .filter((document) => isPublic(document.visibility))
          .map((document) => ({
            title: document.title,
            contentType: document.contentType,
            sizeBytes: document.sizeBytes,
            url: document.url,
          })),
      },
      actions: {
        call: phone ? `tel:${phone}` : undefined,
        whatsapp: whatsapp ? `https://wa.me/${digits(whatsapp)}` : undefined,
        email: email ? `mailto:${email}` : undefined,
        website,
        vcard: `/api/v1/public/cards/${card.publicId}/vcard`,
        share,
      },
      design: {
        templateKey: template?.key ?? DEFAULT_TEMPLATE_KEY,
        templateVersion: stored?.version ?? 1,
        config: applyOverrides(template?.design ?? DEFAULT_DESIGN, stored?.overrides),
      },
    };
  },

  vcardUrl() {
    // Démonstration : pas de serveur, la fiche est produite par le navigateur.
    return null;
  },

  async vcardFile(card) {
    const { profile } = card;
    const content = buildVCard({
      firstName: profile.firstName,
      lastName: profile.lastName,
      organization: profile.companyName,
      title: profile.jobTitle,
      phone: profile.phone,
      whatsapp: profile.whatsapp,
      email: profile.email,
      website: profile.website,
      address: profile.address && {
        line: profile.address.line,
        city: profile.address.city,
        country: countries.find((item) => item.code === profile.address?.countryCode)?.name,
      },
      note: card.headline,
      cardUrl: card.actions.share,
    });
    return {
      blob: new Blob([content], { type: 'text/vcard;charset=utf-8' }),
      filename: `${profile.slug ?? 'contact'}.vcf`,
    };
  },

  async submitContactRequest(publicId, request) {
    await demoDelay();
    const found = findDemoCardByPublicId(publicId);
    if (!found || found.card.status !== 'ACTIVE') {
      throw new ApiError('Carte introuvable ou indisponible.', {
        status: 404,
        code: 'CARD_NOT_FOUND',
      });
    }
    // Champ anti-robot rempli : réponse identique, rien n'est enregistré (comme le backend).
    if (request.website) return { message: 'Merci ! Vos coordonnées ont bien été transmises.' };
    if (!request.consent) {
      throw new ApiError('Votre accord est nécessaire pour transmettre vos coordonnées.', {
        status: 422,
        code: 'CONSENT_REQUIRED',
      });
    }
    if (!request.email && !request.phone) {
      throw new ApiError('Un email ou un téléphone est requis.', {
        status: 422,
        code: 'CONTACT_UNREACHABLE',
      });
    }
    const now = demoNow();
    found.data.contacts ??= [];
    recordDemoContactRequest(found.data.contacts, {
      contact: {
        id: crypto.randomUUID(),
        firstName: request.firstName,
        lastName: request.lastName,
        company: request.company,
        jobTitle: request.jobTitle,
        email: request.email,
        phone: request.phone,
        category: 'PROSPECT',
        leadStatus: 'NEW',
        source: 'CARD_FORM',
        tags: [],
        consent: {
          given: true,
          givenAt: now,
          origin: 'FORM',
          textVersion: 'card-form-v1',
          marketing: request.marketingConsent,
        },
        createdAt: now,
      },
      message: request.message,
      sourceCardId: found.card.id,
      notes: [],
      interactions: [],
      reminders: [],
    });
    return { message: 'Merci ! Vos coordonnées ont bien été transmises.' };
  },

  async report() {
    // Démonstration : aucune mesure d'audience n'est envoyée.
  },
};
