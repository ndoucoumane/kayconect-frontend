import { ImagePlus, LogOut, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { routes } from '@/constants/routes';
import { OrganizationForm } from '@/features/organizations/components/OrganizationForm';
import { OrganizationLogo } from '@/features/organizations/components/OrganizationLogo';
import { can } from '@/features/organizations/permissions';
import {
  useDeleteLogo,
  useLeaveOrganization,
  useUpdateOrganization,
  useUploadLogo,
} from '@/features/organizations/queries';
import { toApiError } from '@/services/api/api-error';
import { useOrganization } from '@/features/organizations/organization-context';

const MAX_LOGO_BYTES = 2 * 1024 * 1024;

/** Informations, logo et départ de l'organisation. */
export function OrganizationSettingsPage() {
  const navigate = useNavigate();
  const { organization, readOnly } = useOrganization();
  const update = useUpdateOrganization(organization.id);
  const upload = useUploadLogo(organization.id);
  const removeLogo = useDeleteLogo(organization.id);
  const leave = useLeaveOrganization(organization.id);
  const fileInput = useRef<HTMLInputElement>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [leaveError, setLeaveError] = useState<string | null>(null);
  const canUpdate = can(organization.myRole, 'ORGANIZATION_UPDATE') && !readOnly;
  const canBrand = can(organization.myRole, 'BRANDING_MANAGE') && !readOnly;

  return (
    <div className="flex flex-col gap-6">
      <section
        aria-labelledby="logo"
        className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-7"
      >
        <h2 id="logo" className="text-title-sm text-ink">
          Logo
        </h2>
        <div className="flex flex-wrap items-center gap-4">
          <OrganizationLogo organization={organization} className="size-20 text-lg" />
          {canBrand && (
            <div className="flex flex-wrap gap-2">
              <input
                ref={fileInput}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                className="sr-only"
                aria-label="Choisir un logo"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = '';
                  if (!file) return;
                  if (file.size > MAX_LOGO_BYTES) {
                    setLogoError('Le logo ne doit pas dépasser 2 Mo.');
                    return;
                  }
                  setLogoError(null);
                  upload.mutate(file, {
                    onError: (failure) => setLogoError(toApiError(failure).message),
                  });
                }}
              />
              <Button
                variant="secondary"
                size="sm"
                loading={upload.isPending}
                onClick={() => fileInput.current?.click()}
              >
                <ImagePlus aria-hidden="true" />
                {organization.logoUrl ? 'Remplacer' : 'Ajouter un logo'}
              </Button>
              {organization.logoUrl && (
                <Button
                  variant="ghost"
                  size="sm"
                  loading={removeLogo.isPending}
                  onClick={() =>
                    removeLogo.mutate(undefined, {
                      onError: (failure) => setLogoError(toApiError(failure).message),
                    })
                  }
                >
                  <Trash2 aria-hidden="true" />
                  Retirer
                </Button>
              )}
            </div>
          )}
        </div>
        <p className="text-sm text-steel-600">PNG, JPEG, WebP ou SVG, 2 Mo au plus.</p>
        {logoError && <Alert tone="danger">{logoError}</Alert>}
      </section>

      <section
        aria-labelledby="informations-organisation"
        className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-7"
      >
        <div>
          <h2 id="informations-organisation" className="text-title-sm text-ink">
            Informations
          </h2>
          <p className="mt-1 text-sm text-steel-600">
            Identifiant : <code className="font-mono">{organization.slug}</code> (non modifiable).
            Les informations légales figurent sur les factures de l’organisation.
          </p>
        </div>
        <OrganizationForm
          organization={organization}
          submitLabel="Enregistrer"
          readOnly={!canUpdate}
          onSubmit={(input) => update.mutateAsync(input)}
        />
      </section>

      <section
        aria-labelledby="quitter"
        className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 sm:p-7"
      >
        <h2 id="quitter" className="text-title-sm text-ink">
          Quitter l’organisation
        </h2>
        <p className="text-sm text-steel-600">
          Vous perdez l’accès à ses cartes, contacts et statistiques. Le dernier propriétaire doit
          d’abord désigner un autre propriétaire.
        </p>
        {leaveError && <Alert tone="danger">{leaveError}</Alert>}
        <Button
          variant="secondary"
          size="sm"
          className="self-start text-danger-700"
          onClick={() => setConfirmLeave(true)}
        >
          <LogOut aria-hidden="true" />
          Quitter l’organisation
        </Button>
      </section>

      <ConfirmDialog
        open={confirmLeave}
        onClose={() => setConfirmLeave(false)}
        onConfirm={() =>
          leave.mutate(undefined, {
            onSuccess: () => navigate(routes.appOrganizations, { replace: true }),
            onError: (failure) => {
              setConfirmLeave(false);
              setLeaveError(toApiError(failure).message);
            },
          })
        }
        pending={leave.isPending}
        tone="danger"
        title={`Quitter ${organization.name} ?`}
        description="Pour revenir, il faudra une nouvelle invitation."
        confirmLabel="Quitter l’organisation"
      />
    </div>
  );
}
