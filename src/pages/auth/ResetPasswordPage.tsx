import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Button, ButtonLink } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { TextLink } from '@/components/ui/TextLink';
import { routes } from '@/constants/routes';
import { authService } from '@/features/auth/api';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { DemoModeNotice } from '@/features/auth/components/DemoModeNotice';
import { PasswordChecklist } from '@/features/auth/components/PasswordChecklist';
import { PasswordInput } from '@/features/auth/components/PasswordInput';
import { applyServerErrors } from '@/lib/form-errors';
import { resetPasswordSchema, type ResetPasswordFormValues } from '@/schemas/auth';
import type { LoginNotice } from './LoginPage';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() ?? '';
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });
  const password = useWatch({ control, name: 'password' });

  const onSubmit = handleSubmit(async ({ password: newPassword }) => {
    try {
      await authService.resetPassword({ token, newPassword });
      const state: LoginNotice = {
        notice:
          'Votre mot de passe a été modifié. Par sécurité, toutes vos sessions ont été fermées : connectez-vous avec votre nouveau mot de passe.',
      };
      navigate(routes.login, { replace: true, state });
    } catch (error) {
      applyServerErrors(
        error,
        setError,
        { newPassword: 'password' },
        { WEAK_PASSWORD: 'password' },
      );
    }
  });

  if (!token) {
    return (
      <AuthLayout
        title="Lien incomplet"
        description="Ce lien de réinitialisation ne contient pas de jeton. Ouvrez le lien reçu par email tel quel, ou demandez-en un nouveau."
      >
        <DemoModeNotice variant="token" />
        <ButtonLink to={routes.forgotPassword} size="lg" fullWidth>
          Demander un nouveau lien
        </ButtonLink>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Choisissez un nouveau mot de passe"
      description="Il remplacera l’ancien, et toutes vos sessions ouvertes seront fermées."
      footer={<TextLink to={routes.login}>Retour à la connexion</TextLink>}
    >
      <DemoModeNotice variant="token" />
      {errors.root?.server && (
        <Alert
          tone="danger"
          className="mb-6"
          action={
            <TextLink to={routes.forgotPassword} arrow>
              Demander un nouveau lien
            </TextLink>
          }
        >
          {errors.root.server.message}
        </Alert>
      )}
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        <div className="flex flex-col gap-3">
          <FormField label="Nouveau mot de passe" error={errors.password?.message}>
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
          <PasswordChecklist id="criteres-mot-de-passe" password={password} />
        </div>
        <FormField label="Confirmer le mot de passe" error={errors.confirmPassword?.message}>
          {(field) => (
            <PasswordInput
              {...field}
              {...register('confirmPassword')}
              autoComplete="new-password"
            />
          )}
        </FormField>
        <Button type="submit" size="lg" fullWidth loading={isSubmitting} className="mt-2">
          Enregistrer le mot de passe
        </Button>
      </form>
    </AuthLayout>
  );
}
