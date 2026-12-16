export interface CrowdEntriesRequest {
  siteId: string;
  fromUtc: number;
  toUtc: number;
  pageSize: number;
  pageNumber: number;
}

export interface CrowdEntry {
  personId: string;
  personName: string;
  zoneId: string;
  zoneName: string;
  severity: string;
  entryUtc: number;
  entryLocal: string;
  exitUtc: number | null;
  exitLocal: string | null;
  dwellMinutes: number | null;
}

export interface CrowdEntriesResponse {
  siteId: string;
  totalRecords: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
  records: CrowdEntry[];
}