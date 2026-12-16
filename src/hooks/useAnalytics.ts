import { useQueries } from '@tanstack/react-query'
import {
  getFootfall, getDwell, getOccupancy, getDemographics,
} from '../services/analytics'

export function useAnalytics(siteId: string, fromUtc: number, toUtc: number) {
  const payload = { siteId, fromUtc, toUtc }
  const enabled = Boolean(siteId)
  const results = useQueries({
    queries: [
      { queryKey: ['footfall', payload], queryFn: () => getFootfall(payload), enabled },
      { queryKey: ['dwell', payload], queryFn: () => getDwell(payload), enabled },
      { queryKey: ['occupancy', payload], queryFn: () => getOccupancy(payload), enabled },
      { queryKey: ['demographics', payload], queryFn: () => getDemographics(payload), enabled },
    ],
  })
  const [footfall, dwell, occupancy, demographics] = results
  return {
    footfall: footfall.data,
    dwell: dwell.data,
    occupancy: occupancy.data,
    demographics: demographics.data,
    loading: results.some(result => result.isLoading),
    error: results.some(result => result.isError),
    retry: () => results.forEach(result => {
      if (result.isError) void result.refetch()
    }),
  }
}
