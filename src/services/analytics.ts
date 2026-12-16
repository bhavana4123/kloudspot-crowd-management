import apiClient from "../api/client";

import type {
  AnalyticsRequest,
  FootfallResponse,
  DwellResponse,
  OccupancyResponse,
  DemographicsResponse,
} from "../types/analytics";

async function postAnalytics<T>(
  endpoint: string,
  payload: AnalyticsRequest
): Promise<T> {
  const response = await apiClient.post<T>(
    `/api/analytics/${endpoint}`,
    payload
  );

  return response.data;
}

export const getFootfall = (payload: AnalyticsRequest) =>
  postAnalytics<FootfallResponse>("footfall", payload);

export const getDwell = (payload: AnalyticsRequest) =>
  postAnalytics<DwellResponse>("dwell", payload);

export const getOccupancy = (payload: AnalyticsRequest) =>
  postAnalytics<OccupancyResponse>("occupancy", payload);

export const getDemographics = (payload: AnalyticsRequest) =>
  postAnalytics<DemographicsResponse>("demographics", payload);