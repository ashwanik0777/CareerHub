'use client';

import * as React from 'react';
import { Cpu, RefreshCw, Trash2 } from 'lucide-react';
import { cn } from '@platform/ui';
import { useAdminRequest } from '@/components/admin/toaster';
import { btn } from '@/components/admin/ui';
import { StatusTile } from '@/components/admin/status-tile';

interface AiHealth {
  status: string;
  modelLoaded: boolean;
  warmedUp: boolean;
  avgLatencyMs?: number;
  version?: string;
}

/** Reads the public AI health probe from the browser (keeps the model runtime out of this page's server bundle). */
export function AiHealthTile() {
  const [health, setHealth] = React.useState<AiHealth | null>(null);
  const [error, setError] = React.useState(false);
  const [loading, setLoading] = React.useState(true);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch('/api/ai/health', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || !data.health) throw new Error();
      setHealth(data.health);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  const state = error ? 'fail' : !health ? 'loading' : health.status === 'healthy' ? 'ok' : health.status === 'uninitialized' ? 'idle' : 'warn';
  const value = error
    ? 'Health endpoint unreachable'
    : !health
      ? 'Checking…'
      : health.status === 'healthy'
        ? `${health.avgLatencyMs ? `${Math.round(health.avgLatencyMs)} ms avg` : 'Loaded'}${health.version ? ` · ${health.version.slice(0, 14)}` : ''}`
        : health.status === 'uninitialized'
          ? 'Idle, loads on first prediction'
          : health.status;

  return (
    <StatusTile
      icon={<Cpu className="h-4 w-4" />}
      title="AI model"
      state={state}
      value={value}
      action={
        <button type="button" onClick={load} className={cn(btn.iconSm, 'h-7 w-7')} aria-label="Refresh model status">
          <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} />
        </button>
      }
    />
  );
}

export function CleanupButton() {
  const { send, pending } = useAdminRequest();
  return (
    <button type="button" disabled={pending !== null} onClick={() => send('cleanup', '/api/admin/maintenance', 'POST')} className={btn.secondary}>
      {pending ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-indigo-500" />
      ) : (
        <Trash2 className="h-4 w-4" />
      )}
      Clean up expired data
    </button>
  );
}
