export interface TableStorageStat {
  tableName: string;
  totalBytes: number | null;
  tableBytes: number | null;
  indexBytes: number | null;
  liveRows: number | null;
}

export interface PostgresUsageMetrics {
  available: boolean;
  error: string | null;
  databaseName: string | null;
  postgresVersion: string | null;
  databaseSizeBytes: number | null;
  activeConnections: number | null;
  idleConnections: number | null;
  totalConnections: number | null;
  maxConnections: number | null;
  cacheHitRatioPercent: number | null;
  xactCommit: number | null;
  xactRollback: number | null;
  blocksRead: number | null;
  blocksHit: number | null;
  tuplesInserted: number | null;
  tuplesUpdated: number | null;
  tuplesDeleted: number | null;
  tableCount: number | null;
  totalLiveRows: number | null;
  totalDeadRows: number | null;
  largestTables: TableStorageStat[];
}

export interface NeonCloudConsumption {
  periodStart: string | null;
  periodEnd: string | null;
  computeTimeSeconds: number | null;
  activeTimeSeconds: number | null;
  cpuUsedSeconds: number | null;
  writtenDataBytes: number | null;
  dataTransferBytes: number | null;
  syntheticStorageBytes: number | null;
  logicalSizeBytes: number | null;
  quota: {
    activeTimeSeconds: number | null;
    computeTimeSeconds: number | null;
    writtenDataBytes: number | null;
    dataTransferBytes: number | null;
    logicalSizeBytes: number | null;
  } | null;
}

export interface NeonApiUsageResult {
  configured: boolean;
  available: boolean;
  error: string | null;
  reason: string | null;
  project: {
    id: string;
    name: string;
    regionId: string | null;
    platformId: string | null;
    pgVersion: number | null;
  } | null;
  consumption: NeonCloudConsumption | null;
}

export interface NeonUsageResponse {
  fetchedAt: string;
  provider: {
    host: string | null;
    isNeonHost: boolean;
  };
  database: PostgresUsageMetrics;
  neonApi: NeonApiUsageResult;
}
