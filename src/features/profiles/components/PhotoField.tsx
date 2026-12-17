import { Camera, Trash2 } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { toApiError } from '@/services/api/api-error';
import { PHOTO_MAX_BYTES, PHOTO_TYPES } from '../api/profiles-service';
import { useProfilePhoto } from '../queries';

type PhotoFieldProps = {
  profileId: string;
  photoUrl?: string | undefined;
  initials: string;
  disabled?: boolean;
};

/** Photo de profil : envoi immédiat (JPEG, PNG ou WebP, 5 Mo maximum), remplacement, suppression. */
export function PhotoField({ profileId, photoUrl, initials, disabled }: PhotoFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const { upload, remove } = useProfilePhoto(profileId);
  const [error, setError] = useState<string | null>(null);

  function onFile(file: File | undefined) {
    setError(null);
    if (!file) return;
    if (!PHOTO_TYPES.includes(file.type)) return setError('Formats acceptés : JPEG, PNG ou WebP.');
    if (file.size > PHOTO_MAX_BYTES) return setError('La photo ne doit pas dépasser 5 Mo.');
    upload.mutate(file, { onError: (cause) => setError(toApiError(cause).message) });
  }

  const busy = upload.isPending || remove.isPending;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-semibold text-ink">Photo de profil</p>
      <div className="flex flex-wrap items-center gap-5">
        {photoUrl ? (
          <img
            src={photoUrl}
            alt=""
            className="size-20 rounded-full border border-line object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex size-20 items-center justify-center rounded-full bg-brand-100 text-xl font-extrabold text-brand-700"
          >
            {initials || '?'}
          </span>
        )}
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <input
              ref={inputRef}
              id={inputId}
              type="file"
              accept={PHOTO_TYPES.join(',')}
              className="sr-only"
              tabIndex={-1}
              aria-label="Choisir une photo de profil"
              onChange={(event) => {
                onFile(event.target.files?.[0]);
                event.target.value = '';
              }}
            />
            <Button
              variant="secondary"
              size="sm"
              loading={upload.isPending}
              disabled={disabled || busy}
              onClick={() => inputRef.current?.click()}
            >
              {!upload.isPending && <Camera aria-hidden="true" />}
              {photoUrl ? 'Changer la photo' : 'Ajouter une photo'}
            </Button>
            {photoUrl && (
              <Button
                variant="ghost"
                size="sm"
                loading={remove.isPending}
                disabled={disabled || busy}
                onClick={() =>
                  remove.mutate(undefined, {
                    onError: (cause) => setError(toApiError(cause).message),
                  })
                }
              >
                {!remove.isPending && <Trash2 aria-hidden="true" />}
                Retirer
              </Button>
            )}
          </div>
          <p className="text-sm text-steel-600">
            JPEG, PNG ou WebP, 5 Mo maximum. Enregistrée immédiatement.
          </p>
        </div>
      </div>
      {error && <Alert tone="danger">{error}</Alert>}
    </div>
  );
}
