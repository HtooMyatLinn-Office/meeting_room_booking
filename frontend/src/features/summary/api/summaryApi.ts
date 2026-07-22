import { axiosClient, unwrapData } from '@/shared/api/axiosClient';
import type { ApiSuccess, SummaryReport } from '@/shared/types';

/** Summary API service — transport only. */
export const summaryApi = {
  async getReport(): Promise<SummaryReport> {
    const { data } = await axiosClient.get<ApiSuccess<SummaryReport>>('/summary');
    return unwrapData(data);
  },
};
