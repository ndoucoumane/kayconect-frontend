import { zodResolver } from '@hookform/resolvers/zod';
import { CircleCheck } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Dialog } from '@/components/ui/Dialog';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { routes } from '@/constants/routes';
import { applyServerErrors } from '@/lib/form-errors';
import {
  contactRequestSchema,
  type ContactRequestFormInput,
  type ContactRequestFormValues,
} from '@/schemas/contact';
import { publicCardService } from '../api';

type ContactRequestDialogProps = {
  open: boolean;
  onClose: () => void;
  publicId: string;
  ownerName: string;
};

const blank = (value: string) => (value === '' ? undefined : value);

/** Le visiteur laisse ses coordonnées au titulaire de la carte (consentement obligatoire). */
export function ContactRequestDialog({
  open,
  onClose,
  publicId,
  ownerName,
}: ContactRequestDialogProps) {
  const [sent, setSent] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ContactRequestFormInput, unknown, ContactRequestFormValues>({
    resolver: zodResolver(contactRequestSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      company: '',
      jobTitle: '',
      message: '',
      consent: false,
      marketingConsent: false,
      website: '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const { message } = await publicCardService.submitContactRequest(publicId, {
        firstName: values.firstName,
        lastName: values.lastName,
        email: blank(values.email),
        phone: blank(values.phone),
        company: blank(values.company),
        jobTitle: blank(values.jobTitle),
        message: blank(values.message),
        consent: values.consent,
        marketingConsent: values.marketingConsent,
        website: blank(values.website),
      });
      setSent(message);
    } catch (error) {
      applyServerErrors(
        error,
        setError,
        {},
        { CONSENT_REQUIRED: 'consent', CONTACT_UNREACHABLE: 'email' },
      );
    }
  });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      dismissible={!isSubmitting}
      size="md"
      title={sent ? 'Coordonnées transmises' : 'Laisser mes coordonnées'}
      description={sent ? undefined : `${ownerName} pourra vous recontacter.`}
    >
      {sent ? (
        <div className="flex flex-col items-start gap-5">
          <p className="flex items-center gap-2 font-semibold text-success-700">
            <CircleCheck aria-hidden="true" className="size-5" />
            {sent}
          </p>
          <Button onClick={onClose}>Fermer</Button>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          {errors.root?.server && <Alert tone="danger">{errors.root.server.message}</Alert>}
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Prénom" required error={errors.firstName?.message}>
              {(field) => <Input {...field} {...register('firstName')} autoComplete="given-name" />}
            </FormField>
            <FormField label="Nom" required error={errors.lastName?.message}>
              {(field) => <Input {...field} {...register('lastName')} autoComplete="family-name" />}
            </FormField>
            <FormField
              label="Email"
              optional
              hint="Email ou téléphone : au moins l’un des deux."
              error={errors.email?.message}
            >
              {(field) => (
                <Input
                  {...field}
                  {...register('email')}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                />
              )}
            </FormField>
            <FormField
              label="Téléphone"
              optional
              hint="+221 77 123 45 67"
              error={errors.phone?.message}
            >
              {(field) => (
                <Input
                  {...field}
                  {...register('phone')}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                />
              )}
            </FormField>
            <FormField label="Entreprise" optional error={errors.company?.message}>
              {(field) => <Input {...field} {...register('company')} autoComplete="organization" />}
            </FormField>
            <FormField label="Fonction" optional error={errors.jobTitle?.message}>
              {(field) => (
                <Input {...field} {...register('jobTitle')} autoComplete="organization-title" />
              )}
            </FormField>
          </div>
          <FormField label="Message" optional error={errors.message?.message}>
            {(field) => <Textarea {...field} {...register('message')} rows={3} maxLength={1000} />}
          </FormField>
          {/* Champ piège anti-robot : invisible, hors de la navigation clavier et des lecteurs d'écran. */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label>
              Site web
              <input {...register('website')} tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <div className="flex flex-col gap-2">
            <Checkbox
              {...register('consent')}
              aria-invalid={errors.consent ? true : undefined}
              label={`J’accepte que mes coordonnées soient transmises à ${ownerName} pour être recontacté(e).`}
              description={
                <>
                  Elles ne sont communiquées qu’au titulaire de cette carte.{' '}
                  <Link to={routes.privacy} className="text-accent underline underline-offset-2">
                    Politique de confidentialité
                  </Link>
                </>
              }
            />
            {errors.consent && (
              <p className="text-sm font-medium text-danger-600">{errors.consent.message}</p>
            )}
          </div>
          <Checkbox
            {...register('marketingConsent')}
            label="J’accepte aussi de recevoir ses communications commerciales."
          />
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
              Annuler
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Transmettre mes coordonnées
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
