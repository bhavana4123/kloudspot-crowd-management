import apiClient from './client'

import type {
  AnalyticsRequest,
  FootfallResponse,
  DwellResponse,
} from '../types/analytics.types'

export const analyticsApi = {
  getFootfall: async (
    params: AnalyticsRequest
  ): Promise<FootfallResponse> => {
    const response = await apiClient.post<FootfallResponse>(
      '/api/analytics/footfall',
      params
    )

    return response.data
  },

  getDwell: async (
    params: AnalyticsRequest
  ): Promise<DwellResponse> => {
    const response = await apiClient.post<DwellResponse>(
      '/api/analytics/dwell',
      params
    )

    return response.data
  },

  getOccupancy: async (
    params: AnalyticsRequest
  ): Promise<unknown> => {
    const response = await apiClient.post<unknown>(
      '/api/analytics/occupancy',
      params
    )

    return response.data
  },

  getDemographics: async (
    params: AnalyticsRequest
  ): Promise<unknown> => {
    const response = await apiClient.post<unknown>(
      '/api/analytics/demographics',
      params
    )

    return response.data
  },
}