import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { KeyRound, Laptop, Monitor, Smartphone, UserRound, type LucideIcon } from 'lucide-react';
import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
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
import { cn } from '@/lib/cn';
import { formatDateTime, formatLongDate, initials } from '@/lib/format';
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

/**
 * Bloc de paramètres : en-tête (icône, titre, description), contenu et, pour un formulaire,
 * pied avec une précision et le bouton d'enregistrement.
 */
function SettingsSection({
  id,
  icon: Icon,
  title,
  description,
  children,
  form,
}: {
  id: string;
  icon: LucideIcon;
  title: string;
  description: string;
  children: ReactNode;
  form?: { onSubmit: (event: FormEvent<HTMLFormElement>) => void; note: string; action: ReactNode };
}) {
  const body = <div className="flex flex-col gap-5 p-5 sm:p-7">{children}</div>;
  return (
    <section
      aria-labelledby={id}
      className="overflow-hidden rounded-2xl border border-line bg-white shadow-xs"
    >
      <header className="flex items-start gap-4 border-b border-line px-5 py-5 sm:px-7">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id={id} className="text-title-sm text-ink">
            {title}
          </h2>
          <p className="text-sm text-fg-muted">{description}</p>
        </div>
      </header>
      {form ? (
        <form onSubmit={form.onSubmit} noValidate>
          {body}
          <div className="flex flex-col gap-3 border-t border-line bg-mist/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <p className="text-xs text-steel-600">{form.note}</p>
            {form.action}
          </div>
        </form>
      ) : (
        body
      )}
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
      icon={UserRound}
      title="Informations personnelles"
      description="Votre nom apparaît dans votre espace et dans les emails de ElysCard. Les informations de vos cartes se modifient dans l’éditeur de chaque carte."
      form={{
        onSubmit,
        note: 'L’adresse email sert à vous connecter et ne peut pas être modifiée ici.',
        action: (
          <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
            Enregistrer
          </Button>
        ),
      }}
    >
      <div className="flex flex-col gap-4 rounded-xl border border-line bg-mist/50 p-4 sm:flex-row sm:items-center">
        <span
          aria-hidden="true"
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-600 text-base font-extrabold text-white"
        >
          {initials(account.firstName, account.lastName)}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-ink">Adresse email</span>
            {account.emailVerified ? (
              <Badge tone="success">Confirmée</Badge>
            ) : (
              <Badge tone="warning">À confirmer</Badge>
            )}
          </div>
          <p className="break-all text-ink">{account.email}</p>
          <p className="text-steel-600">Compte créé le {formatLongDate(account.createdAt)}.</p>
          {!account.emailVerified && <ResendVerification email={account.email} />}
        </div>
      </div>

      {saved && !isDirty && <Alert tone="success">Vos informations ont été enregistrées.</Alert>}
      {errors.root?.server && <Alert tone="danger">{errors.root.server.message}</Alert>}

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
          <Input {...field} {...register('phone')} type="tel" autoComplete="tel" inputMode="tel" />
        )}
      </FormField>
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
      icon={KeyRound}
      title="Mot de passe"
      description="Choisissez un mot de passe que vous n’utilisez sur aucun autre site."
      form={{
        onSubmit,
        note: 'Après le changement, vos autres appareils sont déconnectés ; celui-ci reste connecté.',
        action: (
          <Button type="submit" loading={isSubmitting}>
            Changer le mot de passe
          </Button>
        ),
      }}
    >
      {saved && (
        <Alert tone="success">
          Votre mot de passe a été modifié. Vos autres appareils ont été déconnectés.
        </Alert>
      )}
      {errors.root?.server && <Alert tone="danger">{errors.root.server.message}</Alert>}
      <FormField label="Mot de passe actuel" error={errors.currentPassword?.message}>
        {(field) => (
          <PasswordInput
            {...field}
            {...register('currentPassword')}
            autoComplete="current-password"
          />
        )}
      </FormField>
      <div className="grid gap-5 sm:grid-cols-2">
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
      </div>
      <div className="rounded-xl border border-line bg-mist/50 p-4">
        <PasswordChecklist
          id="criteres-nouveau-mot-de-passe"
          password={password}
          email={account.email}
        />
      </div>
    </SettingsSection>
  );
}

function SessionItem({ session }: { session: AccountSession }) {
  const revoke = useRevokeSession();
  const Icon = isMobileDevice(session.userAgent) ? Smartphone : Monitor;
  const device = describeDevice(session.userAgent);
  return (
    <li
      className={cn(
        'flex flex-wrap items-center gap-4 rounded-xl border p-4',
        session.current ? 'border-brand-100 bg-brand-50/60' : 'border-line',
      )}
    >
      <span
        className={cn(
          'flex size-10 shrink-0 items-center justify-center rounded-xl',
          session.current
            ? 'bg-white text-brand-600 ring-1 ring-brand-100'
            : 'bg-mist text-steel-600',
        )}
      >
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
      icon={Laptop}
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
        <ul aria-label="Appareils connectés" className="flex flex-col gap-3">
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
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
      <title>{`Paramètres — ${brand.name}`}</title>
      <header className="flex flex-col items-center gap-3 text-center">
        <div className="flex flex-wrap items-center justify-center gap-2">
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
