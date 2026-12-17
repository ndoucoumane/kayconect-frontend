import { FileText, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { toApiError } from '@/services/api/api-error';
import type { Media, Visibility } from '@/types/profile';
import { DOCUMENT_MAX_BYTES, DOCUMENT_TYPES, MAX_DOCUMENTS } from '../api/profiles-service';
import { useProfileDocuments } from '../queries';
import { VisibilityToggle } from './VisibilityToggle';

const size = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} Mo`
    : `${Math.max(1, Math.round(bytes / 1024))} Ko`;

/** Documents PDF joints au profil (plaquette, CV, catalogue) : enregistrés immédiatement. */
export function DocumentsManager({
  profileId,
  documents,
  disabled,
}: {
  profileId: string;
  documents: Media[];
  disabled?: boolean;
}) {
  const { upload, remove } = useProfileDocuments(profileId);
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [visibility, setVisibility] = useState<Visibility>('PUBLIC');
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Media | null>(null);
  const full = documents.length >= MAX_DOCUMENTS;

  function choose(selected: File | undefined) {
    setError(null);
    if (!selected) return;
    if (!DOCUMENT_TYPES.includes(selected.type))
      return setError('Seuls les documents PDF sont acceptés.');
    if (selected.size > DOCUMENT_MAX_BYTES)
      return setError('Le document ne doit pas dépasser 10 Mo.');
    setFile(selected);
    setTitle(selected.name.replace(/\.pdf$/i, ''));
  }

  function send() {
    if (!file) return;
    if (!title.trim()) return setError('Donnez un titre au document.');
    upload.mutate(
      { file, title: title.trim().slice(0, 150), visibility },
      {
        onSuccess: () => {
          setFile(null);
          setTitle('');
          setVisibility('PUBLIC');
        },
        onError: (cause) => setError(toApiError(cause).message),
      },
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {documents.length > 0 && (
        <ul className="flex flex-col gap-2">
          {documents.map((document) => (
            <li
              key={document.id}
              className="flex items-center gap-3 rounded-xl border border-line p-3.5"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <FileText aria-hidden="true" className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                  <span className="truncate">{document.title || document.filename}</span>
                  {document.visibility === 'PRIVATE' && <Badge tone="muted">Masqué</Badge>}
                </p>
                <p className="text-sm text-steel-600">PDF · {size(document.sizeBytes)}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Supprimer « ${document.title || document.filename} »`}
                disabled={disabled}
                onClick={() => setDeleting(document)}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      )}

      {file ? (
        <div className="flex flex-col gap-4 rounded-xl border border-brand-200 bg-brand-50/40 p-4">
          <p className="text-sm text-ink">
            <strong>{file.name}</strong> · {size(file.size)}
          </p>
          <FormField label="Titre affiché">
            {(field) => (
              <Input
                {...field}
                value={title}
                maxLength={150}
                onChange={(event) => setTitle(event.target.value)}
              />
            )}
          </FormField>
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-semibold text-ink">Visibilité sur la carte publique</span>
            <VisibilityToggle value={visibility} onChange={setVisibility} subject="ce document" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" loading={upload.isPending} onClick={send}>
              Ajouter le document
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={upload.isPending}
              onClick={() => setFile(null)}
            >
              Annuler
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            className="sr-only"
            tabIndex={-1}
            aria-label="Choisir un document PDF"
            onChange={(event) => {
              choose(event.target.files?.[0]);
              event.target.value = '';
            }}
          />
          <Button
            variant="secondary"
            size="sm"
            className="self-start"
            disabled={disabled || full}
            onClick={() => inputRef.current?.click()}
          >
            <Upload aria-hidden="true" />
            Ajouter un document PDF
          </Button>
          <p className="text-sm text-steel-600">
            {full
              ? `Limite de ${MAX_DOCUMENTS} documents atteinte.`
              : `PDF uniquement, 10 Mo maximum, ${MAX_DOCUMENTS} documents au plus.`}
          </p>
        </div>
      )}
      {error && <Alert tone="danger">{error}</Alert>}

      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() =>
          deleting &&
          remove.mutate(deleting.id, {
            onSuccess: () => setDeleting(null),
            onError: (cause) => {
              setError(toApiError(cause).message);
              setDeleting(null);
            },
          })
        }
        pending={remove.isPending}
        tone="danger"
        title="Supprimer ce document ?"
        description={`« ${deleting?.title || deleting?.filename || ''} » sera définitivement supprimé.`}
        confirmLabel="Supprimer le document"
      />
    </div>
  );
}
