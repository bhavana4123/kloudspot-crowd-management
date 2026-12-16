import apiClient from './client'
import type { Site } from '../types/site.types'

export const sitesApi = {
  getAllSites: async (): Promise<Site[]> => {
    const response = await apiClient.get<Site[]>(
      '/api/sites'
    )

    return response.data
  },

  getSiteById: async (id: string): Promise<Site> => {
    const response = await apiClient.get<Site>(
      `/api/sites/${encodeURIComponent(id)}`
    )

    return response.data
  },
}