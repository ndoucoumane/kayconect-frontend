import { env } from '@/config/env';
import { designApi } from './design-api';
import { designMock } from './design-mock';
import type { DesignService } from './design-service';

export const designService: DesignService = env.dataSource === 'api' ? designApi : designMock;
