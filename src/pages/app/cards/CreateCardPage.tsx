import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import { PhoneFrame } from '@/components/shared/PhoneFrame';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { CharacterCount } from '@/components/ui/CharacterCount';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/StatePanel';
import { Eyebrow, Heading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { paths, routes } from '@/constants/routes';
import { useAuth } from '@/features/auth/session/use-auth';
import { AliasField } from '@/features/cards/components/AliasField';
import { CardPreviewContent } from '@/features/cards/components/CardPreviewContent';
import { cardsListQuery, useCreateCard } from '@/features/cards/queries';
import { useAliasReady } from '@/features/cards/use-alias-ready';
import { profilesListQuery, useCreateProfile } from '@/features/profiles/queries';
import { applyServerErrors } from '@/lib/form-errors';
import { cn } from '@/lib/cn';
import {
  createCardSchema,
  suggestAlias,
  type CreateCardFormInput,
  type CreateCardFormValues,
} from '@/schemas/card';
import type { ProfileSummary } from '@/types/profile';
import type { EditorNotice } from './CardEditorPage';

function CreateCardForm({
  profiles,
  isFirstCard,
}: {
  profiles: ProfileSummary[];
  isFirstCard: boolean;
}) {
  const { account } = useAuth();
  const navigate = useNavigate();
  const createProfile = useCreateProfile();
  const createCard = useCreateCard();
  const hasProfiles = profiles.length > 0;

  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateCardFormInput, unknown, CreateCardFormValues>({
    resolver: zodResolver(createCardSchema),
    defaultValues: {
      profileMode: hasProfiles ? 'existing' : 'new',
      profileId: profiles[0]?.id ?? '',
      firstName: account?.firstName ?? '',
      lastName: account?.lastName ?? '',
      jobTitle: '',
      companyName: '',
      label: isFirstCard ? 'Carte principale' : '',
      headline: '',
      alias: '',
    },
  });
  const values = useWatch({ control });
  const aliasReady = useAliasReady(values.alias ?? '');
  const selected = profiles.find((profile) => profile.id === values.profileId);
  const person =
    values.profileMode === 'existing' && selected
      ? selected
      : {
          firstName: values.firstName ?? '',
          lastName: values.lastName ?? '',
          jobTitle: values.jobTitle,
          companyName: values.companyName,
        };
  const suggestion = suggestAlias(`${person.firstName} ${person.lastName}`);

  const onSubmit = handleSubmit(async (form) => {
    if (!aliasReady) {
      setError('alias', { message: 'Choisissez un alias disponible, ou laissez le champ vide.' });
      return;
    }
    try {
      const profileId =
        form.profileMode === 'existing'
          ? form.profileId
          : (
              await createProfile.mutateAsync({
                firstName: form.firstName,
                lastName: form.lastName,
                jobTitle: form.jobTitle || undefined,
                companyName: form.companyName || undefined,
                professionalEmail: account?.email,
                phone: account?.phone,
              })
            ).id;
      const card = await createCard.mutateAsync({
        profileId,
        label: form.label,
        headline: form.headline || undefined,
        alias: form.alias || undefined,
      });
      navigate(paths.editCard(card.id), {
        replace: true,
        state: {
          notice:
            'Carte créée en brouillon. Complétez votre profil, vérifiez l’aperçu, puis publiez-la.',
        } satisfies EditorNotice,
      });
    } catch (error) {
      applyServerErrors(
        error,
        setError,
        {},
        {
          ALIAS_ALREADY_USED: 'alias',
          ALIAS_RESERVED: 'alias',
          ALIAS_INVALID: 'alias',
        },
      );
    }
  });

  return (
    <div className="grid grid-cols-1 gap-10 xl:grid-cols-[minmax(0,1fr)_320px]">
      <form onSubmit={onSubmit} noValidate className="flex min-w-0 flex-col gap-6">
        {errors.root?.server && <Alert tone="danger">{errors.root.server.message}</Alert>}

        <section
          aria-labelledby="profil-titre"
          className="rounded-2xl border border-line bg-white p-5 sm:p-7"
        >
          <h2 id="profil-titre" className="text-title-sm text-ink">
            1. Profil affiché
          </h2>
          <p className="mt-1 text-sm text-steel-600">
            Le profil réunit vos informations professionnelles ; plusieurs cartes peuvent partager
            le même profil.
          </p>

          {hasProfiles && (
            <fieldset className="mt-5 flex flex-col gap-2">
              <legend className="sr-only">Choisir le profil</legend>
              {profiles.map((profile) => (
                <label
                  key={profile.id}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-xl border border-line p-4 transition-colors',
                    'has-checked:border-brand-600 has-checked:bg-brand-50/50 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-600',
                  )}
                >
                  <input
                    type="radio"
                    value={profile.id}
                    checked={values.profileMode === 'existing' && values.profileId === profile.id}
                    onChange={() => {
                      setValue('profileMode', 'existing');
                      setValue('profileId', profile.id);
                    }}
                    className="size-4 accent-brand-600"
                  />
                  <span className="min-w-0">
                    <span className="block font-semibold text-ink">
                      {profile.firstName} {profile.lastName}
                    </span>
                    <span className="block truncate text-sm text-steel-600">
                      {[profile.jobTitle, profile.companyName].filter(Boolean).join(' · ') ||
                        'Profil sans fonction'}
                    </span>
                  </span>
                </label>
              ))}
              <label
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-line p-4 transition-colors',
                  'has-checked:border-brand-600 has-checked:bg-brand-50/50 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-600',
                )}
              >
                <input
                  type="radio"
                  checked={values.profileMode === 'new'}
                  onChange={() => setValue('profileMode', 'new')}
                  className="size-4 accent-brand-600"
                />
                <span className="font-semibold text-ink">Créer un nouveau profil</span>
              </label>
              {errors.profileId && (
                <p className="text-sm font-medium text-danger-600">{errors.profileId.message}</p>
              )}
            </fieldset>
          )}

          {values.profileMode === 'new' && (
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <FormField label="Prénom" required error={errors.firstName?.message}>
                {(field) => (
                  <Input {...field} {...register('firstName')} autoComplete="given-name" />
                )}
              </FormField>
              <FormField label="Nom" required error={errors.lastName?.message}>
                {(field) => (
                  <Input {...field} {...register('lastName')} autoComplete="family-name" />
                )}
              </FormField>
              <FormField label="Fonction" optional error={errors.jobTitle?.message}>
                {(field) => (
                  <Input
                    {...field}
                    {...register('jobTitle')}
                    placeholder="Directrice commerciale"
                  />
                )}
              </FormField>
              <FormField label="Entreprise" optional error={errors.companyName?.message}>
                {(field) => <Input {...field} {...register('companyName')} />}
              </FormField>
            </div>
          )}
        </section>

        <section
          aria-labelledby="presentation-titre"
          className="rounded-2xl border border-line bg-white p-5 sm:p-7"
        >
          <h2 id="presentation-titre" className="text-title-sm text-ink">
            2. Présentation de la carte
          </h2>
          <div className="mt-5 flex flex-col gap-5">
            <FormField
              label="Nom de la carte"
              required
              hint="Visible par vous uniquement, pour retrouver vos cartes."
              error={errors.label?.message}
            >
              {(field) => (
                <Input {...field} {...register('label')} placeholder="Carte salon Dakar 2026" />
              )}
            </FormField>
            <div className="flex flex-col gap-1">
              <FormField
                label="Accroche"
                optional
                hint="Une phrase visible par vos contacts."
                error={errors.headline?.message}
              >
                {(field) => (
                  <Input
                    {...field}
                    {...register('headline')}
                    maxLength={150}
                    placeholder="Solutions digitales pour PME"
                  />
                )}
              </FormField>
              <CharacterCount value={values.headline ?? ''} max={150} />
            </div>
            <FormField label="Alias de la carte" optional error={errors.alias?.message}>
              {(fieldControl) => (
                <Controller
                  control={control}
                  name="alias"
                  render={({ field }) => (
                    <AliasField
                      value={field.value ?? ''}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      control={fieldControl}
                    />
                  )}
                />
              )}
            </FormField>
            {!values.alias && suggestion.length >= 3 && (
              <button
                type="button"
                onClick={() => setValue('alias', suggestion, { shouldValidate: true })}
                className="-mt-3 flex w-fit items-center gap-1.5 rounded-sm text-sm font-semibold text-accent focus-ring hover:underline"
              >
                <Sparkles aria-hidden="true" className="size-4" />
                Utiliser « {suggestion} »
              </button>
            )}
          </div>
        </section>

        <Alert tone="info">
          La carte est créée en <strong>brouillon</strong> : vous pourrez compléter votre profil et
          vérifier l’aperçu avant de la publier. Son lien permanent et son QR Code ne changeront
          plus.
        </Alert>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            disabled={isSubmitting}
            onClick={() => navigate(routes.appCards)}
          >
            Annuler
          </Button>
          <Button type="submit" loading={isSubmitting}>
            Créer la carte
          </Button>
        </div>
      </form>

      <aside aria-label="Aperçu en direct" className="hidden xl:block">
        <div className="sticky top-24 flex flex-col gap-3">
          <p className="text-center text-sm font-semibold text-steel-600">Aperçu</p>
          <PhoneFrame label="Aperçu de la nouvelle carte">
            <CardPreviewContent
              data={{
                firstName: person.firstName,
                lastName: person.lastName,
                jobTitle: person.jobTitle,
                companyName: person.companyName,
                headline: values.headline,
              }}
            />
          </PhoneFrame>
        </div>
      </aside>
    </div>
  );
}

/** Création d'une carte : choix ou création du profil, puis présentation. */
export function CreateCardPage() {
  const profiles = useQuery(profilesListQuery());
  const cards = useQuery(cardsListQuery());

  return (
    <div className="flex flex-col gap-8">
      <title>{`Créer une carte — ${brand.name}`}</title>
      <Link
        to={routes.appCards}
        className="flex w-fit items-center gap-1.5 rounded-sm text-sm font-semibold text-steel-600 focus-ring hover:text-ink"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Mes cartes
      </Link>
      <header className="flex flex-col gap-3">
        <Eyebrow>Nouvelle carte</Eyebrow>
        <Heading as="h1" size="lg">
          Créer une carte
        </Heading>
        <p className="text-fg-muted">
          Deux étapes suffisent ; vous compléterez ensuite votre profil dans l’éditeur.
        </p>
      </header>
      {profiles.isError || cards.isError ? (
        <ErrorState onRetry={() => void Promise.all([profiles.refetch(), cards.refetch()])} />
      ) : profiles.isPending || cards.isPending ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : (
        <CreateCardForm
          profiles={profiles.data.content}
          isFirstCard={cards.data.content.length === 0}
        />
      )}
    </div>
  );
}
