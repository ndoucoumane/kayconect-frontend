import { USE_API } from '@/config/env';
import { organizationsApi } from './organizations-api';
import { organizationsMock } from './organizations-mock';
import type { OrganizationsService } from './organizations-service';

export const organizationsService: OrganizationsService = USE_API
  ? organizationsApi
  : organizationsMock;
