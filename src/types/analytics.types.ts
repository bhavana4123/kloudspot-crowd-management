export interface AnalyticsRequest {
  siteId: string
  fromUtc: number
  toUtc: number
}

export interface FootfallResponse {
  siteId: string
  fromUtc: number
  toUtc: number
  footfall: number
}

export interface DwellResponse {
  siteId: string
  fromUtc: number
  toUtc: number
  avgDwellMinutes: number
  dwellRecords: number
}