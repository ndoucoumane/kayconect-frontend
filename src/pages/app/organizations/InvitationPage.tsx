import { useQuery } from '@tanstack/react-query';
import { Building2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/StatePanel';
import { Heading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { routes } from '@/constants/routes';
import { organizationsService } from '@/features/organizations/api';
import { roleMeta } from '@/features/organizations/permissions';
import { useAcceptInvitation, useDeclineInvitation } from '@/features/organizations/queries';
import { formatLongDate } from '@/lib/format';
import { toApiError } from '@/services/api/api-error';

/** Lien d'invitation reçu par email (`?token=`) : rejoindre ou refuser l'organisation. */
export function InvitationPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() ?? '';
  const invitation = useQuery({
    queryKey: ['organizations', 'invitation', token],
    queryFn: () => organizationsService.resolveInvitation(token),
    enabled: Boolean(token),
    retry: false,
  });
  const accept = useAcceptInvitation();
  const decline = useDeclineInvitation();
  const [declined, setDeclined] = useState(false);

  if (!token) {
    return (
      <ErrorState
        title="Lien d’invitation incomplet"
        description="Ouvrez le lien reçu par email tel quel, ou retrouvez vos invitations dans l’espace Entreprise."
      />
    );
  }
  if (invitation.isError) {
    return (
      <div className="flex max-w-xl flex-col gap-4">
        <Alert tone="danger" title="Invitation indisponible">
          {toApiError(invitation.error).message}
        </Alert>
        <ButtonLink to={routes.appOrganizations} variant="secondary" className="self-start">
          Voir mes organisations
        </ButtonLink>
      </div>
    );
  }
  if (!invitation.data) return <Skeleton className="h-64 max-w-xl rounded-2xl" />;

  const data = invitation.data;
  const pending = data.status === 'PENDING';
  const error = accept.error ?? decline.error;

  return (
    <section className="flex max-w-xl flex-col gap-5 rounded-2xl border border-line bg-white p-6 sm:p-8">
      <title>{`Invitation — ${brand.name}`}</title>
      <span className="flex size-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
        <Building2 aria-hidden="true" className="size-6" />
      </span>
      <Heading as="h1" size="md">
        Rejoindre {data.organizationName}
      </Heading>
      <p className="text-fg-muted">
        {data.invitedBy ? `${data.invitedBy} vous invite` : 'Vous êtes invité'} comme{' '}
        <strong className="text-ink">{roleMeta[data.role].label.toLowerCase()}</strong> :{' '}
        {roleMeta[data.role].description.toLowerCase()}
      </p>
      {pending ? (
        <p className="text-sm text-steel-600">
          Invitation valable jusqu’au {formatLongDate(data.expiresAt)}.
        </p>
      ) : (
        <Alert tone="warning">
          Cette invitation n’est plus valable (déjà traitée, révoquée ou expirée).
        </Alert>
      )}
      {declined && <Alert tone="success">Invitation refusée.</Alert>}
      {error && <Alert tone="danger">{toApiError(error).message}</Alert>}
      {pending && !declined && (
        <div className="flex flex-wrap gap-3">
          <Button
            loading={accept.isPending}
            onClick={() =>
              accept.mutate(data.id, {
                onSuccess: () =>
                  navigate(routes.appOrganization(data.organizationId), { replace: true }),
              })
            }
          >
            Rejoindre l’organisation
          </Button>
          <Button
            variant="secondary"
            loading={decline.isPending}
            onClick={() => decline.mutate(data.id, { onSuccess: () => setDeclined(true) })}
          >
            Refuser
          </Button>
        </div>
      )}
    </section>
  );
}
