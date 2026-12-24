import {
  BarChart3,
  CreditCard,
  IdCard,
  Nfc,
  Palette,
  Share2,
  ShieldCheck,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { contactDetails } from '@/constants/brand';

export type HelpArticle = { id: string; question: string; answer: string[] };
export type HelpTopic = { id: string; title: string; icon: LucideIcon; articles: HelpArticle[] };

/** Guides du centre d'aide : chaque réponse décrit les écrans réels de l'application. */
export const helpTopics: HelpTopic[] = [
  {
    id: 'demarrer',
    title: 'Démarrer',
    icon: IdCard,
    articles: [
      {
        id: 'creer-compte',
        question: 'Comment créer mon compte ?',
        answer: [
          'Cliquez sur « Créer ma carte », renseignez votre prénom, votre nom, votre email et un mot de passe d’au moins 10 caractères, puis acceptez les conditions.',
          'Un email de confirmation vous est envoyé : ouvrez le lien pour activer votre compte. Sans email reçu, vérifiez vos courriers indésirables ou demandez un nouvel envoi depuis votre espace.',
        ],
      },
      {
        id: 'premiere-carte',
        question: 'Comment créer ma première carte ?',
        answer: [
          'Dans votre espace, choisissez « Créer une carte ». Indiquez le profil (vos informations professionnelles), un nom de carte et, si vous le souhaitez, un alias qui donne un lien court du type /c/votre-nom.',
          'La carte est créée en brouillon et s’ouvre dans l’éditeur : complétez vos coordonnées, réseaux et liens, puis cliquez sur « Publier » pour la rendre accessible.',
        ],
      },
      {
        id: 'brouillon',
        question: 'Quelle différence entre brouillon, active et suspendue ?',
        answer: [
          'Un brouillon n’est visible que par vous. Une carte active est accessible par son lien, son QR Code et ses puces NFC. Une carte suspendue est temporairement inaccessible et peut être réactivée ; une carte archivée est retirée définitivement.',
        ],
      },
    ],
  },
  {
    id: 'personnaliser',
    title: 'Personnaliser ma carte',
    icon: Palette,
    articles: [
      {
        id: 'editeur',
        question: 'Comment modifier les informations de ma carte ?',
        answer: [
          'Depuis « Mes cartes », ouvrez « Modifier ». L’aperçu se met à jour pendant la saisie. Pour chaque coordonnée, choisissez si elle apparaît sur la carte publique (l’adresse est masquée par défaut), puis enregistrez.',
          'Vos modifications sont visibles immédiatement par tous ceux qui ont déjà votre lien ou votre QR Code.',
        ],
      },
      {
        id: 'design',
        question: 'Comment changer le design ?',
        answer: [
          'Ouvrez le Design Studio d’une carte : choisissez un modèle, puis ajustez couleurs, polices, boutons, disposition et ordre des sections. Le studio vérifie la lisibilité des couleurs avant l’enregistrement.',
          'Les modèles premium sont inclus dans les offres Pro et Business ; ils peuvent être essayés dans le studio avec l’offre Gratuit.',
        ],
      },
      {
        id: 'portfolio',
        question: 'Puis-je ajouter un portfolio ou des documents ?',
        answer: [
          'Oui, dans la section « Portfolio et ressources » de l’éditeur : ajoutez des liens (site, réalisations, prise de rendez-vous) et des documents PDF, comme une plaquette ou un catalogue.',
        ],
      },
    ],
  },
  {
    id: 'partager',
    title: 'Partager',
    icon: Share2,
    articles: [
      {
        id: 'lien-qr',
        question: 'Comment partager ma carte ?',
        answer: [
          'Chaque carte publiée a un lien permanent et un QR Code. Envoyez le lien par WhatsApp, SMS ou email, ou faites scanner le QR Code : il ouvre votre carte sans application à installer.',
        ],
      },
      {
        id: 'qr-telecharger',
        question: 'Comment télécharger mon QR Code ?',
        answer: [
          'Depuis « Mes cartes », ouvrez « QR Code » : téléchargez-le en PNG (jusqu’à 2 048 pixels) pour vos documents ou en SVG pour l’impression. Vous pouvez en changer les couleurs : l’adresse encodée ne change jamais, les QR Codes déjà imprimés restent valables.',
        ],
      },
      {
        id: 'enregistrer-contact',
        question: 'Comment mes interlocuteurs enregistrent-ils mes coordonnées ?',
        answer: [
          'Sur votre carte, le bouton « Ajouter aux contacts » télécharge une fiche vCard qui s’ouvre directement dans le répertoire de leur téléphone, iPhone comme Android.',
        ],
      },
    ],
  },
  {
    id: 'contacts',
    title: 'Contacts',
    icon: Users,
    articles: [
      {
        id: 'recevoir',
        question: 'Comment recevoir les coordonnées de mes visiteurs ?',
        answer: [
          'Le bouton « Laisser mes coordonnées » de votre carte permet à un visiteur de vous transmettre les siennes, avec son consentement. Vous recevez un email et le contact apparaît dans votre espace, rubrique « Contacts ».',
        ],
      },
      {
        id: 'organiser',
        question: 'Comment organiser mes contacts ?',
        answer: [
          'Ajoutez des contacts rencontrés, classez-les par tags, catégorie et étape de suivi, notez vos échanges et programmez des rappels. La recherche et les filtres sont conservés dans l’adresse de la page.',
          'Exportez vos contacts en CSV (pour un tableur) ou en vCard (pour un carnet d’adresses).',
        ],
      },
      {
        id: 'effacer',
        question: 'Un contact me demande d’effacer ses données',
        answer: [
          'Ouvrez sa fiche et choisissez « Effacer définitivement » : le contact, ses notes, son historique et vos rappels sont supprimés.',
        ],
      },
    ],
  },
  {
    id: 'statistiques',
    title: 'Statistiques',
    icon: BarChart3,
    articles: [
      {
        id: 'mesures',
        question: 'Que mesurent les statistiques ?',
        answer: [
          'Les visites de votre carte, les scans (QR Code, NFC) et accès par lien, les clics sur vos coordonnées (appel, WhatsApp, email, site) et les fiches contact enregistrées. Les robots et les visites répétées d’un même visiteur sont exclus.',
        ],
      },
      {
        id: 'historique',
        question: 'Pourquoi je ne vois pas les évolutions ou les 90 derniers jours ?',
        answer: [
          'L’offre Gratuit donne accès aux 30 derniers jours de statistiques. Les offres Pro et Business donnent accès à tout l’historique et à la comparaison avec la période précédente.',
        ],
      },
    ],
  },
  {
    id: 'abonnement',
    title: 'Abonnement et paiement',
    icon: CreditCard,
    articles: [
      {
        id: 'essai',
        question: 'Comment essayer l’offre Pro ?',
        answer: [
          'Dans « Abonnement », cliquez sur « Essayer 14 jours gratuitement ». L’essai est proposé une fois, avant tout abonnement, et prend fin à son échéance sans prélèvement.',
        ],
      },
      {
        id: 'payer',
        question: 'Comment payer mon abonnement ?',
        answer: [
          `Choisissez votre offre (Basic, Pro ou Elite, à l’année), puis « Commander ». Vous obtenez une référence (KC-…) et les consignes de règlement par virement ou mobile money. Indiquez bien la référence : votre offre est activée dès la confirmation du paiement, et la facture est disponible dans votre espace. Une question sur un paiement ou une facture : ${contactDetails.billingEmail}.`,
        ],
      },
      {
        id: 'resilier',
        question: 'Comment résilier ?',
        answer: [
          'Dans « Abonnement », choisissez « Résilier à l’échéance ». Votre offre reste active jusqu’à la fin de la période payée, puis l’offre Gratuit s’applique. Vous pouvez annuler la résiliation d’ici là.',
        ],
      },
    ],
  },
  {
    id: 'cartes-physiques',
    title: 'Cartes physiques et NFC',
    icon: Nfc,
    articles: [
      {
        id: 'commander',
        question: 'Comment commander des cartes physiques ?',
        answer: [
          'Dans « Cartes physiques », choisissez « Commander des cartes » : le support (PVC, Premium, Métal, avec QR Code ou NFC), la quantité, la carte numérique à imprimer, puis la livraison ou le retrait gratuit. Réglez avec la référence CMD-… indiquée ; la fabrication commence à la confirmation du paiement et le suivi est visible dans votre espace.',
        ],
      },
      {
        id: 'puce',
        question: 'Comment associer une puce NFC ?',
        answer: [
          'Dans « Cartes physiques », section « Puces NFC », choisissez « Associer une puce » puis la carte numérique. Sur un téléphone Android avec Chrome, approchez la puce : elle est écrite et associée en une fois. Sinon, écrivez l’adresse indiquée avec une application NFC, puis saisissez l’identifiant (UID) de la puce.',
          'Compatible avec les puces NTAG213, NTAG215 et NTAG216.',
        ],
      },
      {
        id: 'perte',
        question: 'J’ai perdu une carte ou une puce',
        answer: [
          'Désactivez la puce dans « Puces NFC ». Une puce déjà écrite ouvre toujours l’adresse de votre carte : pour la rendre inaccessible, suspendez la carte numérique concernée.',
        ],
      },
    ],
  },
  {
    id: 'compte',
    title: 'Compte et sécurité',
    icon: ShieldCheck,
    articles: [
      {
        id: 'mot-de-passe',
        question: 'J’ai oublié mon mot de passe',
        answer: [
          'Sur la page de connexion, choisissez « Mot de passe oublié ? » et indiquez votre email : vous recevez un lien valable une heure pour en choisir un nouveau. Par sécurité, toutes vos sessions sont alors fermées.',
        ],
      },
      {
        id: 'appareils',
        question: 'Comment voir les appareils connectés à mon compte ?',
        answer: [
          'Dans « Paramètres », la section « Appareils connectés » liste les navigateurs et téléphones où votre compte est ouvert. Déconnectez ceux que vous ne reconnaissez pas, puis changez votre mot de passe : les autres appareils sont alors déconnectés.',
        ],
      },
      {
        id: 'cloture',
        question: 'Comment supprimer mon compte ?',
        answer: [
          `Écrivez-nous à ${contactDetails.email} depuis l’adresse de votre compte. Votre demande est traitée après vérification de votre identité, conformément à notre politique de confidentialité.`,
        ],
      },
    ],
  },
];
