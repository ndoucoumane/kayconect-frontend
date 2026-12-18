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

/**
 * Attend qu'une puce soit approchée, lit son UID puis y écrit l'URL, pendant le même contact.
 * Rejette si l'utilisateur annule (signal), refuse l'autorisation NFC ou retire la puce trop tôt.
 */
export function writeUrlAndReadUid(url: string, signal: AbortSignal): Promise<{ uid: string }> {
  const Reader = readerConstructor();
  if (!Reader) return Promise.reject(new Error('Web NFC indisponible sur cet appareil.'));
  const reader = new Reader();
  return new Promise((resolve, reject) => {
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
  });
}
