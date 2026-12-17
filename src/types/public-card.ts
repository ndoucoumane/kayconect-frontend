import type { DesignConfig } from './design';

/** Page publique d'une carte (backend : publicpage.web.PublicCardPageResponse) : informations publiques uniquement. */
export type PublicCard = {
  publicId: string;
  permanentUrl: string;
  alias?: string | undefined;
  aliasUrl?: string | undefined;
  headline?: string | undefined;
  profile: {
    slug?: string | undefined;
    firstName: string;
    lastName: string;
    fullName: string;
    jobTitle?: string | undefined;
    companyName?: string | undefined;
    industry?: string | undefined;
    bio?: string | undefined;
    phone?: string | undefined;
    whatsapp?: string | undefined;
    email?: string | undefined;
    website?: string | undefined;
    address?:
      | { line?: string | undefined; city?: string | undefined; countryCode?: string | undefined }
      | undefined;
    photoUrl?: string | undefined;
    socialLinks: { platform: string; url: string }[];
    links: { type: string; label: string; url: string; description?: string | undefined }[];
    documents: {
      title?: string | undefined;
      contentType: string;
      sizeBytes: number;
      url: string;
    }[];
  };
  actions: {
    call?: string | undefined;
    whatsapp?: string | undefined;
    email?: string | undefined;
    website?: string | undefined;
    /** Chemin de téléchargement de la fiche contact (.vcf), relatif à l'API. */
    vcard?: string | undefined;
    /** URL à partager. */
    share?: string | undefined;
  };
  design?: { templateKey: string; templateVersion: number; config: DesignConfig } | undefined;
  organization?:
    { name: string; logoUrl?: string | undefined; brandColor?: string | undefined } | undefined;
};

/** Actions du visiteur signalées par le navigateur (scans, consultations et vCard sont mesurés par le serveur). */
export type PublicEventType =
  'PHONE_CLICK' | 'WHATSAPP_CLICK' | 'EMAIL_CLICK' | 'WEBSITE_CLICK' | 'SHARE';
