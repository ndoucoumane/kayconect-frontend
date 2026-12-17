import { endpoints } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/http-client';
import type { QrCode } from '@/types/qr';
import type { QrService } from './qr-service';

/** Nom du fichier tiré de Content-Disposition (ex. kayconect-qr-k7Qm2xPa-v3.png). */
function filenameFrom(header: unknown, fallback: string) {
  const match = typeof header === 'string' ? /filename="?([^";]+)"?/i.exec(header) : null;
  return match?.[1] ?? fallback;
}

export const qrApi: QrService = {
  generatedInBrowser: false,

  async get(cardId) {
    const { data } = await httpClient.get<QrCode>(endpoints.qr.detail(cardId));
    return data;
  },

  async update(cardId, settings) {
    const { data } = await httpClient.put<QrCode>(endpoints.qr.detail(cardId), settings);
    return data;
  },

  async download(cardId, format, size) {
    const response = await httpClient.get<Blob>(endpoints.qr.file(cardId, format), {
      responseType: 'blob',
      params: format === 'png' ? { size } : undefined,
    });
    return {
      blob: response.data,
      filename: filenameFrom(response.headers['content-disposition'], `kayconect-qr.${format}`),
    };
  },
};
