import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Dialog } from '@/components/ui/Dialog';
import { FormField } from '@/components/ui/FormField';
import { DatePicker } from '@/components/ui/DatePicker';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { countries } from '@/constants/countries';
import { toLocalDay } from '@/lib/dates';
import { applyServerErrors } from '@/lib/form-errors';
import {
  contactFormSchema,
  type ContactFormInput,
  type ContactFormValues,
} from '@/schemas/contact';
import type { Contact, ContactDetail, ContactInput } from '@/types/contact';
import { categoryLabels, leadStatusMeta } from '../contact-labels';
import { contactTagsQuery, useSaveContact } from '../queries';
import { TagInput } from './TagInput';

const toValues = (detail?: ContactDetail): ContactFormInput => ({
  firstName: detail?.contact.firstName ?? '',
  lastName: detail?.contact.lastName ?? '',
  company: detail?.contact.company ?? '',
  jobTitle: detail?.contact.jobTitle ?? '',
  email: detail?.contact.email ?? '',
  phone: detail?.contact.phone ?? '',
  website: detail?.website ?? '',
  city: detail?.city ?? '',
  countryCode: detail?.countryCode ?? '',
  category: detail?.contact.category ?? 'PROSPECT',
  leadStatus: detail?.contact.leadStatus ?? 'NEW',
  metOn: detail?.metOn ?? '',
  metLocation: detail?.metLocation ?? '',
  tags: detail?.contact.tags ?? [],
  consentDeclared: detail?.contact.consent.given ?? false,
  marketingConsent: detail?.contact.consent.marketing ?? false,
});

const blank = (value: string) => (value === '' ? undefined : value);

function toInput(values: ContactFormValues): ContactInput {
  return {
    firstName: blank(values.firstName),
    lastName: blank(values.lastName),
    company: blank(values.company),
    jobTitle: blank(values.jobTitle),
    email: blank(values.email),
    phone: blank(values.phone),
    website: blank(values.website),
    city: blank(values.city),
    countryCode: blank(values.countryCode),
    category: values.category,
    leadStatus: values.leadStatus,
    metOn: blank(values.metOn),
    metLocation: blank(values.metLocation),
    tags: values.tags,
    consentDeclared: values.consentDeclared,
    marketingConsent: values.consentDeclared && values.marketingConsent,
  };
}

type ContactFormDialogProps = {
  open: boolean;
  onClose: () => void;
  /** Contact à modifier ; absent : création. */
  detail?: ContactDetail | undefined;
  onSaved: (contact: Contact) => void;
  /** Création d'un contact d'entreprise pour cette organisation. */
  organizationId?: string | undefined;
};

/** Ajout ou modification d'un contact. */
export function ContactFormDialog({
  open,
  onClose,
  detail,
  onSaved,
  organizationId,
}: ContactFormDialogProps) {
  const save = useSaveContact(detail?.contact.id);
  const tags = useQuery(contactTagsQuery(detail?.contact.organizationId ?? organizationId));
  const consentFromForm = detail?.contact.consent.origin === 'FORM';
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormInput, unknown, ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: toValues(detail),
  });
  const consentDeclared = useWatch({ control, name: 'consentDeclared' });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const input = toInput(values);
      onSaved(await save.mutateAsync(detail ? input : { ...input, organizationId }));
    } catch (error) {
      applyServerErrors(
        error,
        setError,
        {},
        {
          CONTACT_IDENTITY_REQUIRED: 'lastName',
          CONTACT_UNREACHABLE: 'email',
          TOO_MANY_TAGS: 'tags',
          INVALID_TAG: 'tags',
        },
      );
    }
  });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      dismissible={!isSubmitting}
      size="lg"
      title={detail ? 'Modifier le contact' : 'Ajouter un contact'}
      description="Un nom ou une entreprise, et un email ou un téléphone, suffisent."
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
        {errors.root?.server && <Alert tone="danger">{errors.root.server.message}</Alert>}

        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-3 text-sm font-bold text-ink">Identité</legend>
          <FormField label="Prénom" optional error={errors.firstName?.message}>
            {(field) => <Input {...field} {...register('firstName')} autoComplete="off" />}
          </FormField>
          <FormField label="Nom" optional error={errors.lastName?.message}>
            {(field) => <Input {...field} {...register('lastName')} autoComplete="off" />}
          </FormField>
          <FormField label="Entreprise" optional error={errors.company?.message}>
            {(field) => <Input {...field} {...register('company')} autoComplete="off" />}
          </FormField>
          <FormField label="Fonction" optional error={errors.jobTitle?.message}>
            {(field) => <Input {...field} {...register('jobTitle')} autoComplete="off" />}
          </FormField>
        </fieldset>

        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-3 text-sm font-bold text-ink">Coordonnées</legend>
          <FormField label="Email" optional error={errors.email?.message}>
            {(field) => (
              <Input
                {...field}
                {...register('email')}
                type="email"
                inputMode="email"
                autoComplete="off"
              />
            )}
          </FormField>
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
                autoComplete="off"
              />
            )}
          </FormField>
          <FormField label="Site web" optional error={errors.website?.message}>
            {(field) => <Input {...field} {...register('website')} type="url" inputMode="url" />}
          </FormField>
          <FormField label="Ville" optional error={errors.city?.message}>
            {(field) => <Input {...field} {...register('city')} />}
          </FormField>
          <FormField label="Pays" optional>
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
        </fieldset>

        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-3 text-sm font-bold text-ink">Suivi</legend>
          <FormField label="Catégorie">
            {(field) => (
              <Select {...field} {...register('category')}>
                {Object.entries(categoryLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            )}
          </FormField>
          <FormField label="Étape">
            {(field) => (
              <Select {...field} {...register('leadStatus')}>
                {Object.entries(leadStatusMeta).map(([value, meta]) => (
                  <option key={value} value={value}>
                    {meta.label}
                  </option>
                ))}
              </Select>
            )}
          </FormField>
          <FormField label="Rencontré le" optional error={errors.metOn?.message}>
            {(field) => (
              <Controller
                control={control}
                name="metOn"
                render={({ field: dateField }) => (
                  <DatePicker
                    {...field}
                    name={dateField.name}
                    value={dateField.value ?? ''}
                    onChange={dateField.onChange}
                    onBlur={dateField.onBlur}
                    max={toLocalDay(new Date())}
                    clearable
                  />
                )}
              />
            )}
          </FormField>
          <FormField label="Lieu de rencontre" optional error={errors.metLocation?.message}>
            {(field) => (
              <Input {...field} {...register('metLocation')} placeholder="Salon des PME, CICAD" />
            )}
          </FormField>
          <FormField
            label="Tags"
            optional
            hint="Entrée ou virgule pour ajouter un tag."
            error={errors.tags?.message}
            className="sm:col-span-2"
          >
            {(field) => (
              <Controller
                control={control}
                name="tags"
                render={({ field: tagsField }) => (
                  <TagInput
                    id={field.id}
                    describedBy={field['aria-describedby']}
                    value={tagsField.value}
                    onChange={tagsField.onChange}
                    suggestions={tags.data ?? []}
                  />
                )}
              />
            )}
          </FormField>
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-sm font-bold text-ink">Consentement</legend>
          {consentFromForm ? (
            <Alert tone="info">
              Ce contact a donné son accord lui-même via le formulaire de votre carte
              {detail?.contact.consent.marketing
                ? ', y compris pour recevoir vos communications commerciales.'
                : '.'}
            </Alert>
          ) : (
            <>
              <Checkbox
                {...register('consentDeclared')}
                label="La personne a accepté que j’enregistre ses coordonnées"
                description="Consentement recueilli de vive voix, déclaré par vous."
              />
              {consentDeclared && (
                <Checkbox
                  {...register('marketingConsent')}
                  label="Elle accepte aussi de recevoir mes communications commerciales"
                />
              )}
            </>
          )}
        </fieldset>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Annuler
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {detail ? 'Enregistrer' : 'Ajouter le contact'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
