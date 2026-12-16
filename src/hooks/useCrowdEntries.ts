import { useQuery } from '@tanstack/react-query'
import { getCrowdEntries } from '../services/crowd'

export function useCrowdEntries(
  siteId: string,
  fromUtc: number,
  toUtc: number,
  pageNumber: number = 1,
  pageSize: number = 50
) {
  const payload = { siteId, fromUtc, toUtc, pageNumber, pageSize }
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['entries', payload],
    queryFn: () => getCrowdEntries(payload),
    enabled: Boolean(siteId),
  })

  return {
    records: data?.records ?? [],
    totalRecords: data?.totalRecords ?? 0,
    totalPages: data?.totalPages ?? 0,
    loading: isLoading,
    error,
    retry: refetch,
  }
}
