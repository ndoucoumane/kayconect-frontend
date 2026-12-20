import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Monitor, Smartphone } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/StatePanel';
import { Eyebrow, Heading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import {
  sessionsQuery,
  useChangePassword,
  useRevokeSession,
  useUpdateAccount,
} from '@/features/account/queries';
import { isDemoMode } from '@/features/auth/api';
import { PasswordChecklist } from '@/features/auth/components/PasswordChecklist';
import { PasswordInput } from '@/features/auth/components/PasswordInput';
import { ResendVerification } from '@/features/auth/components/ResendVerification';
import { useAuth } from '@/features/auth/session/use-auth';
import { applyServerErrors } from '@/lib/form-errors';
import { formatDateTime, formatLongDate } from '@/lib/format';
import { describeDevice, isMobileDevice } from '@/lib/user-agent';
import {
  accountSchema,
  changePasswordSchema,
  type AccountFormInput,
  type AccountFormValues,
  type ChangePasswordFormValues,
} from '@/schemas/auth';
import { toApiError } from '@/services/api/api-error';
import type { Account, AccountSession } from '@/types/auth';

function SettingsSection({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-5 sm:p-7"
    >
      <div className="flex flex-col gap-1">
        <h2 id={id} className="text-title-sm text-ink">
          {title}
        </h2>
        <p className="text-sm text-fg-muted">{description}</p>
      </div>
      {children}
    </section>
  );
}

function AccountSection({ account }: { account: Account }) {
  const update = useUpdateAccount();
  const [saved, setSaved] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<AccountFormInput, unknown, AccountFormValues>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      firstName: account.firstName,
      lastName: account.lastName,
      phone: account.phone ?? '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSaved(false);
    try {
      await update.mutateAsync({
        firstName: values.firstName,
        lastName: values.lastName,
        phone: values.phone || undefined,
        // Interface uniquement en français pour l'instant : la langue enregistrée est conservée.
        locale: account.locale ?? 'fr',
      });
      reset(values);
      setSaved(true);
    } catch (error) {
      applyServerErrors(error, setError);
    }
  });

  return (
    <SettingsSection
      id="informations"
      title="Informations personnelles"
      description="Votre nom apparaît dans votre espace et dans les emails de KayConnect. Les informations de vos cartes se modifient dans l’éditeur de chaque carte."
    >
      <div className="flex flex-col gap-2 rounded-xl bg-mist p-4 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-ink">Adresse email</span>
          {account.emailVerified ? (
            <Badge tone="success">Confirmée</Badge>
          ) : (
            <Badge tone="warning">À confirmer</Badge>
          )}
        </div>
        <p className="break-all text-ink">{account.email}</p>
        <p className="text-steel-600">
          Elle sert à vous connecter et ne peut pas être modifiée ici. Compte créé le{' '}
          {formatLongDate(account.createdAt)}.
        </p>
        {!account.emailVerified && <ResendVerification email={account.email} />}
      </div>

      {saved && !isDirty && <Alert tone="success">Vos informations ont été enregistrées.</Alert>}
      {errors.root?.server && <Alert tone="danger">{errors.root.server.message}</Alert>}

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Prénom" required error={errors.firstName?.message}>
            {(field) => <Input {...field} {...register('firstName')} autoComplete="given-name" />}
          </FormField>
          <FormField label="Nom" required error={errors.lastName?.message}>
            {(field) => <Input {...field} {...register('lastName')} autoComplete="family-name" />}
          </FormField>
        </div>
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
            />
          )}
        </FormField>
        <Button type="submit" loading={isSubmitting} disabled={!isDirty} className="self-start">
          Enregistrer
        </Button>
      </form>
    </SettingsSection>
  );
}

function PasswordSection({ account }: { account: Account }) {
  const change = useChangePassword();
  const [saved, setSaved] = useState(false);
  const schema = useMemo(() => changePasswordSchema(account.email), [account.email]);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: '', password: '', confirmPassword: '' },
  });
  const password = useWatch({ control, name: 'password' });

  const onSubmit = handleSubmit(async ({ currentPassword, password: newPassword }) => {
    setSaved(false);
    try {
      await change.mutateAsync({ currentPassword, newPassword });
      reset();
      setSaved(true);
    } catch (error) {
      applyServerErrors(
        error,
        setError,
        { newPassword: 'password' },
        {
          INVALID_CURRENT_PASSWORD: 'currentPassword',
          PASSWORD_UNCHANGED: 'password',
          WEAK_PASSWORD: 'password',
        },
      );
    }
  });

  return (
    <SettingsSection
      id="mot-de-passe"
      title="Mot de passe"
      description="Après le changement, vos autres appareils sont déconnectés ; celui-ci reste connecté."
    >
      {saved && (
        <Alert tone="success">
          Votre mot de passe a été modifié. Vos autres appareils ont été déconnectés.
        </Alert>
      )}
      {errors.root?.server && <Alert tone="danger">{errors.root.server.message}</Alert>}
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        <FormField label="Mot de passe actuel" error={errors.currentPassword?.message}>
          {(field) => (
            <PasswordInput
              {...field}
              {...register('currentPassword')}
              autoComplete="current-password"
            />
          )}
        </FormField>
        <div className="flex flex-col gap-3">
          <FormField label="Nouveau mot de passe" error={errors.password?.message}>
            {(field) => (
              <PasswordInput
                {...field}
                {...register('password')}
                autoComplete="new-password"
                aria-describedby={[field['aria-describedby'], 'criteres-nouveau-mot-de-passe']
                  .filter(Boolean)
                  .join(' ')}
              />
            )}
          </FormField>
          <PasswordChecklist
            id="criteres-nouveau-mot-de-passe"
            password={password}
            email={account.email}
          />
        </div>
        <FormField
          label="Confirmer le nouveau mot de passe"
          error={errors.confirmPassword?.message}
        >
          {(field) => (
            <PasswordInput
              {...field}
              {...register('confirmPassword')}
              autoComplete="new-password"
            />
          )}
        </FormField>
        <Button type="submit" loading={isSubmitting} className="self-start">
          Changer le mot de passe
        </Button>
      </form>
    </SettingsSection>
  );
}

function SessionItem({ session }: { session: AccountSession }) {
  const revoke = useRevokeSession();
  const Icon = isMobileDevice(session.userAgent) ? Smartphone : Monitor;
  const device = describeDevice(session.userAgent);
  return (
    <li className="flex flex-wrap items-center gap-4 py-4 first:pt-0 last:pb-0">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-mist text-steel-600">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 font-semibold text-ink">
          {device}
          {session.current && <Badge tone="brand">Cet appareil</Badge>}
        </p>
        <p className="text-sm text-steel-600">
          {session.lastUsedAt
            ? `Dernière activité le ${formatDateTime(session.lastUsedAt)}`
            : `Connecté le ${formatDateTime(session.createdAt)}`}
          {session.ipAddress && ` · ${session.ipAddress}`}
        </p>
        {revoke.isError && (
          <p role="alert" className="mt-1 text-sm text-danger-700">
            {toApiError(revoke.error).message}
          </p>
        )}
      </div>
      {!session.current && (
        <Button
          variant="secondary"
          size="sm"
          loading={revoke.isPending}
          onClick={() => revoke.mutate(session.id)}
          aria-label={`Déconnecter ${device}`}
        >
          Déconnecter
        </Button>
      )}
    </li>
  );
}

function SessionsSection() {
  const sessions = useQuery(sessionsQuery());
  return (
    <SettingsSection
      id="appareils"
      title="Appareils connectés"
      description="Les navigateurs et téléphones où votre compte est ouvert. Déconnectez ceux que vous ne reconnaissez pas, puis changez votre mot de passe."
    >
      {sessions.isError ? (
        <ErrorState
          title="Les appareils connectés n’ont pas pu être chargés"
          onRetry={() => void sessions.refetch()}
        />
      ) : !sessions.data ? (
        <div aria-busy="true" className="flex flex-col gap-3">
          <Skeleton className="h-14 rounded-xl" />
          <Skeleton className="h-14 rounded-xl" />
        </div>
      ) : (
        <ul aria-label="Appareils connectés" className="flex flex-col divide-y divide-line">
          {sessions.data.map((session) => (
            <SessionItem key={session.id} session={session} />
          ))}
        </ul>
      )}
    </SettingsSection>
  );
}

/** Paramètres du compte : informations personnelles, mot de passe et appareils connectés. */
export function SettingsPage() {
  const { account } = useAuth();
  if (!account) return null;
  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <title>{`Paramètres — ${brand.name}`}</title>
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Eyebrow>Paramètres</Eyebrow>
          {isDemoMode && <Badge tone="warning">Démonstration</Badge>}
        </div>
        <Heading as="h1" size="lg">
          Votre compte
        </Heading>
        <p className="text-fg-muted">Vos informations, votre mot de passe et vos appareils.</p>
      </header>
      <AccountSection account={account} />
      <PasswordSection account={account} />
      <SessionsSection />
    </div>
  );
}
