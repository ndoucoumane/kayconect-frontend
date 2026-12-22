/**
 * Web NFC (Chrome sur Android) : écriture d'une URL sur une puce NTAG et lecture de son UID.
 * Les types ne font pas partie de la bibliothèque DOM de TypeScript : seule la partie utilisée est
 * déclarée ici.
 */
type NdefRecordInit = { recordType: 'url'; data: string };
type NdefReadingEvent = Event & { serialNumber: string };

type NdefReader = EventTarget & {
  scan(options?: { signal?: AbortSignal }): Promise<void>;
  write(
    message: { records: NdefRecordInit[] },
    options?: { overwrite?: boolean; signal?: AbortSignal },
  ): Promise<void>;
};

type NdefReaderConstructor = new () => NdefReader;

function readerConstructor(): NdefReaderConstructor | undefined {
  return (globalThis as { NDEFReader?: NdefReaderConstructor }).NDEFReader;
}

/** Web NFC disponible (Chrome sur Android, page servie en HTTPS). */
export const isWebNfcSupported = () => typeof readerConstructor() === 'function';

/** UID au format attendu par le backend : octets hexadécimaux en majuscules séparés par « : ». */
export function normalizeUid(serialNumber: string) {
  const hex = serialNumber.replace(/[^0-9a-f]/gi, '').toUpperCase();
  return hex.match(/.{1,2}/g)?.join(':') ?? '';
}

/** Messages affichés pour les erreurs DOMException de Web NFC (spécification W3C). */
const NFC_ERROR_MESSAGES: Record<string, string> = {
  NotAllowedError:
    'Accès au NFC refusé. Autorisez le NFC pour ce site (icône à gauche de l’adresse dans Chrome → Autorisations → NFC), puis réessayez.',
  NotSupportedError: 'Ce téléphone ne dispose pas d’une puce NFC compatible.',
  NotReadableError:
    'Le NFC est désactivé ou indisponible. Activez-le dans les paramètres du téléphone, puis réessayez.',
  NetworkError: 'La puce a été retirée trop tôt. Maintenez-la contre le téléphone, puis réessayez.',
  InvalidStateError:
    'Une lecture NFC est déjà en cours. Patientez quelques secondes, puis réessayez.',
  SyntaxError: 'L’adresse à écrire sur la puce est invalide. Recommencez l’association.',
};

const FALLBACK_MESSAGE = 'L’écriture de la puce a échoué. Réessayez.';

/**
 * Traduit une erreur de Web NFC en message compréhensible : les messages des navigateurs sont en
 * anglais et techniques (« Failed to execute 'scan' on 'NDEFReader' … »). Une annulation est rendue
 * telle quelle pour pouvoir être ignorée.
 */
export function toNfcError(failure: unknown): Error {
  if (failure instanceof DOMException) {
    if (failure.name === 'AbortError') return failure;
    return new Error(NFC_ERROR_MESSAGES[failure.name] ?? FALLBACK_MESSAGE);
  }
  return failure instanceof Error && failure.message ? failure : new Error(FALLBACK_MESSAGE);
}

/**
 * Attend qu'une puce soit approchée, lit son UID puis y écrit l'URL, pendant le même contact.
 * Rejette si l'utilisateur annule (signal), refuse l'autorisation NFC ou retire la puce trop tôt,
 * avec un message en français (voir toNfcError).
 */
export function writeUrlAndReadUid(url: string, signal: AbortSignal): Promise<{ uid: string }> {
  const Reader = readerConstructor();
  if (!Reader) return Promise.reject(new Error('Web NFC indisponible sur cet appareil.'));
  const reader = new Reader();
  return new Promise<{ uid: string }>((resolve, reject) => {
    signal.addEventListener('abort', () => reject(new DOMException('Annulé', 'AbortError')), {
      once: true,
    });
    reader.addEventListener(
      'reading',
      (event) => {
        const { serialNumber } = event as NdefReadingEvent;
        reader
          .write({ records: [{ recordType: 'url', data: url }] }, { overwrite: true, signal })
          .then(() => resolve({ uid: normalizeUid(serialNumber) }), reject);
      },
      { once: true },
    );
    reader.addEventListener('readingerror', () =>
      reject(new Error('La puce n’a pas pu être lue. Maintenez-la contre le téléphone.')),
    );
    reader.scan({ signal }).catch(reject);
  }).catch((failure: unknown) => {
    throw toNfcError(failure);
  });
}
