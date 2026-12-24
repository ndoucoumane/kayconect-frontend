export const brand = {
  name: 'ElysCard',
  tagline: 'Le contact devient connexion.',
} as const;

/** Coordonnées officielles de ElysCard (page Contact, pied de page, mentions légales). */
export const contactDetails = {
  /** Format international (liens tel: et WhatsApp). */
  phone: '+221771285612',
  phoneDisplay: '+221 77 128 56 12',
  email: 'contact@elyscard.com',
  /** Paiements, factures et remboursements (adresse du vendeur sur les factures). */
  billingEmail: 'facturation@elyscard.com',
  address: 'Mermoz Sacré-Cœur, Dakar, Sénégal',
  whatsappUrl: 'https://wa.me/221771285612',
} as const;

/** Immatriculation de l'éditeur (mentions légales). */
export const legalIdentity = {
  /** Lettre « A » du numéro RCCM : immatriculation d'une personne physique. */
  legalForm: 'Entreprise individuelle',
  /** Identifiant fiscal. */
  ninea: '010455576',
  /** Registre du commerce et du crédit mobilier. */
  rccm: 'SN KLK 2023 A 2868',
} as const;
