import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { Reveal } from '@/components/shared/Reveal';
import { SocialIcon } from '@/components/shared/SocialIcon';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Section } from '@/components/ui/Section';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Accent, Eyebrow, Heading } from '@/components/ui/Typography';
import { brand, contactDetails } from '@/constants/brand';
import { socialLinks, socialNetworkLabels } from '@/constants/social';

const subjects = [
  'Question sur KayConnect',
  'Offre entreprise ou devis',
  'Cartes physiques et NFC',
  'Aide sur mon compte',
  'Partenariat',
] as const;

const email = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

function Channel({
  icon,
  title,
  value,
  href,
  external,
}: {
  icon: ReactNode;
  title: string;
  value: string;
  href?: string;
  external?: boolean;
}) {
  const body = (
    <>
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 [&_svg]:size-5">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-steel-600">{title}</span>
        <span className="block font-bold break-words text-ink">{value}</span>
      </span>
      {href && (
        <ArrowUpRight
          aria-hidden="true"
          className="size-4 shrink-0 text-steel-400 transition-colors group-hover:text-brand-600"
        />
      )}
    </>
  );
  const className =
    'group flex items-center gap-4 rounded-2xl border border-line bg-white p-5 transition-colors';
  return href ? (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={`${className} focus-ring hover:border-line-strong`}
    >
      {body}
    </a>
  ) : (
    <div className={className}>{body}</div>
  );
}

/** Formulaire qui prépare l'email dans la messagerie du visiteur (aucun envoi vers un serveur). */
function ContactForm() {
  const [name, setName] = useState('');
  const [from, setFrom] = useState('');
  const [subject, setSubject] = useState<string>(subjects[0]);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [opened, setOpened] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found: Record<string, string> = {};
    if (!name.trim()) found.name = 'Indiquez votre nom.';
    if (!email(from.trim())) found.from = 'Saisissez une adresse email valide.';
    if (message.trim().length < 10) found.message = 'Décrivez votre demande en quelques mots.';
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const body = `${message.trim()}\n\n${name.trim()}\n${from.trim()}`;
    window.location.href = `mailto:${contactDetails.email}?subject=${encodeURIComponent(
      `${subject} — ${name.trim()}`,
    )}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-labelledby="formulaire-titre"
      className="flex flex-col gap-5 rounded-3xl border border-line bg-white p-6 sm:p-8"
    >
      <div>
        <h2 id="formulaire-titre" className="text-title-sm text-ink">
          Écrivez-nous
        </h2>
        <p className="mt-1 text-sm text-steel-600">
          Le message s’ouvre dans votre messagerie, prêt à être envoyé à {contactDetails.email}.
        </p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Nom" required error={errors.name}>
          {(field) => (
            <Input
              {...field}
              value={name}
              autoComplete="name"
              onChange={(event) => setName(event.target.value)}
            />
          )}
        </FormField>
        <FormField label="Adresse email" required error={errors.from}>
          {(field) => (
            <Input
              {...field}
              type="email"
              value={from}
              autoComplete="email"
              placeholder="nom@entreprise.sn"
              onChange={(event) => setFrom(event.target.value)}
            />
          )}
        </FormField>
      </div>
      <FormField label="Sujet">
        {(field) => (
          <Select {...field} value={subject} onChange={(event) => setSubject(event.target.value)}>
            {subjects.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        )}
      </FormField>
      <FormField label="Message" required error={errors.message}>
        {(field) => (
          <Textarea
            {...field}
            value={message}
            rows={6}
            maxLength={3000}
            onChange={(event) => setMessage(event.target.value)}
          />
        )}
      </FormField>
      <Button type="submit" size="lg" className="self-start">
        <Mail aria-hidden="true" />
        Préparer l’email
      </Button>
      {opened && (
        <p role="status" className="text-sm text-steel-600">
          Votre messagerie s’est ouverte avec le message. Si rien ne s’affiche, écrivez-nous
          directement à{' '}
          <a href={`mailto:${contactDetails.email}`} className="font-semibold text-brand-600">
            {contactDetails.email}
          </a>
          .
        </p>
      )}
    </form>
  );
}

export function ContactPage() {
  const linkedin = socialLinks.find((link) => link.network === 'linkedin');
  return (
    <>
      <title>{`Contact — ${brand.name}`}</title>
      <meta
        name="description"
        content="Contactez KayConnect à Dakar par téléphone, WhatsApp ou email : questions, offres entreprise, cartes physiques."
      />
      <Section aria-labelledby="contact-titre">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <Reveal className="flex flex-col gap-8">
            <div className="flex flex-col gap-5">
              <Eyebrow>Contact</Eyebrow>
              <Heading as="h1" id="contact-titre" size="xl">
                Parlons de votre <Accent>carte</Accent>.
              </Heading>
              <p className="text-body-lg text-pretty text-fg-muted">
                Une question, un projet pour votre équipe ou une commande de cartes physiques :
                notre équipe à Dakar vous répond.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <Channel
                icon={<Phone />}
                title="Téléphone"
                value={contactDetails.phoneDisplay}
                href={`tel:${contactDetails.phone}`}
              />
              <Channel
                icon={<SocialIcon network="whatsapp" />}
                title="WhatsApp"
                value={contactDetails.phoneDisplay}
                href={contactDetails.whatsappUrl}
                external
              />
              <Channel
                icon={<Mail />}
                title="Email"
                value={contactDetails.email}
                href={`mailto:${contactDetails.email}`}
              />
              <Channel icon={<MapPin />} title="Adresse" value={contactDetails.address} />
              {linkedin && (
                <Channel
                  icon={<SocialIcon network="linkedin" />}
                  title={socialNetworkLabels.linkedin}
                  value="Suivez-nous sur LinkedIn"
                  href={linkedin.url}
                  external
                />
              )}
            </div>
          </Reveal>
          <Reveal delay={120}>
            <ContactForm />
          </Reveal>
        </div>
      </Section>
    </>
  );
}
