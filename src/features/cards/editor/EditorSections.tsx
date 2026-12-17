import { Copy } from 'lucide-react';
import type { ReactNode } from 'react';
import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { SocialIcon } from '@/components/shared/SocialIcon';
import { CharacterCount } from '@/components/ui/CharacterCount';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { countries } from '@/constants/countries';
import { editableSocialPlatforms } from '@/constants/social-platforms';
import { DocumentsManager } from '@/features/profiles/components/DocumentsManager';
import { LinksManager } from '@/features/profiles/components/LinksManager';
import { PhotoField } from '@/features/profiles/components/PhotoField';
import { SlugField } from '@/features/profiles/components/SlugField';
import { VisibilityToggle } from '@/features/profiles/components/VisibilityToggle';
import type { Card } from '@/types/card';
import type { Profile } from '@/types/profile';
import { AliasField } from '../components/AliasField';
import { EditorSection } from './EditorSection';
import type { CardEditorInput, CardEditorValues } from './editor-form';

function useEditorForm() {
  return useFormContext<CardEditorInput, unknown, CardEditorValues>();
}

/** Champ accompagné de son interrupteur de visibilité (aligné sur le libellé). */
function WithVisibility({
  name,
  subject,
  children,
}: {
  name: keyof CardEditorInput['contactVisibility'];
  subject: string;
  children: ReactNode;
}) {
  const { control } = useEditorForm();
  return (
    <div className="relative">
      <div className="absolute top-[-0.2rem] right-0">
        <Controller
          control={control}
          name={`contactVisibility.${name}`}
          render={({ field }) => (
            <VisibilityToggle value={field.value} onChange={field.onChange} subject={subject} />
          )}
        />
      </div>
      {children}
    </div>
  );
}

export function CardSection({ card }: { card: Card }) {
  const { register, control, formState } = useEditorForm();
  const headline = useWatch({ control, name: 'headline' }) ?? '';
  const errors = formState.errors;
  return (
    <EditorSection
      id="carte"
      title="Carte"
      description="Le nom de la carte vous sert à la retrouver ; l’accroche est visible par vos contacts."
    >
      <FormField
        label="Nom de la carte"
        required
        hint="Visible par vous uniquement."
        error={errors.label?.message}
      >
        {(field) => <Input {...field} {...register('label')} placeholder="Carte principale" />}
      </FormField>
      <div className="flex flex-col gap-1">
        <FormField
          label="Accroche"
          optional
          hint="Une phrase qui résume ce que vous proposez."
          error={errors.headline?.message}
        >
          {(field) => (
            <Input
              {...field}
              {...register('headline')}
              maxLength={150}
              placeholder="Solutions digitales pour PME"
            />
          )}
        </FormField>
        <CharacterCount value={headline} max={150} />
      </div>
      <FormField
        label="Alias de la carte"
        optional
        hint={
          card.status === 'ARCHIVED'
            ? undefined
            : 'Une adresse courte et lisible, en plus du lien permanent qui, lui, ne change jamais.'
        }
        error={errors.alias?.message}
      >
        {(control_) => (
          <Controller
            control={control}
            name="alias"
            render={({ field }) => (
              <AliasField
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                current={card.alias}
                control={control_}
              />
            )}
          />
        )}
      </FormField>
    </EditorSection>
  );
}

export function IdentitySection({ profile }: { profile: Profile }) {
  const { register, control, formState } = useEditorForm();
  const [firstName, lastName, bio] = useWatch({ control, name: ['firstName', 'lastName', 'bio'] });
  const errors = formState.errors;
  return (
    <EditorSection id="identite" title="Informations personnelles">
      <PhotoField
        profileId={profile.id}
        photoUrl={profile.photo?.url}
        initials={`${(firstName ?? '').charAt(0)}${(lastName ?? '').charAt(0)}`.toUpperCase()}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Prénom" required error={errors.firstName?.message}>
          {(field) => <Input {...field} {...register('firstName')} autoComplete="given-name" />}
        </FormField>
        <FormField label="Nom" required error={errors.lastName?.message}>
          {(field) => <Input {...field} {...register('lastName')} autoComplete="family-name" />}
        </FormField>
        <FormField label="Fonction" optional error={errors.jobTitle?.message}>
          {(field) => (
            <Input
              {...field}
              {...register('jobTitle')}
              autoComplete="organization-title"
              placeholder="Directrice commerciale"
            />
          )}
        </FormField>
        <FormField label="Entreprise" optional error={errors.companyName?.message}>
          {(field) => <Input {...field} {...register('companyName')} autoComplete="organization" />}
        </FormField>
      </div>
      <FormField label="Secteur d’activité" optional error={errors.industry?.message}>
        {(field) => (
          <Input {...field} {...register('industry')} placeholder="Conseil, BTP, santé…" />
        )}
      </FormField>
      <div className="flex flex-col gap-1">
        <FormField
          label="Description professionnelle"
          optional
          hint="Présentez votre activité et ce que vous apportez à vos clients."
          error={errors.bio?.message}
        >
          {(field) => <Textarea {...field} {...register('bio')} rows={5} maxLength={2000} />}
        </FormField>
        <CharacterCount value={bio ?? ''} max={2000} />
      </div>
      <FormField
        label="Identifiant public du profil"
        required
        hint={`Il donne son nom à la fiche contact que vos visiteurs téléchargent (${profile.slug ?? 'votre-nom'}.vcf) et vaut pour toutes les cartes de ce profil.`}
        error={errors.slug?.message}
      >
        {(fieldControl) => (
          <Controller
            control={control}
            name="slug"
            render={({ field }) => (
              <SlugField
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                current={profile.slug}
                control={fieldControl}
              />
            )}
          />
        )}
      </FormField>
    </EditorSection>
  );
}

export function ContactSection() {
  const { register, formState, getValues, setValue } = useEditorForm();
  const errors = formState.errors;
  return (
    <EditorSection
      id="coordonnees"
      title="Coordonnées"
      description="Choisissez pour chacune si elle apparaît sur votre carte publique. L’adresse est masquée par défaut."
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <WithVisibility name="phone" subject="le téléphone">
          <FormField
            label="Téléphone"
            optional
            hint="Format international : +221 77 123 45 67."
            error={errors.phone?.message}
          >
            {(field) => (
              <Input
                {...field}
                {...register('phone')}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+221 77 123 45 67"
              />
            )}
          </FormField>
        </WithVisibility>
        <div className="flex flex-col gap-2">
          <WithVisibility name="whatsapp" subject="WhatsApp">
            <FormField label="WhatsApp" optional error={errors.whatsapp?.message}>
              {(field) => (
                <Input
                  {...field}
                  {...register('whatsapp')}
                  type="tel"
                  inputMode="tel"
                  placeholder="+221 77 123 45 67"
                />
              )}
            </FormField>
          </WithVisibility>
          <button
            type="button"
            onClick={() =>
              setValue('whatsapp', getValues('phone'), { shouldDirty: true, shouldValidate: true })
            }
            className="flex w-fit items-center gap-1.5 rounded-sm text-sm font-semibold text-accent focus-ring hover:underline"
          >
            <Copy aria-hidden="true" className="size-3.5" />
            Même numéro que le téléphone
          </button>
        </div>
        <WithVisibility name="email" subject="l’email professionnel">
          <FormField label="Email professionnel" optional error={errors.professionalEmail?.message}>
            {(field) => (
              <Input
                {...field}
                {...register('professionalEmail')}
                type="email"
                inputMode="email"
                autoComplete="email"
              />
            )}
          </FormField>
        </WithVisibility>
        <WithVisibility name="website" subject="le site web">
          <FormField label="Site web" optional error={errors.website?.message}>
            {(field) => (
              <Input
                {...field}
                {...register('website')}
                type="url"
                inputMode="url"
                placeholder="www.votre-site.sn"
              />
            )}
          </FormField>
        </WithVisibility>
      </div>
      <WithVisibility name="address" subject="l’adresse postale">
        <FormField
          label="Adresse"
          optional
          hint="La ville et le pays restent visibles même si l’adresse est masquée."
          error={errors.addressLine?.message}
        >
          {(field) => (
            <Input {...field} {...register('addressLine')} autoComplete="street-address" />
          )}
        </FormField>
      </WithVisibility>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Ville" optional error={errors.city?.message}>
          {(field) => <Input {...field} {...register('city')} autoComplete="address-level2" />}
        </FormField>
        <FormField label="Pays" optional error={errors.countryCode?.message}>
          {(field) => (
            <Select {...field} {...register('countryCode')}>
              <option value="">Non précisé</option>
              {countries.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.name}
                </option>
              ))}
            </Select>
          )}
        </FormField>
      </div>
    </EditorSection>
  );
}

export function SocialSection() {
  const { register, control, formState } = useEditorForm();
  return (
    <EditorSection
      id="reseaux"
      title="Réseaux sociaux"
      description="Laissez vide un réseau que vous ne souhaitez pas afficher."
    >
      <ul className="flex flex-col gap-4">
        {editableSocialPlatforms.map((meta, index) => (
          <li key={meta.platform}>
            <FormField
              label={
                <span className="flex items-center gap-2">
                  <SocialIcon network={meta.icon} className="size-4 text-steel-600" />
                  {meta.label}
                </span>
              }
              optional
              error={formState.errors.socialLinks?.[index]?.url?.message}
            >
              {(field) => (
                <div className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <Input
                      {...field}
                      {...register(`socialLinks.${index}.url`)}
                      type="url"
                      inputMode="url"
                      placeholder={meta.placeholder}
                    />
                  </div>
                  <Controller
                    control={control}
                    name={`socialLinks.${index}.visibility`}
                    render={({ field: visibility }) => (
                      <VisibilityToggle
                        value={visibility.value}
                        onChange={visibility.onChange}
                        subject={meta.label}
                      />
                    )}
                  />
                </div>
              )}
            </FormField>
          </li>
        ))}
      </ul>
    </EditorSection>
  );
}

export function ResourcesSection({ profile, disabled }: { profile: Profile; disabled: boolean }) {
  return (
    <EditorSection
      id="ressources"
      title="Portfolio et ressources"
      description="Liens, réalisations et documents : chaque ajout est enregistré immédiatement."
    >
      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-bold text-ink">Liens et réalisations</h3>
        <LinksManager profileId={profile.id} links={profile.links} disabled={disabled} />
      </div>
      <div className="flex flex-col gap-3 border-t border-line pt-5">
        <h3 className="text-sm font-bold text-ink">Documents</h3>
        <DocumentsManager
          profileId={profile.id}
          documents={profile.documents}
          disabled={disabled}
        />
      </div>
    </EditorSection>
  );
}
