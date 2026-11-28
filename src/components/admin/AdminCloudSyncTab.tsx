import React, { useState } from 'react';
import {
  Database,
  Cloud,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check,
  UploadCloud,
  RefreshCw,
  Download,
  Upload,
  Trash2,
} from 'lucide-react';
import { store, useStoreSyncStatus } from '../../lib/store';
import {
  SUPABASE_SQL_SCHEMA,
  getActiveSupabaseCredentials,
  saveRuntimeSupabaseConfig,
  clearRuntimeSupabaseConfig,
} from '../../lib/supabase';

export const AdminCloudSyncTab: React.FC = () => {
  const syncStatus = useStoreSyncStatus();
  const activeCreds = getActiveSupabaseCredentials();

  const [supaUrl, setSupaUrl] = useState(activeCreds.url);
  const [supaKey, setSupaKey] = useState(activeCreds.anonKey);
  const [copiedSql, setCopiedSql] = useState(false);
  const [copiedEnv, setCopiedEnv] = useState(false);
  const [actionMsg, setActionMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const handleCopySql = async () => {
    await navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  const handleCopyEnv = async () => {
    const envSnippet = `VITE_SUPABASE_URL=${supaUrl || 'https://your-project.supabase.co'}\nVITE_SUPABASE_ANON_KEY=${supaKey || 'your-anon-public-key'}`;
    await navigator.clipboard.writeText(envSnippet);
    setCopiedEnv(true);
    setTimeout(() => setCopiedEnv(false), 2500);
  };

  const handleConnectRuntime = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supaUrl.trim() || !supaKey.trim()) return;
    setBusy(true);
    setActionMsg(null);
    saveRuntimeSupabaseConfig(supaUrl, supaKey);
    const res = await store.syncFromCloud();
    setBusy(false);
    if (res.state === 'synced') {
      setActionMsg({
        type: 'ok',
        text: 'Connected to Supabase! Live database tables synced cleanly.',
      });
    } else {
      setActionMsg({
        type: 'err',
        text: res.errorMessage || 'Connected, check that SQL tables exist in Supabase.',
      });
    }
  };

  const handlePushAll = async () => {
    setBusy(true);
    setActionMsg(null);
    const res = await store.pushAllToCloud();
    setBusy(false);
    if (res.ok) {
      setActionMsg({
        type: 'ok',
        text: 'All local vehicles, bookings, and business settings pushed to Supabase Cloud!',
      });
    } else {
      setActionMsg({
        type: 'err',
        text: res.error || 'Push failed. Ensure Supabase SQL schema is executed.',
      });
    }
  };

  const handlePullNow = async () => {
    setBusy(true);
    setActionMsg(null);
    const res = await store.syncFromCloud();
    setBusy(false);
    if (res.state === 'synced') {
      setActionMsg({ type: 'ok', text: 'Latest data pulled from Supabase Cloud.' });
    } else {
      setActionMsg({ type: 'err', text: res.errorMessage || 'Cloud pull failed.' });
    }
  };

  const handleDisconnectRuntime = () => {
    clearRuntimeSupabaseConfig();
    setSupaUrl('');
    setSupaKey('');
    void store.syncFromCloud();
    setActionMsg({ type: 'ok', text: 'Runtime cloud credentials cleared.' });
  };

  const handleExportJson = () => {
    const blob = new Blob([store.exportSnapshot()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `airgocabs-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = store.importSnapshot(String(reader.result || ''));
      if (res.ok) {
        setActionMsg({ type: 'ok', text: 'JSON backup imported and applied across site!' });
      } else {
        setActionMsg({ type: 'err', text: res.error || 'Failed to import JSON file.' });
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Live Diagnostics Banner */}
      <div className="p-6 bg-white border border-[#E7E7E5] rounded-[6px] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Cloud className="w-4 h-4 text-[#286BFF]" />
              <h3 className="font-display text-lg font-bold text-[#111318]">
                Live Website Sync & Cloud Database
              </h3>
            </div>
            <p className="text-xs text-[#666666] leading-relaxed max-w-2xl">
              Updates in Admin always sync immediately across open tabs in your browser. To publish updates automatically to <strong>all public visitors on airgocabs.com across all devices</strong>, connect a shared Supabase database via environment variables.
            </p>
          </div>

          <div className="shrink-0">
            {syncStatus.state === 'synced' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-mono font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Cloud Sync Active ({syncStatus.source})
              </span>
            ) : syncStatus.state === 'error' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-mono font-semibold">
                <AlertTriangle className="w-3.5 h-3.5" />
                Sync Error
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-mono font-semibold">
                <AlertTriangle className="w-3.5 h-3.5" />
                Browser-Only Mode
              </span>
            )}
          </div>
        </div>

        {syncStatus.errorMessage && (
          <div className="p-3.5 rounded-[4px] bg-red-50 border border-red-200 text-xs text-red-700 font-mono">
            {syncStatus.errorMessage}
          </div>
        )}

        {actionMsg && (
          <div
            className={`p-3.5 rounded-[4px] text-xs flex items-center gap-2 ${
              actionMsg.type === 'ok'
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                : 'bg-red-50 border border-red-200 text-red-700'
            }`}
          >
            {actionMsg.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>{actionMsg.text}</span>
          </div>
        )}

        {syncStatus.state === 'local-only' && (
          <div className="p-4 rounded-[4px] bg-[#F7F7F5] border border-[#E7E7E5] text-xs text-[#444850] space-y-2">
            <div className="font-semibold text-[#111318]">
              Why didn&apos;t updates show on other devices previously?
            </div>
            <p className="leading-relaxed">
              Without <code className="font-mono text-[#111318]">VITE_SUPABASE_URL</code> &{' '}
              <code className="font-mono text-[#111318]">VITE_SUPABASE_ANON_KEY</code> configured in your hosting build environment (e.g., Cloudflare Pages / Vercel), edits save in your current browser&apos;s <code className="font-mono">localStorage</code> only. Follow Steps 1–3 below to enable real-time global sync across every visitor&apos;s device.
            </p>
          </div>
        )}
      </div>

      {/* Step 1: Connect / Test Supabase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 bg-white border border-[#E7E7E5] rounded-[6px] space-y-5">
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#286BFF] font-bold">
              Step 1 &bull; Database Connection
            </span>
            <h4 className="font-display text-base font-bold text-[#111318]">
              Supabase Credentials & Live Sync
            </h4>
          </div>

          <form onSubmit={handleConnectRuntime} className="space-y-3.5 text-xs">
            <div className="space-y-1">
              <label className="font-mono text-[#666666] uppercase text-[10px]">
                Supabase Project URL (VITE_SUPABASE_URL)
              </label>
              <input
                type="url"
                value={supaUrl}
                onChange={(e) => setSupaUrl(e.target.value)}
                placeholder="https://xxxxxxxxxxxx.supabase.co"
                disabled={activeCreds.source === 'env'}
                className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2.5 font-mono text-[#111318] disabled:bg-[#F7F7F5]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-mono text-[#666666] uppercase text-[10px]">
                Supabase Anon Public Key (VITE_SUPABASE_ANON_KEY)
              </label>
              <input
                type="text"
                value={supaKey}
                onChange={(e) => setSupaKey(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                disabled={activeCreds.source === 'env'}
                className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2.5 font-mono text-[#111318] disabled:bg-[#F7F7F5]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {activeCreds.source !== 'env' && (
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 rounded-[4px] bg-[#111318] hover:bg-[#286BFF] text-white font-semibold uppercase tracking-wider transition-colors flex items-center gap-1.5"
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>Connect & Test Browser Sync</span>
                </button>
              )}

              {activeCreds.source !== 'none' && (
                <>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handlePushAll}
                    className="px-4 py-2 rounded-[4px] bg-[#286BFF] hover:bg-[#1B57DE] text-white font-semibold uppercase tracking-wider transition-colors flex items-center gap-1.5"
                  >
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>Push All Fleet & Settings</span>
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={handlePullNow}
                    className="px-3.5 py-2 rounded-[4px] bg-[#F7F7F5] hover:bg-[#EAEAEA] text-[#111318] border border-[#E7E7E5] font-medium uppercase tracking-wider flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Pull</span>
                  </button>
                </>
              )}

              {activeCreds.source === 'runtime' && (
                <button
                  type="button"
                  onClick={handleDisconnectRuntime}
                  className="px-3 py-2 rounded-[4px] bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 flex items-center gap-1"
                  title="Clear runtime credentials"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </form>

          <div className="p-3.5 rounded-[4px] bg-[#F7F7F5] border border-[#E7E7E5] text-[11px] space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#111318]">
                For All Public Visitors (Set in Cloudflare Pages / Hosting Env Vars):
              </span>
              <button
                type="button"
                onClick={handleCopyEnv}
                className="inline-flex items-center gap-1 text-[#286BFF] hover:underline font-mono text-[10px]"
              >
                {copiedEnv ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedEnv ? 'Copied' : 'Copy .env'}</span>
              </button>
            </div>
            <pre className="p-2.5 rounded bg-[#111318] text-[#E5E7EB] font-mono text-[10px] overflow-x-auto">
{`VITE_SUPABASE_URL=${supaUrl || 'https://your-project.supabase.co'}
VITE_SUPABASE_ANON_KEY=${supaKey || 'your-anon-public-key'}`}
            </pre>
          </div>
        </div>

        {/* Step 2: SQL & JSON Snapshot Backup */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 bg-white border border-[#E7E7E5] rounded-[6px] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#286BFF] font-bold block">
                  Step 2 &bull; SQL Schema
                </span>
                <h4 className="font-display text-base font-bold text-[#111318]">
                  Initialize Supabase Tables
                </h4>
              </div>
              <button
                type="button"
                onClick={handleCopySql}
                className="px-3 py-1.5 rounded-[4px] bg-[#111318] hover:bg-[#286BFF] text-white text-[11px] font-mono flex items-center gap-1.5 transition-colors"
              >
                {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSql ? 'Copied SQL!' : 'Copy SQL'}</span>
              </button>
            </div>
            <p className="text-xs text-[#666666] leading-relaxed">
              Run this SQL once inside your Supabase Dashboard &rarr; <strong>SQL Editor</strong> to create the <code className="font-mono text-[#111318]">vehicles</code>, <code className="font-mono text-[#111318]">bookings</code>, and <code className="font-mono text-[#111318]">business_settings</code> tables.
            </p>
            <pre className="h-36 p-3 rounded-[4px] bg-[#0D1017] text-[#9CA3AF] font-mono text-[10px] overflow-auto border border-[#232732]">
              {SUPABASE_SQL_SCHEMA}
            </pre>
          </div>

          <div className="p-6 bg-white border border-[#E7E7E5] rounded-[6px] space-y-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#777777] font-bold block">
                Portable Snapshot
              </span>
              <h4 className="font-display text-base font-bold text-[#111318]">
                JSON Export & Restore
              </h4>
            </div>
            <div className="flex flex-wrap gap-2.5 text-xs">
              <button
                type="button"
                onClick={handleExportJson}
                className="px-4 py-2 rounded-[4px] bg-[#F7F7F5] hover:bg-[#EAEAEA] border border-[#E7E7E5] text-[#111318] font-medium flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Backup JSON</span>
              </button>

              <label className="px-4 py-2 rounded-[4px] bg-[#111318] hover:bg-[#286BFF] text-white font-medium flex items-center gap-1.5 cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5" />
                <span>Restore Backup JSON</span>
                <input
                  type="file"
                  accept="application/json"
                  onChange={handleImportJson}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
