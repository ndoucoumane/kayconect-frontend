import { env } from '@/config/env';
import { analyticsApi } from './analytics-api';
import { analyticsMock } from './analytics-mock';
import type { AnalyticsService } from './analytics-service';

export const analyticsService: AnalyticsService =
  env.dataSource === 'api' ? analyticsApi : analyticsMock;
