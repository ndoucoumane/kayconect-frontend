import { useQuery } from '@tanstack/react-query';
import { Check, Lock } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PhoneFrame } from '@/components/shared/PhoneFrame';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Skeleton } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/StatePanel';
import { CardPreviewContent } from '@/features/cards/components/CardPreviewContent';
import { applyOverrides, diffOverrides, readabilityIssues } from '@/features/design/design-logic';
import { templatesQuery } from '@/features/design/queries';
import { can } from '@/features/organizations/permissions';
import {
  organizationDesignQuery,
  useResetOrganizationDesign,
  useSaveOrganizationDesign,
} from '@/features/organizations/queries';
import { cn } from '@/lib/cn';
import { toApiError } from '@/services/api/api-error';
import type { CardDesign, DesignColors, DesignTemplate } from '@/types/design';
import { useOrganization } from '@/features/organizations/organization-context';

/** Couleurs que l'entreprise peut imposer ; les autres viennent du modèle. */
const editableColors: { key: keyof DesignColors; label: string }[] = [
  { key: 'primary', label: 'Couleur principale' },
  { key: 'secondary', label: 'Couleur secondaire' },
  { key: 'background', label: 'Fond' },
  { key: 'text', label: 'Texte' },
];

function Editor({
  orgId,
  saved,
  templates,
  canEdit,
  companyName,
  notice,
  setNotice,
}: {
  orgId: string;
  saved: CardDesign;
  templates: DesignTemplate[];
  canEdit: boolean;
  companyName: string;
  /** Conservé par la page : l'éditeur est recréé après chaque enregistrement. */
  notice: string | null;
  setNotice: (notice: string | null) => void;
}) {
  const save = useSaveOrganizationDesign(orgId);
  const reset = useResetOrganizationDesign(orgId);
  const [templateKey, setTemplateKey] = useState(saved.templateKey);
  const [colors, setColors] = useState<Partial<DesignColors>>(saved.overrides?.colors ?? {});
  const [confirmReset, setConfirmReset] = useState(false);
  const template = templates.find((item) => item.key === templateKey) ?? templates[0]!;
  const design = useMemo(
    () => applyOverrides(template.design, { colors }),
    [template.design, colors],
  );
  const issues = readabilityIssues(design);
  const dirty =
    templateKey !== saved.templateKey ||
    JSON.stringify(colors) !== JSON.stringify(saved.overrides?.colors ?? {});

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex min-w-0 flex-col gap-6">
        <section
          aria-labelledby="modele"
          className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-7"
        >
          <div>
            <h2 id="modele" className="text-title-sm text-ink">
              Modèle des cartes de l’entreprise
            </h2>
            <p className="mt-1 text-sm text-steel-600">
              Il s’applique à toutes les cartes de l’entreprise ; les collaborateurs ne peuvent pas
              le modifier.
            </p>
          </div>
          <div role="radiogroup" aria-label="Modèle" className="grid gap-3 sm:grid-cols-2">
            {templates.map((item) => {
              const selected = item.key === templateKey;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={!canEdit}
                  onClick={() => {
                    setTemplateKey(item.key);
                    setNotice(null);
                  }}
                  className={cn(
                    'flex items-center gap-3 rounded-xl border p-4 text-left focus-ring transition-colors',
                    selected
                      ? 'border-brand-600 ring-2 ring-brand-600/15'
                      : 'border-line hover:border-line-strong',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="size-10 shrink-0 rounded-lg ring-1 ring-black/5"
                    style={{
                      background: `linear-gradient(135deg, ${item.design.colors.background} 50%, ${item.design.colors.primary} 50%)`,
                    }}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 font-semibold text-ink">
                      {item.name}
                      {item.tier === 'PREMIUM' && <Badge tone="brand">Premium</Badge>}
                    </span>
                    {item.description && (
                      <span className="block text-sm text-steel-600">{item.description}</span>
                    )}
                  </span>
                  {selected && <Check aria-hidden="true" className="size-5 text-brand-600" />}
                </button>
              );
            })}
          </div>
          {template.tier === 'PREMIUM' && (
            <Alert tone="info" title="Modèle premium">
              Inclus dans l’offre Business de l’organisation.
            </Alert>
          )}
        </section>

        <section
          aria-labelledby="couleurs"
          className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-7"
        >
          <div>
            <h2 id="couleurs" className="text-title-sm text-ink">
              Couleurs de la marque
            </h2>
            <p className="mt-1 text-sm text-steel-600">
              Laissez la couleur du modèle, ou imposez celles de votre charte.
            </p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {editableColors.map(({ key, label }) => (
              <li key={key} className="flex items-center gap-3">
                <input
                  type="color"
                  aria-label={label}
                  value={design.colors[key]}
                  disabled={!canEdit}
                  onChange={(event) => {
                    setNotice(null);
                    setColors((current) => ({
                      ...current,
                      [key]: event.target.value.toUpperCase(),
                    }));
                  }}
                  className="size-11 shrink-0 cursor-pointer rounded-lg border border-line bg-white p-1"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-ink">{label}</span>
                  <span className="block font-mono text-xs text-steel-600">
                    {design.colors[key]}
                  </span>
                </span>
                {colors[key] && canEdit && (
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Revenir à la couleur du modèle pour ${label.toLowerCase()}`}
                    onClick={() =>
                      setColors((current) => {
                        const { [key]: _removed, ...rest } = current;
                        return rest;
                      })
                    }
                  >
                    Modèle
                  </Button>
                )}
              </li>
            ))}
          </ul>
          {issues.length > 0 && (
            <Alert tone="warning" title="Lisibilité insuffisante">
              <ul className="list-disc pl-5">
                {issues.map((issue) => (
                  <li key={issue.id}>{issue.message}</li>
                ))}
              </ul>
            </Alert>
          )}
        </section>

        {notice && <Alert tone="success">{notice}</Alert>}
        {(save.isError || reset.isError) && (
          <Alert tone="danger">{toApiError(save.error ?? reset.error).message}</Alert>
        )}
        {canEdit && (
          <div className="flex flex-wrap gap-3">
            <Button
              disabled={!dirty || issues.length > 0}
              loading={save.isPending}
              onClick={() =>
                save.mutate(
                  {
                    templateKey,
                    overrides: diffOverrides(template.design, design),
                    upgradeToLatest: true,
                  },
                  {
                    onSuccess: () =>
                      setNotice(
                        'Design de l’entreprise enregistré : il s’applique à toutes ses cartes.',
                      ),
                  },
                )
              }
            >
              Enregistrer le design
            </Button>
            <Button variant="secondary" onClick={() => setConfirmReset(true)}>
              Revenir au modèle par défaut
            </Button>
          </div>
        )}
      </div>

      <div className="lg:sticky lg:top-24">
        <PhoneFrame label="Aperçu d’une carte de l’entreprise">
          <CardPreviewContent
            design={design}
            data={{
              firstName: 'Prénom',
              lastName: 'Nom',
              jobTitle: 'Fonction',
              companyName,
              phone: '+221770000000',
              professionalEmail: 'prenom.nom@entreprise.sn',
            }}
          />
        </PhoneFrame>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() =>
          reset.mutate(undefined, {
            onSuccess: () => {
              setConfirmReset(false);
              setNotice('Le modèle par défaut s’applique de nouveau.');
            },
          })
        }
        pending={reset.isPending}
        title="Revenir au modèle par défaut ?"
        description="Les couleurs et le modèle choisis pour l’entreprise sont abandonnés."
        confirmLabel="Revenir au modèle par défaut"
      />
    </div>
  );
}

/** Design imposé aux cartes de l'entreprise : modèle et couleurs de la marque, avec aperçu. */
export function OrganizationDesignPage() {
  const { organization, readOnly } = useOrganization();
  const [notice, setNotice] = useState<string | null>(null);
  const design = useQuery(organizationDesignQuery(organization.id));
  const templates = useQuery(templatesQuery());
  const failed = [design, templates].find((query) => query.isError);
  if (failed)
    return (
      <ErrorState title="Le design n’a pas pu être chargé" onRetry={() => void failed.refetch()} />
    );
  if (!design.data || !templates.data) return <Skeleton className="h-96 rounded-2xl" />;
  const canEdit = can(organization.myRole, 'BRANDING_MANAGE') && !readOnly;
  return (
    <>
      {!canEdit && (
        <p className="flex items-center gap-2 text-sm text-steel-600">
          <Lock aria-hidden="true" className="size-4" />
          Seuls les propriétaires et administrateurs modifient le design de l’entreprise.
        </p>
      )}
      <Editor
        key={`${design.data.templateKey}-${design.dataUpdatedAt}`}
        orgId={organization.id}
        saved={design.data}
        templates={templates.data}
        canEdit={canEdit}
        companyName={organization.name}
        notice={notice}
        setNotice={setNotice}
      />
    </>
  );
}
