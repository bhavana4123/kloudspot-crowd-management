import { sitesApi } from "../api/site.api";
import type { Site } from "../types/site";

export async function getSites(): Promise<Site[]> {
  return sitesApi.getAllSites();
}