import { USE_API } from '@/config/env';
import { qrApi } from './qr-api';
import { qrMock } from './qr-mock';
import type { QrService } from './qr-service';

export const qrService: QrService = USE_API ? qrApi : qrMock;
