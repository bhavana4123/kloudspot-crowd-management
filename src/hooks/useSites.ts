import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getSites } from '../services/site'

export function useSites() {
  const [siteId, setSelectedSiteId] = useState('')
  const { data: sites = [], isLoading, error, refetch } = useQuery({
    queryKey: ['sites'],
    queryFn: getSites,
  })
  const selectedSite = sites.find(site => site.siteId === siteId) ?? sites[0] ?? null
  return {
    sites,
    selectedSite,
    selectedSiteId: selectedSite?.siteId ?? '',
    setSelectedSiteId,
    loading: isLoading,
    error,
    retry: refetch,
  }
}
