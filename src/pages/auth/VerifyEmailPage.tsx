import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { CircleCheck } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSearchParams } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Button, ButtonLink } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { routes } from '@/constants/routes';
import { authService } from '@/features/auth/api';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { DemoModeNotice } from '@/features/auth/components/DemoModeNotice';
import { useAuth } from '@/features/auth/session/use-auth';
import { applyServerErrors } from '@/lib/form-errors';
import { toApiError } from '@/services/api/api-error';
import { emailOnlySchema, type EmailOnlyFormValues } from '@/schemas/auth';

/** Formulaire de renvoi du lien, affiché lorsque la vérification échoue. */
function ResendForm() {
  const [message, setMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<EmailOnlyFormValues>({
    resolver: zodResolver(emailOnlySchema),
    defaultValues: { email: '' },
  });

  const onSubmit = handleSubmit(async ({ email }) => {
    try {
      setMessage((await authService.resendVerification(email)).message);
    } catch (error) {
      applyServerErrors(error, setError);
    }
  });

  if (message) return <Alert tone="success">{message}</Alert>;

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      {errors.root?.server && <Alert tone="danger">{errors.root.server.message}</Alert>}
      <FormField label="Adresse email du compte" error={errors.email?.message}>
        {(field) => (
          <Input
            {...field}
            {...register('email')}
            type="email"
            autoComplete="email"
            inputMode="email"
          />
        )}
      </FormField>
      <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
        Recevoir un nouveau lien
      </Button>
    </form>
  );
}

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() ?? '';
  const { status } = useAuth();

  // useQuery déduplique l'appel : le jeton est à usage unique, il ne doit être envoyé qu'une fois.
  const verification = useQuery({
    queryKey: ['auth', 'verify-email', token],
    queryFn: async () => {
      await authService.verifyEmail(token);
      return true;
    },
    enabled: token.length > 0,
    retry: false,
    staleTime: Infinity,
    gcTime: Infinity,
  });

  if (!token || verification.isError) {
    return (
      <AuthLayout
        title={token ? 'Lien invalide ou expiré' : 'Lien incomplet'}
        description={
          token
            ? toApiError(verification.error).message
            : 'Ce lien de confirmation ne contient pas de jeton. Saisissez votre adresse pour en recevoir un nouveau.'
        }
      >
        <DemoModeNotice variant="token" />
        <ResendForm />
      </AuthLayout>
    );
  }

  if (verification.isPending) {
    return (
      <AuthLayout title="Confirmation de votre adresse">
        <div className="flex items-center gap-3 text-fg-muted">
          <Spinner label="Vérification en cours…" />
          Vérification en cours…
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Adresse email confirmée"
      description="Votre compte est activé. Vous pouvez maintenant créer et partager votre carte."
    >
      <div className="mb-8 flex size-14 items-center justify-center rounded-2xl bg-success-50 text-success-600">
        <CircleCheck aria-hidden="true" className="size-7" />
      </div>
      {status === 'authenticated' ? (
        <ButtonLink to={routes.app} size="lg" fullWidth>
          Accéder à mon espace
        </ButtonLink>
      ) : (
        <ButtonLink to={routes.login} size="lg" fullWidth>
          Se connecter
        </ButtonLink>
      )}
    </AuthLayout>
  );
}
