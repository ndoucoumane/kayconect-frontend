import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { TextLink } from '@/components/ui/TextLink';
import { routes } from '@/constants/routes';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { DemoModeNotice } from '@/features/auth/components/DemoModeNotice';
import { PasswordInput } from '@/features/auth/components/PasswordInput';
import { safeRedirect } from '@/features/auth/session/safe-redirect';
import { useAuth } from '@/features/auth/session/use-auth';
import { applyServerErrors } from '@/lib/form-errors';
import { loginSchema, type LoginFormValues } from '@/schemas/auth';

/** Message transmis par une autre page (ex. après réinitialisation du mot de passe). */
export type LoginNotice = { notice?: string };

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const notice = (location.state as LoginNotice | null)?.notice;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', remember: true },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await login(values);
      navigate(safeRedirect(searchParams.get('redirection')), { replace: true });
    } catch (error) {
      applyServerErrors(error, setError);
    }
  });

  return (
    <AuthLayout
      variant="showcase"
      title="Bon retour parmi nous"
      description="Connectez-vous pour gérer vos cartes, vos contacts et vos statistiques."
      footer={
        <>
          Pas encore de compte ?{' '}
          <TextLink to={routes.register}>Créer ma carte gratuitement</TextLink>
        </>
      }
    >
      <DemoModeNotice variant="login" />
      {notice && (
        <Alert tone="success" className="mb-6">
          {notice}
        </Alert>
      )}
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

        <div className="flex flex-col gap-2">
          <FormField label="Mot de passe" error={errors.password?.message}>
            {(field) => (
              <PasswordInput {...field} {...register('password')} autoComplete="current-password" />
            )}
          </FormField>
          <Link
            to={routes.forgotPassword}
            className="w-fit self-end rounded-sm text-sm font-semibold text-accent focus-ring hover:underline"
          >
            Mot de passe oublié ?
          </Link>
        </div>

        <Checkbox label="Rester connecté sur cet appareil" {...register('remember')} />

        <Button type="submit" size="lg" fullWidth loading={isSubmitting} className="mt-2">
          Se connecter
        </Button>
      </form>
    </AuthLayout>
  );
}
