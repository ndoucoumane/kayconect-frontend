import { zodResolver } from '@hookform/resolvers/zod';
import { MailCheck } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { TextLink } from '@/components/ui/TextLink';
import { routes } from '@/constants/routes';
import { authService } from '@/features/auth/api';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { DemoModeNotice } from '@/features/auth/components/DemoModeNotice';
import { PasswordChecklist } from '@/features/auth/components/PasswordChecklist';
import { PasswordInput } from '@/features/auth/components/PasswordInput';
import { ResendVerification } from '@/features/auth/components/ResendVerification';
import { applyServerErrors } from '@/lib/form-errors';
import { registerSchema, type RegisterFormInput, type RegisterFormValues } from '@/schemas/auth';

export function RegisterPage() {
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormInput, unknown, RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
      acceptTerms: false,
    },
  });
  const [password, email] = useWatch({ control, name: ['password', 'email'] });

  const onSubmit = handleSubmit(async ({ acceptTerms: _accepted, phone, ...values }) => {
    try {
      await authService.register({ ...values, phone: phone || undefined, locale: 'fr' });
      setRegisteredEmail(values.email);
    } catch (error) {
      applyServerErrors(error, setError, {}, { WEAK_PASSWORD: 'password' });
    }
  });

  if (registeredEmail) {
    return (
      <AuthLayout
        title="Vérifiez votre boîte mail"
        description={
          <>
            Si l’adresse <strong className="text-fg">{registeredEmail}</strong> n’est pas déjà
            associée à un compte, vous allez recevoir un email pour la confirmer. Cliquez sur le
            lien qu’il contient pour activer votre compte.
          </>
        }
        footer={
          <>
            Adresse déjà confirmée ? <TextLink to={routes.login}>Se connecter</TextLink>
          </>
        }
      >
        <DemoModeNotice variant="email" />
        <div className="mb-6 flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          <MailCheck aria-hidden="true" className="size-7" />
        </div>
        <p className="text-sm text-fg-muted">
          Pensez à vérifier vos courriers indésirables. Le lien reste valable pendant une durée
          limitée.
        </p>
        <ResendVerification email={registeredEmail} className="mt-6" />
        <ButtonLink to={routes.login} variant="secondary" size="lg" fullWidth className="mt-3">
          Aller à la connexion
        </ButtonLink>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Créez votre carte"
      description="Quelques informations suffisent pour ouvrir votre compte. C’est gratuit."
      footer={
        <>
          Déjà un compte ? <TextLink to={routes.login}>Se connecter</TextLink>
        </>
      }
    >
      <DemoModeNotice variant="email" />
      {errors.root?.server && (
        <Alert tone="danger" className="mb-6">
          {errors.root.server.message}
        </Alert>
      )}

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Prénom" required error={errors.firstName?.message}>
            {(field) => <Input {...field} {...register('firstName')} autoComplete="given-name" />}
          </FormField>
          <FormField label="Nom" required error={errors.lastName?.message}>
            {(field) => <Input {...field} {...register('lastName')} autoComplete="family-name" />}
          </FormField>
        </div>

        <FormField label="Adresse email" required error={errors.email?.message}>
          {(field) => (
            <Input
              {...field}
              {...register('email')}
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="nom@entreprise.sn"
            />
          )}
        </FormField>

        <FormField
          label="Téléphone"
          optional
          hint="Au format international, par exemple +221 77 123 45 67."
          error={errors.phone?.message}
        >
          {(field) => (
            <Input
              {...field}
              {...register('phone')}
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              placeholder="+221 77 123 45 67"
            />
          )}
        </FormField>

        <div className="flex flex-col gap-3">
          <FormField label="Mot de passe" required error={errors.password?.message}>
            {(field) => (
              <PasswordInput
                {...field}
                {...register('password')}
                autoComplete="new-password"
                aria-describedby={[field['aria-describedby'], 'criteres-mot-de-passe']
                  .filter(Boolean)
                  .join(' ')}
              />
            )}
          </FormField>
          <PasswordChecklist id="criteres-mot-de-passe" password={password} email={email} />
        </div>

        <div className="flex flex-col gap-2">
          <Checkbox
            {...register('acceptTerms')}
            aria-invalid={errors.acceptTerms ? true : undefined}
            label={
              <>
                J’accepte les{' '}
                <Link to={routes.terms} className="text-accent underline underline-offset-2">
                  conditions générales
                </Link>{' '}
                et la{' '}
                <Link to={routes.privacy} className="text-accent underline underline-offset-2">
                  politique de confidentialité
                </Link>
              </>
            }
          />
          {errors.acceptTerms && (
            <p className="text-sm font-medium text-danger-600">{errors.acceptTerms.message}</p>
          )}
        </div>

        <Button type="submit" size="lg" fullWidth loading={isSubmitting} className="mt-2">
          Créer mon compte
        </Button>
      </form>
    </AuthLayout>
  );
}
