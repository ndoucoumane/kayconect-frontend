import { contactDetails, legalIdentity } from '@/constants/brand';

/** Bloc de texte : paragraphe, ou liste à puces. */
export type LegalBlock = string | { list: string[] };
export type LegalSection = { id: string; title: string; blocks: LegalBlock[] };
export type LegalDocument = {
  title: string;
  description: string;
  updatedAt: string;
  intro: string;
  sections: LegalSection[];
};

const UPDATED_AT = '2026-12-19';
const contact = `${contactDetails.email}, ${contactDetails.phoneDisplay}, ${contactDetails.address}`;

export const legalNotice: LegalDocument = {
  title: 'Mentions légales',
  description: 'Éditeur, hébergement et propriété intellectuelle du service ElysCard.',
  updatedAt: UPDATED_AT,
  intro:
    'Les présentes mentions identifient l’éditeur du site et de l’application ElysCard, accessibles depuis ce domaine.',
  sections: [
    {
      id: 'editeur',
      title: 'Éditeur',
      blocks: [
        {
          list: [
            'Service : ElysCard, carte de visite numérique professionnelle.',
            `Forme juridique : ${legalIdentity.legalForm}.`,
            `NINEA : ${legalIdentity.ninea}.`,
            `RCCM : ${legalIdentity.rccm}.`,
            'Responsable de la publication : Mor Ndao.',
            `Adresse : ${contactDetails.address}.`,
            `Téléphone : ${contactDetails.phoneDisplay}.`,
            `Email : ${contactDetails.email}.`,
          ],
        },
      ],
    },
    {
      id: 'hebergement',
      title: 'Hébergement',
      blocks: [
        'Le site, l’application et les fichiers des utilisateurs (photos, documents) sont hébergés par des prestataires techniques professionnels choisis par l’éditeur. Leurs coordonnées sont communiquées sur simple demande adressée à l’éditeur.',
      ],
    },
    {
      id: 'propriete',
      title: 'Propriété intellectuelle',
      blocks: [
        'La marque ElysCard, le logo, la charte graphique, les textes, les illustrations et le code du service sont protégés. Toute reproduction ou réutilisation sans autorisation écrite de l’éditeur est interdite.',
        'Les contenus publiés par les utilisateurs sur leurs cartes (nom, photo, logo, textes, documents) restent leur propriété ; ils en garantissent les droits.',
      ],
    },
    {
      id: 'donnees',
      title: 'Données personnelles',
      blocks: [
        'Le traitement des données personnelles est décrit dans la politique de confidentialité, conformément à la loi n° 2008-12 du 25 janvier 2008 sur la protection des données à caractère personnel.',
      ],
    },
    {
      id: 'droit',
      title: 'Droit applicable',
      blocks: [
        'Les présentes mentions sont régies par le droit sénégalais. Tout litige relève des juridictions compétentes de Dakar, sous réserve des règles impératives applicables.',
        `Contact : ${contact}.`,
      ],
    },
  ],
};

export const privacyPolicy: LegalDocument = {
  title: 'Politique de confidentialité',
  description:
    'Données collectées par ElysCard, finalités, durées de conservation, destinataires et droits des personnes.',
  updatedAt: UPDATED_AT,
  intro:
    'ElysCard permet de créer, partager et gérer des cartes de visite numériques. Cette politique explique quelles données sont traitées, pourquoi, pendant combien de temps et comment exercer vos droits, conformément à la loi sénégalaise n° 2008-12 du 25 janvier 2008 sur la protection des données à caractère personnel.',
  sections: [
    {
      id: 'responsable',
      title: 'Responsable du traitement',
      blocks: [
        `Le responsable du traitement est l’éditeur de ElysCard (voir les mentions légales). Pour toute question : ${contact}.`,
      ],
    },
    {
      id: 'donnees',
      title: 'Données traitées',
      blocks: [
        {
          list: [
            'Compte : prénom, nom, adresse email, téléphone (facultatif), mot de passe (conservé uniquement sous forme chiffrée irréversible), langue, dates de création et de modification.',
            'Cartes et profils : les informations que vous choisissez de publier (photo, fonction, entreprise, coordonnées, réseaux, liens, documents) et leur visibilité, réglable champ par champ.',
            'Contacts : les personnes que vous enregistrez, et celles qui vous laissent leurs coordonnées depuis votre carte, avec leur consentement explicite et sa date ; vos notes, échanges et rappels.',
            'Statistiques : consultations, scans (QR Code, NFC, lien) et clics sur votre carte publique. L’adresse IP des visiteurs n’est jamais enregistrée : elle sert seulement à calculer une empreinte pseudonyme, renouvelée chaque jour, qui permet de compter les visiteurs uniques et d’écarter les doublons et les robots. Le pays est déduit par notre infrastructure.',
            'Sécurité : pour chaque appareil connecté, l’adresse IP, le navigateur et les dates d’utilisation de la session, consultables dans vos paramètres.',
            'Abonnements et commandes : offre, commandes, montants, références de règlement, factures, adresse de livraison des cartes physiques, puces NFC associées.',
          ],
        },
      ],
    },
    {
      id: 'finalites',
      title: 'Finalités et bases légales',
      blocks: [
        {
          list: [
            'Fournir le service (compte, cartes, partage, contacts, statistiques) : exécution du contrat.',
            'Recevoir les coordonnées d’un visiteur via votre carte : consentement du visiteur, recueilli dans le formulaire.',
            'Envoyer les emails nécessaires (confirmation d’adresse, réinitialisation du mot de passe, nouveau contact, abonnement) : exécution du contrat.',
            'Facturer et tenir la comptabilité : obligation légale.',
            'Sécuriser le service (sessions, prévention des abus) : intérêt légitime.',
          ],
        },
        'ElysCard ne vend pas vos données et ne les utilise pas à des fins publicitaires.',
      ],
    },
    {
      id: 'destinataires',
      title: 'Destinataires',
      blocks: [
        {
          list: [
            'Les visiteurs de votre carte publique voient uniquement les informations que vous avez rendues publiques.',
            'Dans une organisation, les responsables habilités accèdent aux cartes, contacts et statistiques de l’entreprise selon leurs permissions.',
            'Les prestataires techniques de ElysCard (hébergement, stockage de fichiers, envoi d’emails, règlement) traitent les données pour son compte, sous engagement de confidentialité.',
            'Les autorités, sur demande fondée sur une obligation légale.',
          ],
        },
      ],
    },
    {
      id: 'conservation',
      title: 'Durées de conservation',
      blocks: [
        {
          list: [
            'Compte, cartes et contacts : tant que le compte est actif, puis suppression à la clôture, sauf obligation légale.',
            'Contact effacé à la demande : le contact, ses notes, son historique et les rappels sont supprimés définitivement.',
            'Statistiques détaillées : 13 mois ; seuls des totaux quotidiens anonymes sont conservés au-delà.',
            'Contenu des emails envoyés : 90 jours (objet et date conservés pour le suivi).',
            'Session d’un appareil : 30 jours sans activité, ou jusqu’à la déconnexion.',
            'Factures : durée imposée par la réglementation comptable et fiscale.',
          ],
        },
      ],
    },
    {
      id: 'securite',
      title: 'Sécurité',
      blocks: [
        'Les échanges sont chiffrés (HTTPS), les mots de passe sont stockés sous forme chiffrée irréversible, les sessions expirent et peuvent être fermées à distance, et l’accès aux données est limité aux personnes habilitées.',
      ],
    },
    {
      id: 'navigateur',
      title: 'Stockage dans le navigateur',
      blocks: [
        'ElysCard n’utilise pas de cookie publicitaire ni de traceur tiers. Le navigateur conserve uniquement ce qui est nécessaire au fonctionnement : le jeton de session (si vous choisissez « Rester connecté ») et quelques préférences d’affichage.',
      ],
    },
    {
      id: 'droits',
      title: 'Vos droits',
      blocks: [
        'Vous disposez d’un droit d’accès, de rectification, d’opposition et de suppression de vos données. Vous pouvez modifier vos informations depuis votre espace (paramètres, cartes, contacts) et effacer un contact à tout moment.',
        `Pour toute autre demande, dont la clôture de votre compte, écrivez à ${contactDetails.email}. Une réponse vous est apportée dans un délai raisonnable, après vérification de votre identité.`,
        'Vous pouvez également introduire une réclamation auprès de la Commission de Protection des Données Personnelles (CDP) du Sénégal.',
      ],
    },
    {
      id: 'modifications',
      title: 'Modifications',
      blocks: [
        'Cette politique peut évoluer avec le service. La date de mise à jour figure en tête de page ; en cas de changement important, les utilisateurs sont informés par email ou dans leur espace.',
      ],
    },
  ],
};

export const termsOfService: LegalDocument = {
  title: 'Conditions générales d’utilisation et de vente',
  description: 'Règles d’utilisation du service ElysCard, des abonnements et des cartes physiques.',
  updatedAt: UPDATED_AT,
  intro:
    'Les présentes conditions encadrent l’utilisation de ElysCard et l’achat de ses offres et cartes physiques. En créant un compte, vous les acceptez.',
  sections: [
    {
      id: 'service',
      title: 'Le service',
      blocks: [
        'ElysCard permet de créer des cartes de visite numériques, de les partager par lien, QR Code ou puce NFC, de recevoir et d’organiser des contacts professionnels et de suivre l’activité de ses cartes. Les fonctionnalités et limites dépendent de l’offre souscrite, décrite sur la page Tarifs.',
      ],
    },
    {
      id: 'compte',
      title: 'Compte',
      blocks: [
        {
          list: [
            'Vous fournissez des informations exactes et confirmez votre adresse email.',
            'Vous êtes responsable de la confidentialité de votre mot de passe et de l’activité de votre compte ; signalez sans délai toute utilisation non autorisée.',
            'Un compte est personnel. Dans une organisation, les rôles et permissions sont attribués par ses responsables.',
          ],
        },
      ],
    },
    {
      id: 'contenus',
      title: 'Contenus publiés',
      blocks: [
        'Vous êtes seul responsable des informations, images et documents publiés sur vos cartes. Ils doivent être exacts, licites et ne porter atteinte aux droits de personne.',
        'Sont notamment interdits : l’usurpation d’identité, les contenus trompeurs, illicites, haineux ou contrefaisants, et la collecte de coordonnées sans le consentement des personnes. ElysCard peut suspendre une carte ou un compte qui enfreint ces règles.',
      ],
    },
    {
      id: 'contacts',
      title: 'Contacts et données de tiers',
      blocks: [
        'Lorsque vous enregistrez un contact, vous déclarez disposer de son accord ou d’un motif légitime. Les coordonnées laissées par un visiteur depuis votre carte ne sont transmises qu’avec son consentement. Vous respectez leurs demandes d’accès et d’effacement.',
      ],
    },
    {
      id: 'offres',
      title: 'Offres, essai et paiement',
      blocks: [
        {
          list: [
            'L’offre Gratuit est sans limite de durée, dans les limites indiquées sur la page Tarifs.',
            'Les offres payantes peuvent s’essayer gratuitement une fois, avant tout abonnement ; l’essai prend fin à son échéance, sans prélèvement automatique.',
            `Les prix sont indiqués en francs CFA (XOF). Une commande donne une référence et des consignes de règlement ; l’offre est activée à la confirmation du paiement et une facture est émise. Questions de paiement, de facture ou de remboursement : ${contactDetails.billingEmail}.`,
            'Une commande non réglée dans le délai indiqué expire automatiquement.',
          ],
        },
      ],
    },
    {
      id: 'resiliation',
      title: 'Durée et résiliation',
      blocks: [
        'Un abonnement couvre la période payée (mois ou année). Vous pouvez le résilier à tout moment depuis votre espace : il reste actif jusqu’à l’échéance, puis l’offre Gratuit s’applique. La résiliation peut être annulée avant l’échéance. Les sommes versées pour une période commencée ne sont pas remboursées, sauf disposition légale contraire.',
      ],
    },
    {
      id: 'cartes-physiques',
      title: 'Cartes physiques',
      blocks: [
        {
          list: [
            'Les cartes physiques sont réglées d’avance ; leur fabrication commence à la confirmation du paiement.',
            'Elles portent le lien permanent de la carte numérique choisie : vos mises à jour ne demandent pas de réimpression.',
            'Livraison au forfait de la zone choisie, ou retrait gratuit au point ElysCard. Une commande non réglée peut être annulée depuis votre espace.',
            'Toute carte défectueuse doit être signalée à réception ; elle est remplacée après vérification.',
          ],
        },
      ],
    },
    {
      id: 'disponibilite',
      title: 'Disponibilité et responsabilité',
      blocks: [
        'ElysCard met en œuvre les moyens raisonnables pour assurer la disponibilité et la sécurité du service, sans garantir une disponibilité ininterrompue (maintenance, incidents). Sa responsabilité ne peut être engagée pour un dommage indirect ni pour les contenus publiés par les utilisateurs.',
      ],
    },
    {
      id: 'evolution',
      title: 'Évolution des conditions',
      blocks: [
        'Ces conditions peuvent être modifiées. Les utilisateurs sont informés des changements importants ; la poursuite de l’utilisation vaut acceptation.',
      ],
    },
    {
      id: 'droit',
      title: 'Droit applicable et litiges',
      blocks: [
        `Les présentes conditions sont régies par le droit sénégalais. En cas de difficulté, contactez d’abord ElysCard (${contactDetails.email}) pour une solution amiable ; à défaut, les juridictions compétentes de Dakar sont saisies.`,
      ],
    },
  ],
};
