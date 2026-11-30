'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  Cloud,
  Database,
  HardDrive,
  RefreshCw,
  Server,
  Zap,
} from 'lucide-react';
import { Alert } from '@/components/common/Alert';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { getErrorMessage } from '@/lib/api/errors';
import { systemApi } from '../api/system.api';

function formatBytes(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined || !Number.isFinite(bytes) || bytes < 0) {
    return 'Unavailable';
  }
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** idx;
  return `${value >= 100 || idx === 0 ? value.toFixed(0) : value.toFixed(2)} ${units[idx]}`;
}

function formatCount(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return 'Unavailable';
  }
  return value.toLocaleString('en-IN');
}

function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return 'Unavailable';
  }
  return `${value.toFixed(2)}%`;
}

function formatDurationSeconds(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined || !Number.isFinite(seconds) || seconds < 0) {
    return 'Unavailable';
  }
  const hrs = seconds / 3600;
  if (hrs >= 1) {
    return `${hrs.toFixed(2)} hrs (${Math.round(seconds).toLocaleString('en-IN')} s)`;
  }
  const mins = seconds / 60;
  if (mins >= 1) {
    return `${mins.toFixed(1)} min (${Math.round(seconds).toLocaleString('en-IN')} s)`;
  }
  return `${Math.round(seconds).toLocaleString('en-IN')} s`;
}

function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return 'Unavailable';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Unavailable';
  return d.toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function NeonDatabaseUsageSection() {
  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['system', 'neon-usage'],
    queryFn: () => systemApi.getNeonUsage(),
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
    retry: 1,
  });

  const db = data?.database;
  const neonApi = data?.neonApi;

  return (
    <Card className="border border-slate-200 shadow-2xs overflow-hidden">
      <CardHeader className="py-3.5 px-4 border-b border-slate-100 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-emerald-50 border border-emerald-200/80 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
            <Database className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-800">
                Neon Database Usage
              </CardTitle>
              {data?.provider.isNeonHost && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Neon PostgreSQL
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Live database storage, connection pool, and resource consumption (auto-refreshes every 30s)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-center">
          {data?.fetchedAt && (
            <span className="text-[11px] text-slate-400">
              Updated: {formatDateTime(data.fetchedAt)}
            </span>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="h-7 px-2.5 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1 ${isFetching ? 'animate-spin' : ''}`} />
            {isFetching ? 'Refreshing...' : 'Refresh'}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-4 space-y-4">
        {isLoading ? (
          <div className="space-y-3 py-4">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <RefreshCw className="h-3.5 w-3.5 animate-spin text-emerald-600" />
              <span>Fetching live Neon database metrics...</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-20 rounded-xl bg-slate-100 animate-pulse border border-slate-200/60"
                />
              ))}
            </div>
          </div>
        ) : isError ? (
          <Alert variant="error" title="Unable to retrieve Neon database usage">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <span>{getErrorMessage(error)}</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                className="self-start sm:self-auto"
              >
                Retry
              </Button>
            </div>
          </Alert>
        ) : (
          <>
            {/* Connection Target Summary */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200/80 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Server className="h-3.5 w-3.5 text-slate-400" />
                <strong className="font-semibold text-slate-700">Host:</strong>{' '}
                <span className="font-mono text-[11px]">{data?.provider.host ?? 'Unavailable'}</span>
              </span>
              <span>
                <strong className="font-semibold text-slate-700">Database:</strong>{' '}
                <span className="font-mono text-[11px]">{db?.databaseName ?? 'Unavailable'}</span>
              </span>
              <span>
                <strong className="font-semibold text-slate-700">Engine:</strong>{' '}
                {db?.postgresVersion ?? 'Unavailable'}
              </span>
            </div>

            {/* Live PostgreSQL Metrics */}
            {db && !db.available ? (
              <Alert variant="error" title="PostgreSQL telemetry unavailable">
                {db.error || 'Could not query live PostgreSQL usage metrics.'}
              </Alert>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="rounded-xl border border-slate-200/90 bg-white p-3">
                    <div className="flex items-center justify-between text-slate-500 mb-1">
                      <span className="text-[11px] font-semibold uppercase tracking-wider">
                        Database Size
                      </span>
                      <HardDrive className="h-3.5 w-3.5 text-emerald-600" />
                    </div>
                    <div className="text-lg font-bold text-slate-900">
                      {formatBytes(db?.databaseSizeBytes)}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {formatCount(db?.tableCount)} tables &bull; {formatCount(db?.totalLiveRows)} live rows
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200/90 bg-white p-3">
                    <div className="flex items-center justify-between text-slate-500 mb-1">
                      <span className="text-[11px] font-semibold uppercase tracking-wider">
                        Connections
                      </span>
                      <Activity className="h-3.5 w-3.5 text-sky-600" />
                    </div>
                    <div className="text-lg font-bold text-slate-900">
                      {db?.totalConnections !== null && db?.totalConnections !== undefined
                        ? `${formatCount(db.totalConnections)} / ${formatCount(db.maxConnections)}`
                        : 'Unavailable'}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Active: {formatCount(db?.activeConnections)} &bull; Idle:{' '}
                      {formatCount(db?.idleConnections)}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200/90 bg-white p-3">
                    <div className="flex items-center justify-between text-slate-500 mb-1">
                      <span className="text-[11px] font-semibold uppercase tracking-wider">
                        Cache Hit Ratio
                      </span>
                      <Zap className="h-3.5 w-3.5 text-amber-600" />
                    </div>
                    <div className="text-lg font-bold text-slate-900">
                      {formatPercent(db?.cacheHitRatioPercent)}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Hits: {formatCount(db?.blocksHit)} &bull; Reads: {formatCount(db?.blocksRead)}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200/90 bg-white p-3">
                    <div className="flex items-center justify-between text-slate-500 mb-1">
                      <span className="text-[11px] font-semibold uppercase tracking-wider">
                        Transactions
                      </span>
                      <Database className="h-3.5 w-3.5 text-indigo-600" />
                    </div>
                    <div className="text-lg font-bold text-slate-900">
                      {formatCount(db?.xactCommit)}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Rollbacks: {formatCount(db?.xactRollback)} &bull; Dead rows:{' '}
                      {formatCount(db?.totalDeadRows)}
                    </p>
                  </div>
                </div>
              </>
            )}

            {/* Neon Cloud API Consumption & Quotas */}
            <div className="rounded-xl border border-slate-200/90 bg-slate-50/40 p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Cloud className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-700">
                    Neon Cloud API Consumption &amp; Quotas
                  </span>
                </div>
                {neonApi?.project && (
                  <span className="text-[11px] text-slate-500">
                    Project: <strong className="text-slate-700">{neonApi.project.name}</strong>
                    {neonApi.project.regionId ? ` (${neonApi.project.regionId})` : ''}
                  </span>
                )}
              </div>

              {!neonApi?.configured ? (
                <p className="text-xs text-slate-500">
                  {neonApi?.reason ||
                    'Neon Cloud API metrics are unavailable because NEON_API_KEY is not configured on the server.'}
                </p>
              ) : !neonApi.available ? (
                <Alert variant="error" title="Neon Cloud API unavailable">
                  {neonApi.error || 'Failed to retrieve project consumption from Neon API.'}
                </Alert>
              ) : (
                <>
                  {(neonApi.consumption?.periodStart || neonApi.consumption?.periodEnd) && (
                    <p className="text-[11px] text-slate-500">
                      Billing period: {formatDateTime(neonApi.consumption?.periodStart)} &rarr;{' '}
                      {formatDateTime(neonApi.consumption?.periodEnd)}
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    <div className="rounded-lg bg-white border border-slate-200/80 p-2.5">
                      <div className="text-[11px] font-medium text-slate-500">Compute Time</div>
                      <div className="text-sm font-bold text-slate-900 mt-0.5">
                        {formatDurationSeconds(neonApi.consumption?.computeTimeSeconds)}
                      </div>
                      {neonApi.consumption?.quota?.computeTimeSeconds != null && (
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Quota: {formatDurationSeconds(neonApi.consumption.quota.computeTimeSeconds)}
                        </div>
                      )}
                    </div>

                    <div className="rounded-lg bg-white border border-slate-200/80 p-2.5">
                      <div className="text-[11px] font-medium text-slate-500">Active Time</div>
                      <div className="text-sm font-bold text-slate-900 mt-0.5">
                        {formatDurationSeconds(neonApi.consumption?.activeTimeSeconds)}
                      </div>
                      {neonApi.consumption?.quota?.activeTimeSeconds != null && (
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Quota: {formatDurationSeconds(neonApi.consumption.quota.activeTimeSeconds)}
                        </div>
                      )}
                    </div>

                    <div className="rounded-lg bg-white border border-slate-200/80 p-2.5">
                      <div className="text-[11px] font-medium text-slate-500">
                        Synthetic / Logical Storage
                      </div>
                      <div className="text-sm font-bold text-slate-900 mt-0.5">
                        {formatBytes(
                          neonApi.consumption?.syntheticStorageBytes ??
                            neonApi.consumption?.logicalSizeBytes,
                        )}
                      </div>
                      {neonApi.consumption?.quota?.logicalSizeBytes != null && (
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Quota: {formatBytes(neonApi.consumption.quota.logicalSizeBytes)}
                        </div>
                      )}
                    </div>

                    <div className="rounded-lg bg-white border border-slate-200/80 p-2.5">
                      <div className="text-[11px] font-medium text-slate-500">Written Data</div>
                      <div className="text-sm font-bold text-slate-900 mt-0.5">
                        {formatBytes(neonApi.consumption?.writtenDataBytes)}
                      </div>
                      {neonApi.consumption?.quota?.writtenDataBytes != null && (
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Quota: {formatBytes(neonApi.consumption.quota.writtenDataBytes)}
                        </div>
                      )}
                    </div>

                    <div className="rounded-lg bg-white border border-slate-200/80 p-2.5">
                      <div className="text-[11px] font-medium text-slate-500">Data Transfer</div>
                      <div className="text-sm font-bold text-slate-900 mt-0.5">
                        {formatBytes(neonApi.consumption?.dataTransferBytes)}
                      </div>
                      {neonApi.consumption?.quota?.dataTransferBytes != null && (
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Quota: {formatBytes(neonApi.consumption.quota.dataTransferBytes)}
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
