import { zodResolver } from '@hookform/resolvers/zod';
import { MailCheck } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { TextLink } from '@/components/ui/TextLink';
import { routes } from '@/constants/routes';
import { authService } from '@/features/auth/api';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { DemoModeNotice } from '@/features/auth/components/DemoModeNotice';
import { applyServerErrors } from '@/lib/form-errors';
import { emailOnlySchema, type EmailOnlyFormValues } from '@/schemas/auth';

export function ForgotPasswordPage() {
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<EmailOnlyFormValues>({
    resolver: zodResolver(emailOnlySchema),
    defaultValues: { email: '' },
  });

  const onSubmit = handleSubmit(async ({ email }) => {
    try {
      const { message } = await authService.forgotPassword(email);
      setConfirmation(message);
    } catch (error) {
      applyServerErrors(error, setError);
    }
  });

  const footer = (
    <>
      Vous vous souvenez de votre mot de passe ? <TextLink to={routes.login}>Se connecter</TextLink>
    </>
  );

  if (confirmation) {
    return (
      <AuthLayout title="Consultez votre boîte mail" footer={footer}>
        <DemoModeNotice variant="token" />
        <div className="mb-6 flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          <MailCheck aria-hidden="true" className="size-7" />
        </div>
        <Alert tone="success">{confirmation}</Alert>
        <p className="mt-6 text-sm text-fg-muted">
          Le lien de réinitialisation envoyé à{' '}
          <strong className="text-fg">{getValues('email')}</strong> est valable une heure. Pensez à
          vérifier vos courriers indésirables.
        </p>
        <Button
          variant="secondary"
          size="lg"
          fullWidth
          className="mt-6"
          onClick={() => setConfirmation(null)}
        >
          Utiliser une autre adresse
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Mot de passe oublié"
      description="Indiquez l’adresse email de votre compte : nous vous enverrons un lien pour choisir un nouveau mot de passe."
      footer={footer}
    >
      <DemoModeNotice variant="email" />
      {errors.root?.server && (
        <Alert tone="danger" className="mb-6">
          {errors.root.server.message}
        </Alert>
      )}
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        <FormField label="Adresse email" error={errors.email?.message}>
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
        <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
          Recevoir le lien
        </Button>
      </form>
    </AuthLayout>
  );
}
