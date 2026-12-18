import { useState, type FormEvent } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { toApiError } from '@/services/api/api-error';
import type { Organization, OrganizationInput } from '@/types/organization';

type Field = keyof OrganizationInput;

const blank = (value: string) => value.trim() || undefined;
const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const isPhone = (value: string) => /^\+[1-9]\d{6,14}$/.test(value);
const isUrl = (value: string) => /^https?:\/\/\S+\.\S+/.test(value);
const isColor = (value: string) => /^#[0-9a-fA-F]{6}$/.test(value);

/** Informations d'une organisation (création ou paramètres), validées comme par le backend. */
export function OrganizationForm({
  organization,
  submitLabel,
  onSubmit,
  readOnly = false,
}: {
  organization?: Organization | undefined;
  submitLabel: string;
  onSubmit: (input: OrganizationInput) => Promise<unknown>;
  readOnly?: boolean;
}) {
  const [values, setValues] = useState<Record<Field, string>>({
    name: organization?.name ?? '',
    legalName: organization?.legalName ?? '',
    registrationNumber: organization?.registrationNumber ?? '',
    taxId: organization?.taxId ?? '',
    email: organization?.email ?? '',
    phone: organization?.phone ?? '',
    website: organization?.website ?? '',
    addressLine: organization?.addressLine ?? '',
    city: organization?.city ?? '',
    countryCode: organization?.countryCode ?? 'SN',
    brandColor: organization?.brandColor ?? '#2445D8',
  });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);

  const set = (field: Field) => (value: string) => {
    setSaved(false);
    setValues((current) => ({ ...current, [field]: value }));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setServerError(null);
    const phone = values.phone.replace(/[\s.-]/g, '');
    const found: Partial<Record<Field, string>> = {};
    if (!values.name.trim()) found.name = 'Indiquez le nom de l’organisation.';
    if (values.email.trim() && !isEmail(values.email.trim()))
      found.email = 'Adresse email invalide.';
    if (phone && !isPhone(phone)) {
      found.phone = 'Format international, par exemple +221 33 123 45 67.';
    }
    if (values.website.trim() && !isUrl(values.website.trim())) {
      found.website = 'Adresse complète, par exemple https://entreprise.sn.';
    }
    if (!isColor(values.brandColor)) found.brandColor = 'Couleur au format #RRVVBB.';
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setPending(true);
    try {
      await onSubmit({
        name: values.name.trim(),
        legalName: blank(values.legalName),
        registrationNumber: blank(values.registrationNumber),
        taxId: blank(values.taxId),
        email: blank(values.email),
        phone: phone || undefined,
        website: blank(values.website),
        addressLine: blank(values.addressLine),
        city: blank(values.city),
        countryCode: blank(values.countryCode)?.toUpperCase(),
        brandColor: values.brandColor,
      });
      setSaved(true);
    } catch (error) {
      const apiError = toApiError(error);
      setErrors(apiError.fieldErrors as Partial<Record<Field, string>>);
      if (Object.keys(apiError.fieldErrors).length === 0) setServerError(apiError.message);
    } finally {
      setPending(false);
    }
  };

  const text = (field: Field, label: string, extra: Partial<Parameters<typeof Input>[0]> = {}) => (
    <FormField
      label={label}
      error={errors[field]}
      required={field === 'name'}
      optional={field !== 'name'}
    >
      {(props) => (
        <Input
          {...props}
          {...extra}
          value={values[field]}
          disabled={readOnly}
          onChange={(event) => set(field)(event.target.value)}
        />
      )}
    </FormField>
  );

  return (
    <form onSubmit={(event) => void submit(event)} noValidate className="flex flex-col gap-5">
      {serverError && <Alert tone="danger">{serverError}</Alert>}
      {saved && organization && <Alert tone="success">Informations enregistrées.</Alert>}
      <div className="grid gap-5 sm:grid-cols-2">
        {text('name', 'Nom de l’organisation', { maxLength: 150, autoComplete: 'organization' })}
        {text('legalName', 'Raison sociale', { maxLength: 200 })}
        {text('registrationNumber', 'RCCM', { maxLength: 64 })}
        {text('taxId', 'NINEA', { maxLength: 64 })}
        {text('email', 'Email', { type: 'email', maxLength: 254 })}
        {text('phone', 'Téléphone', {
          type: 'tel',
          inputMode: 'tel',
          placeholder: '+221 33 123 45 67',
        })}
        {text('website', 'Site web', { type: 'url', placeholder: 'https://entreprise.sn' })}
        {text('city', 'Ville', { maxLength: 100 })}
        <div className="sm:col-span-2">{text('addressLine', 'Adresse', { maxLength: 255 })}</div>
        <FormField label="Couleur de marque" error={errors.brandColor}>
          {(props) => (
            <div className="flex items-center gap-3">
              <input
                type="color"
                aria-label="Choisir la couleur de marque"
                value={isColor(values.brandColor) ? values.brandColor : '#2445D8'}
                disabled={readOnly}
                onChange={(event) => set('brandColor')(event.target.value.toUpperCase())}
                className="size-11 shrink-0 cursor-pointer rounded-lg border border-line bg-white p-1"
              />
              <Input
                {...props}
                value={values.brandColor}
                maxLength={7}
                disabled={readOnly}
                onChange={(event) => set('brandColor')(event.target.value)}
              />
            </div>
          )}
        </FormField>
      </div>
      {!readOnly && (
        <Button type="submit" loading={pending} className="self-start">
          {submitLabel}
        </Button>
      )}
    </form>
  );
}
