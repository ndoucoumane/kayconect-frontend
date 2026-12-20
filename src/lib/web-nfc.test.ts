import { isWebNfcSupported, normalizeUid, writeUrlAndReadUid } from './web-nfc';

describe('Web NFC', () => {
  afterEach(() => {
    delete (globalThis as { NDEFReader?: unknown }).NDEFReader;
  });

  it('normalise l’UID lu par le navigateur', () => {
    expect(normalizeUid('04:a2:3b:4c:5d:6e:80')).toBe('04:A2:3B:4C:5D:6E:80');
    expect(normalizeUid('04A23B4C5D6E80')).toBe('04:A2:3B:4C:5D:6E:80');
  });

  it('lit l’UID puis écrit l’URL pendant le même contact', async () => {
    const written: unknown[] = [];
    class FakeReader extends EventTarget {
      async scan() {
        queueMicrotask(() =>
          this.dispatchEvent(
            Object.assign(new Event('reading'), { serialNumber: '04:a2:3b:4c:5d:6e:80' }),
          ),
        );
      }
      async write(message: unknown) {
        written.push(message);
      }
    }
    (globalThis as { NDEFReader?: unknown }).NDEFReader = FakeReader;
    expect(isWebNfcSupported()).toBe(true);
    const result = await writeUrlAndReadUid(
      'https://kayconnect.sn/p/k7Qm2xPa?src=nfc',
      new AbortController().signal,
    );
    expect(result.uid).toBe('04:A2:3B:4C:5D:6E:80');
    expect(written).toEqual([
      { records: [{ recordType: 'url', data: 'https://kayconnect.sn/p/k7Qm2xPa?src=nfc' }] },
    ]);
  });

  it('signale l’absence de Web NFC', async () => {
    expect(isWebNfcSupported()).toBe(false);
    await expect(writeUrlAndReadUid('https://x', new AbortController().signal)).rejects.toThrow(
      'Web NFC indisponible',
    );
  });
});
