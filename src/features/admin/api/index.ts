import { USE_API } from '@/config/env';
import { adminApi } from './admin-api';
import { adminMock } from './admin-mock';
import type { AdminService } from './admin-service';

export const adminService: AdminService = USE_API ? adminApi : adminMock;
