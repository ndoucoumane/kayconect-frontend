import { Nfc, Smartphone } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CopyButton } from '@/components/shared/CopyButton';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { formatDateTime } from '@/lib/format';
import { isWebNfcSupported, normalizeUid, writeUrlAndReadUid } from '@/lib/web-nfc';
import { toApiError } from '@/services/api/api-error';
import type { Card } from '@/types/card';
import type { ChipModel, NfcSession } from '@/types/physical-card';
import { useConfirmNfcSession, useOpenNfcSession } from '../queries';

/** UID d'une NTAG : 7 octets (4 à 10 tolérés), en hexadécimal. */
const isValidUid = (uid: string) => /^([0-9A-F]{2}:){3,9}[0-9A-F]{2}$/.test(uid);

type Props = {
  open: boolean;
  onClose: () => void;
  cards: Card[];
  onAssociated: (message: string) => void;
};

/**
 * Association d'une puce NFC à une carte numérique : session sécurisée (URL à écrire, jeton de
 * 10 minutes), écriture et lecture de l'UID via Web NFC, ou saisie de l'UID après écriture avec
 * une autre application.
 */
export function NfcAssociationDialog({ open, onClose, cards, onAssociated }: Props) {
  const openSession = useOpenNfcSession();
  const confirm = useConfirmNfcSession();
  const [cardId, setCardId] = useState(() => (cards.find((c) => c.primary) ?? cards[0])?.id ?? '');
  const [session, setSession] = useState<NfcSession | null>(null);
  const [model, setModel] = useState<ChipModel>('NTAG215');
  const [manualUid, setManualUid] = useState('');
  const [uidError, setUidError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [writing, setWriting] = useState(false);
  const abort = useRef<AbortController | null>(null);
  const webNfc = isWebNfcSupported();

  useEffect(() => () => abort.current?.abort(), []);

  const close = () => {
    abort.current?.abort();
    onClose();
  };

  const prepare = () => {
    setError(null);
    openSession.mutate(
      { digitalCardId: cardId },
      {
        onSuccess: (opened) => {
          setSession(opened);
          const preferred = opened.compatibleModels.find((item) => item.model === 'NTAG215');
          setModel(preferred?.model ?? opened.compatibleModels[0]?.model ?? 'NTAG215');
        },
        onError: (failure) => setError(toApiError(failure).message),
      },
    );
  };

  const finish = (uid: string) => {
    if (!session) return;
    confirm.mutate(
      { session, uid, model },
      {
        onSuccess: () => {
          onAssociated('Puce associée : approchez-la d’un téléphone pour ouvrir votre carte.');
          onClose();
        },
        onError: (failure) => setError(toApiError(failure).message),
      },
    );
  };

  const writeWithPhone = async () => {
    if (!session) return;
    setError(null);
    setWriting(true);
    abort.current = new AbortController();
    try {
      const { uid } = await writeUrlAndReadUid(session.ndefUrl, abort.current.signal);
      finish(uid);
    } catch (failure) {
      if (!(failure instanceof DOMException && failure.name === 'AbortError')) {
        setError(
          failure instanceof Error && failure.message
            ? failure.message
            : 'L’écriture de la puce a échoué. Réessayez.',
        );
      }
    } finally {
      setWriting(false);
    }
  };

  const submitManual = () => {
    const uid = normalizeUid(manualUid);
    if (!isValidUid(uid)) {
      setUidError('UID attendu en hexadécimal, par exemple 04:A2:3B:4C:5D:6E:80.');
      return;
    }
    setUidError(null);
    finish(uid);
  };

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Associer une puce NFC"
      description="La puce ouvrira votre carte numérique quand on l’approche d’un téléphone. Compatible : NTAG213, NTAG215, NTAG216."
      size="md"
    >
      <div className="flex flex-col gap-5">
        {error && <Alert tone="danger">{error}</Alert>}

        {!session ? (
          <>
            <FormField label="Carte numérique">
              {(field) => (
                <Select
                  {...field}
                  value={cardId}
                  onChange={(event) => setCardId(event.target.value)}
                >
                  {cards.map((card) => (
                    <option key={card.id} value={card.id}>
                      {card.label}
                    </option>
                  ))}
                </Select>
              )}
            </FormField>
            <Button onClick={prepare} loading={openSession.isPending} disabled={!cardId}>
              Préparer la puce
            </Button>
          </>
        ) : (
          <>
            <div className="flex flex-col gap-2 rounded-xl bg-mist p-4 text-sm">
              <p className="font-semibold text-ink">Adresse écrite sur la puce</p>
              <div className="flex flex-wrap items-center gap-2">
                <code className="min-w-0 flex-1 break-all text-ink">{session.ndefUrl}</code>
                <CopyButton value={session.ndefUrl} />
              </div>
              <p className="text-steel-600">
                Session valable jusqu’à {formatDateTime(session.expiresAt)}.
              </p>
            </div>
            <FormField label="Modèle de la puce">
              {(field) => (
                <Select
                  {...field}
                  value={model}
                  onChange={(event) => setModel(event.target.value as ChipModel)}
                >
                  {session.compatibleModels.map((item) => (
                    <option key={item.model} value={item.model}>
                      {item.model} ({item.manufacturer}, {item.ndefCapacity} octets)
                    </option>
                  ))}
                </Select>
              )}
            </FormField>

            {webNfc ? (
              <Button onClick={() => void writeWithPhone()} loading={writing || confirm.isPending}>
                <Nfc aria-hidden="true" />
                {writing ? 'Approchez la puce du téléphone…' : 'Écrire la puce'}
              </Button>
            ) : (
              <p className="flex items-start gap-2 text-sm text-steel-600">
                <Smartphone aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-600" />
                Pour écrire la puce directement, ouvrez cette page dans Chrome sur un téléphone
                Android. Sinon, écrivez l’adresse ci-dessus avec une application NFC, puis saisissez
                l’UID affiché par l’application.
              </p>
            )}

            <details className="rounded-xl border border-line p-4" open={!webNfc}>
              <summary className="cursor-pointer text-sm font-semibold text-ink">
                Puce déjà écrite : saisir son UID
              </summary>
              <div className="mt-4 flex flex-col gap-3">
                <FormField label="UID de la puce" error={uidError ?? undefined}>
                  {(field) => (
                    <Input
                      {...field}
                      value={manualUid}
                      placeholder="04:A2:3B:4C:5D:6E:80"
                      autoComplete="off"
                      spellCheck={false}
                      onChange={(event) => setManualUid(event.target.value)}
                    />
                  )}
                </FormField>
                <Button variant="secondary" onClick={submitManual} loading={confirm.isPending}>
                  Confirmer l’association
                </Button>
              </div>
            </details>
          </>
        )}
      </div>
    </Dialog>
  );
}
