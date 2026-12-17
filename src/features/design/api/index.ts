import { USE_API } from '@/config/env';
import { designApi } from './design-api';
import { designMock } from './design-mock';
import type { DesignService } from './design-service';

export const designService: DesignService = USE_API ? designApi : designMock;
