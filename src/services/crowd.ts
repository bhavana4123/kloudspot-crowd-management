import apiClient from "../api/client";

import type {
  CrowdEntriesRequest,
  CrowdEntriesResponse,
} from "../types/crowd";

export async function getCrowdEntries(
  payload: CrowdEntriesRequest
): Promise<CrowdEntriesResponse> {
  const response =
    await apiClient.post<CrowdEntriesResponse>(
      "/api/analytics/entry-exit",
      payload
    );

  return response.data;
}