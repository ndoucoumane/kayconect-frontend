import {
  ArrowRight,
  IdCard,
  Inbox,
  QrCode,
  Search,
  Share2,
  Smartphone,
  UserPlus,
} from 'lucide-react';
import { useState } from 'react';
import { SocialIcon } from '@/components/shared/SocialIcon';
import { Accordion } from '@/components/ui/Accordion';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import {
  Card,
  CardBody,
  CardDescription,
  CardFooter,
  CardMedia,
  CardMeta,
  CardTitle,
} from '@/components/ui/Card';
import { Checkbox } from '@/components/ui/Checkbox';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Dialog } from '@/components/ui/Dialog';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Section } from '@/components/ui/Section';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Select } from '@/components/ui/Select';
import { Skeleton, Spinner } from '@/components/ui/Spinner';
import { EmptyState, ErrorState } from '@/components/ui/StatePanel';
import { Switch } from '@/components/ui/Switch';
import { TextLink } from '@/components/ui/TextLink';
import { Textarea } from '@/components/ui/Textarea';
import { Accent, Eyebrow, Heading, SectionHeading } from '@/components/ui/Typography';
import { routes } from '@/constants/routes';
import type { SocialNetwork } from '@/types/social';
import { BusinessCardIllustration, DemoBlock, Swatch } from './showcase-parts';

const palette = [
  {
    name: 'Bleu principal',
    hex: '#2445D8',
    role: 'Mots clés, liens, actions principales',
    dark: true,
  },
  { name: 'Bleu profond', hex: '#14265F', role: 'Textes sur fond bleu pâle, survols', dark: true },
  { name: 'Bleu nuit', hex: '#101A3B', role: 'Sections sombres et contrastées', dark: true },
  { name: 'Noir principal', hex: '#101114', role: 'Titres, texte, bouton principal', dark: true },
  { name: 'Gris texte', hex: '#626875', role: 'Paragraphes, descriptions (5,6:1)', dark: true },
  {
    name: 'Gris secondaire',
    hex: '#9299A5',
    role: 'Placeholders, éléments décoratifs',
    dark: false,
  },
  { name: 'Fond secondaire', hex: '#F7F8FC', role: 'Sections alternées, survols', dark: false },
  { name: 'Bordures', hex: '#E7E9EF', role: 'Filets, contours de cartes', dark: false },
  { name: 'Pervenche', hex: '#93A6F2', role: 'Accent sur fond bleu nuit', dark: false },
];

const cardStatuses = [
  { label: 'Brouillon', tone: 'neutral' },
  { label: 'Active', tone: 'success' },
  { label: 'Suspendue', tone: 'warning' },
  { label: 'Archivée', tone: 'muted' },
] as const;

const templates = [
  { value: 'essentiel', label: 'Essentiel' },
  { value: 'editorial', label: 'Éditorial' },
  { value: 'entreprise', label: 'Entreprise' },
] as const;

const socialNetworks: SocialNetwork[] = [
  'linkedin',
  'facebook',
  'instagram',
  'x',
  'tiktok',
  'youtube',
];

const faqSample = [
  {
    id: 'application',
    title: 'Est-ce que mes contacts doivent installer une application ?',
    content:
      'Non. Votre carte s’ouvre dans le navigateur de leur smartphone, depuis votre lien ou votre QR Code. Ils peuvent ensuite enregistrer vos coordonnées dans leur répertoire en un geste.',
  },
  {
    id: 'modification',
    title: 'Puis-je modifier mes informations après la création ?',
    content:
      'Oui, à tout moment depuis votre espace. Le lien et le QR Code de votre carte restent les mêmes : inutile de les partager à nouveau ou de les réimprimer.',
  },
  {
    id: 'plusieurs',
    title: 'Puis-je avoir plusieurs cartes ?',
    content:
      'Oui, vous pouvez créer plusieurs cartes, par exemple pour deux activités distinctes. Le nombre de cartes disponibles dépend de votre formule.',
  },
];

const featureCards = [
  {
    icon: Smartphone,
    title: 'Profil professionnel',
    description:
      'Votre photo, votre fonction, votre entreprise et vos coordonnées sur une page soignée.',
    meta: ['Photo', 'Coordonnées', 'Réseaux sociaux'],
  },
  {
    icon: QrCode,
    title: 'QR Code permanent',
    description:
      'Une URL qui ne change jamais : vos contacts accèdent à votre carte sans application.',
    meta: ['Lien direct', 'PNG', 'SVG'],
  },
  {
    icon: UserPlus,
    title: 'Enregistrement du contact',
    description: 'Un bouton suffit pour ajouter vos coordonnées au répertoire du téléphone.',
    meta: ['vCard', 'iPhone', 'Android'],
  },
];

export function DesignSystemPage() {
  const [template, setTemplate] = useState<(typeof templates)[number]['value']>('essentiel');
  const [showSocial, setShowSocial] = useState(true);
  const [showAddress, setShowAddress] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmPending, setConfirmPending] = useState(false);
  const [archived, setArchived] = useState(false);

  function handleArchive() {
    // Démonstration de l'état « en cours » : aucune donnée n'est modifiée.
    setConfirmPending(true);
    window.setTimeout(() => {
      setConfirmPending(false);
      setConfirmOpen(false);
      setArchived(true);
    }, 1200);
  }

  return (
    <>
      <Section spacing="compact" className="pt-16 md:pt-24">
        <SectionHeading
          as="h1"
          size="display"
          eyebrow="Design System · Lot 1"
          title={
            <>
              Les fondations de <Accent>KayConnect</Accent>.
            </>
          }
          description="Couleurs, typographie et composants de base. Cette page sert à valider l’identité visuelle avant de construire le site et l’espace utilisateur. Elle n’est disponible qu’en développement."
        />
      </Section>

      <Section spacing="compact">
        <div className="flex flex-col gap-16">
          <DemoBlock
            title="Couleurs"
            note="Le bleu est réservé aux mots importants, aux liens et aux actions. Les contrastes de texte respectent le niveau WCAG AA."
          >
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {palette.map((color) => (
                <Swatch key={color.hex} {...color} />
              ))}
            </div>
          </DemoBlock>

          <DemoBlock
            title="Typographie — Manrope"
            note="Titres très affirmés et resserrés, paragraphes aérés. Les tailles s’adaptent en continu entre mobile et desktop."
          >
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-2">
                <Eyebrow>Display · Hero</Eyebrow>
                <Heading as="h3" size="display">
                  Une nouvelle façon de <Accent>connecter</Accent>.
                </Heading>
              </div>
              <div className="flex flex-col gap-2">
                <Eyebrow>Titre XL · Sections</Eyebrow>
                <Heading as="h3" size="xl">
                  De votre profil à votre prochaine <Accent>connexion</Accent>.
                </Heading>
              </div>
              <div className="grid gap-8 md:grid-cols-3">
                <div className="flex flex-col gap-2">
                  <Eyebrow>Titre LG</Eyebrow>
                  <Heading as="h3" size="lg">
                    Toujours à jour.
                  </Heading>
                </div>
                <div className="flex flex-col gap-2">
                  <Eyebrow>Titre MD · Cartes</Eyebrow>
                  <Heading as="h3" size="md">
                    Entrepreneurs et dirigeants
                  </Heading>
                </div>
                <div className="flex flex-col gap-2">
                  <Eyebrow>Titre SM</Eyebrow>
                  <Heading as="h3" size="sm">
                    Un seul partage, plusieurs possibilités.
                  </Heading>
                </div>
              </div>
              <div className="grid gap-8 md:grid-cols-2">
                <p className="text-body-lg text-fg-muted">
                  Texte d’introduction — Créez votre carte de visite numérique, partagez vos
                  coordonnées en un instant et transformez chaque rencontre professionnelle en une
                  nouvelle opportunité.
                </p>
                <p className="text-fg-muted">
                  Texte courant — Modifiez vos coordonnées, votre fonction ou vos informations
                  professionnelles sans devoir réimprimer vos cartes. Vos contacts consultent
                  toujours la dernière version.
                </p>
              </div>
            </div>
          </DemoBlock>

          <DemoBlock
            title="Boutons"
            note="Noir pour l’action principale d’un écran, blanc bordé pour l’action secondaire, bleu pour une action produit mise en avant."
          >
            <div className="flex flex-wrap items-center gap-3">
              <Button>Créer ma carte gratuitement</Button>
              <Button variant="secondary">Découvrir comment ça marche</Button>
              <Button variant="brand">
                <Share2 aria-hidden="true" />
                Partager ma carte
              </Button>
              <Button variant="ghost">Annuler</Button>
              <Button variant="danger">Supprimer</Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="sm">Petit</Button>
              <Button size="md">Moyen</Button>
              <Button size="lg">Grand</Button>
              <Button loading>Enregistrement</Button>
              <Button variant="secondary" disabled>
                Indisponible
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
              <TextLink to={routes.home} arrow>
                Découvrir KayConnect Business
              </TextLink>
              <TextLink to={routes.home}>Lien simple</TextLink>
            </div>
          </DemoBlock>

          <DemoBlock
            title="Formulaires"
            note="Libellé toujours visible, aide sous le champ, erreur explicite remplaçant l’aide. Les champs sont reliés à leurs messages pour les lecteurs d’écran."
          >
            <div className="grid gap-x-8 gap-y-6 md:grid-cols-2">
              <FormField label="Prénom" required hint="Tel qu’il apparaîtra sur votre carte.">
                {(field) => <Input {...field} defaultValue="Awa" autoComplete="given-name" />}
              </FormField>
              <FormField
                label="Adresse email"
                required
                error="Saisissez une adresse email valide, par exemple nom@entreprise.sn."
              >
                {(field) => <Input {...field} type="email" defaultValue="awa.diop@" />}
              </FormField>
              <FormField label="Site web" optional>
                {(field) => <Input {...field} type="url" placeholder="https://www.votre-site.sn" />}
              </FormField>
              <FormField label="Fonction" hint="Ce champ est géré par votre entreprise.">
                {(field) => <Input {...field} defaultValue="Directrice commerciale" disabled />}
              </FormField>
              <FormField label="Rechercher un contact">
                {(field) => (
                  <Input
                    {...field}
                    type="search"
                    placeholder="Nom, entreprise, tag…"
                    leadingIcon={<Search />}
                  />
                )}
              </FormField>
              <FormField label="Secteur d’activité">
                {(field) => (
                  <Select {...field} defaultValue="conseil">
                    <option value="conseil">Conseil et services</option>
                    <option value="commerce">Commerce et distribution</option>
                    <option value="tech">Technologie</option>
                  </Select>
                )}
              </FormField>
              <FormField
                label="Description professionnelle"
                optional
                hint="Deux ou trois phrases suffisent."
                className="md:col-span-2"
              >
                {(field) => (
                  <Textarea
                    {...field}
                    defaultValue="J’accompagne les PME d’Afrique de l’Ouest dans le développement de leur force de vente."
                  />
                )}
              </FormField>
            </div>
            <div className="grid gap-8 md:grid-cols-2">
              <div className="flex flex-col gap-5">
                <Checkbox
                  label="Afficher mon numéro WhatsApp"
                  description="Vos contacts pourront vous écrire directement."
                  defaultChecked
                />
                <Checkbox label="J’accepte les conditions générales d’utilisation" />
              </div>
              <div className="flex flex-col gap-5 rounded-xl border border-line p-5">
                <Switch
                  checked={showSocial}
                  onCheckedChange={setShowSocial}
                  label="Réseaux sociaux"
                  description="Section visible sur la carte publique."
                />
                <Switch
                  checked={showAddress}
                  onCheckedChange={setShowAddress}
                  label="Adresse postale"
                />
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <SegmentedControl
                label="Modèle de carte"
                options={templates}
                value={template}
                onChange={setTemplate}
              />
              <p className="text-sm text-fg-muted">
                Modèle sélectionné :{' '}
                <strong className="text-fg">
                  {templates.find((t) => t.value === template)?.label}
                </strong>
              </p>
            </div>
          </DemoBlock>

          <DemoBlock
            title="Badges et statuts"
            note="Les quatre statuts d’une carte, et des étiquettes d’information."
          >
            <div className="flex flex-wrap items-center gap-2">
              {cardStatuses.map((status) => (
                <Badge key={status.label} tone={status.tone} dot>
                  {status.label}
                </Badge>
              ))}
              <span className="mx-2 h-5 w-px bg-line" aria-hidden="true" />
              <Badge tone="brand">Business</Badge>
              <Badge>Client</Badge>
              <Badge tone="danger">Erreur</Badge>
            </div>
          </DemoBlock>

          <DemoBlock
            title="Cartes"
            note="Bordure fine, aucun ombrage. Au survol : bordure plus marquée et visuel légèrement agrandi."
          >
            <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featureCards.map(({ icon: Icon, ...card }) => (
                <Card key={card.title} as="li" interactive>
                  <CardMedia>
                    <BusinessCardIllustration />
                  </CardMedia>
                  <CardBody>
                    <span className="flex size-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <CardTitle>{card.title}</CardTitle>
                    <CardDescription>{card.description}</CardDescription>
                    <CardMeta items={card.meta} />
                  </CardBody>
                  <CardFooter>
                    <TextLink to={routes.home} arrow>
                      En savoir plus
                    </TextLink>
                  </CardFooter>
                </Card>
              ))}
            </ul>
          </DemoBlock>

          <DemoBlock
            title="Messages et états"
            note="Chaque écran prévoit un état de chargement, un état vide et un état d’erreur."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <Alert tone="info" title="Votre QR Code ne change jamais">
                Il renvoie vers votre carte publique : modifiez votre profil sans réimprimer quoi
                que ce soit.
              </Alert>
              <Alert tone="success" title="Modifications enregistrées">
                Votre carte publique est à jour.
              </Alert>
              <Alert tone="warning" title="Carte suspendue">
                Elle n’est plus visible par vos contacts tant que vous ne l’avez pas réactivée.
              </Alert>
              <Alert tone="danger" title="Enregistrement impossible">
                Vérifiez votre connexion puis réessayez.
              </Alert>
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="flex flex-col gap-4 rounded-xl border border-line p-6">
                <div className="flex items-center gap-3">
                  <Spinner />
                  <span className="text-sm text-fg-muted">Chargement de vos cartes…</span>
                </div>
                <Skeleton className="h-32" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
              </div>
              <EmptyState
                icon={<Inbox />}
                title="Aucun contact pour le moment"
                description="Les personnes rencontrées grâce à votre carte apparaîtront ici."
                action={
                  <Button size="sm" variant="secondary">
                    <IdCard aria-hidden="true" />
                    Partager ma carte
                  </Button>
                }
              />
              <ErrorState onRetry={() => undefined} />
            </div>
          </DemoBlock>

          <DemoBlock
            title="Modales et confirmations"
            note="Fermeture par Échap, clic extérieur ou bouton. Les actions sensibles demandent une confirmation."
          >
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="secondary" onClick={() => setDialogOpen(true)}>
                Ouvrir une modale
              </Button>
              <Button variant="secondary" onClick={() => setConfirmOpen(true)} disabled={archived}>
                Archiver la carte
              </Button>
              {archived && (
                <>
                  <Badge tone="muted" dot>
                    Archivée
                  </Badge>
                  <Button variant="ghost" size="sm" onClick={() => setArchived(false)}>
                    Réinitialiser la démo
                  </Button>
                </>
              )}
            </div>
            <Dialog
              open={dialogOpen}
              onClose={() => setDialogOpen(false)}
              title="Partager ma carte"
              description="Envoyez votre carte par le canal de votre choix."
              footer={
                <Button variant="secondary" onClick={() => setDialogOpen(false)}>
                  Fermer
                </Button>
              }
            >
              <FormField label="Lien de votre carte">
                {(field) => <Input {...field} readOnly value="kayconnect.com/p/awa-diop" />}
              </FormField>
            </Dialog>
            <ConfirmDialog
              open={confirmOpen}
              onClose={() => setConfirmOpen(false)}
              onConfirm={handleArchive}
              pending={confirmPending}
              tone="danger"
              title="Archiver cette carte ?"
              description="Elle ne sera plus accessible par votre lien ni par votre QR Code. Vous pourrez la restaurer depuis vos cartes archivées."
              confirmLabel="Archiver la carte"
            />
          </DemoBlock>

          <DemoBlock
            title="Accordéon"
            note="Questions fréquentes : une question ouverte à la fois."
          >
            <Accordion items={faqSample} />
          </DemoBlock>

          <DemoBlock
            title="Icônes"
            note="Lucide pour l’interface, pictogrammes monochromes pour les réseaux sociaux."
          >
            <div className="flex flex-wrap items-center gap-5 text-fg">
              {[Smartphone, QrCode, UserPlus, Share2, IdCard, Search, ArrowRight].map(
                (Icon, index) => (
                  <Icon key={index} aria-hidden="true" className="size-6" strokeWidth={1.75} />
                ),
              )}
              <span className="h-6 w-px bg-line" aria-hidden="true" />
              {socialNetworks.map((network) => (
                <SocialIcon key={network} network={network} className="size-5" />
              ))}
            </div>
          </DemoBlock>
        </div>
      </Section>

      <Section tone="night">
        <div className="flex flex-col gap-12">
          <SectionHeading
            eyebrow="Section bleu nuit"
            title={
              <>
                Toute votre équipe. Une identité <Accent>cohérente</Accent>.
              </>
            }
            description="Les mêmes composants s’adaptent automatiquement au fond sombre : libellés, mots accentués, textes et liens."
          />
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <Button variant="inverse">Découvrir KayConnect Business</Button>
            <TextLink to={routes.home} arrow className="text-white">
              Contacter notre équipe
            </TextLink>
          </div>
          <div className="grid gap-8 border-t border-border pt-10 sm:grid-cols-3">
            {[
              'Gestion des collaborateurs',
              'Couleurs de l’entreprise',
              'Administration des accès',
            ].map((item, index) => (
              <div key={item} className="flex flex-col gap-2">
                <span className="text-title-md text-accent">0{index + 1}</span>
                <p className="font-bold text-fg">{item}</p>
                <p className="text-sm text-fg-muted">Gérées depuis un espace centralisé.</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink to={routes.register} variant="brand">
              Créer ma carte
            </ButtonLink>
          </div>
        </div>
      </Section>
    </>
  );
}
