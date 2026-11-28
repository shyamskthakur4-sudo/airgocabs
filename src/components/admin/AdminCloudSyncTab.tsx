import React, { useState } from 'react';
import {
  Cloud,
  CheckCircle2,
  AlertTriangle,
  UploadCloud,
  RefreshCw,
  Download,
  Upload,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import { store, useStoreSyncStatus } from '../../lib/store';

export const AdminCloudSyncTab: React.FC = () => {
  const syncStatus = useStoreSyncStatus();
  const [actionMsg, setActionMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const handlePushAll = async () => {
    setBusy(true);
    setActionMsg(null);
    const res = await store.pushAllToCloud();
    setBusy(false);
    if (res.ok) {
      setActionMsg({
        type: 'ok',
        text: 'All vehicles, settings, and bookings published to global Cloudflare Edge KV!',
      });
    } else {
      setActionMsg({
        type: 'err',
        text: res.error || 'Failed to publish to Cloudflare Edge.',
      });
    }
  };

  const handlePullNow = async () => {
    setBusy(true);
    setActionMsg(null);
    const res = await store.syncFromCloud();
    setBusy(false);
    if (res.state === 'synced') {
      setActionMsg({
        type: 'ok',
        text: 'Pulled latest live vehicles, settings, and bookings from Cloudflare Edge.',
      });
    } else {
      setActionMsg({
        type: 'err',
        text: res.errorMessage || 'Cloud pull failed.',
      });
    }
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
        setActionMsg({
          type: 'ok',
          text: 'JSON backup imported and published globally!',
        });
      } else {
        setActionMsg({ type: 'err', text: res.error || 'Failed to import JSON file.' });
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Primary Cloudflare Edge Sync Card */}
      <div className="p-6 bg-white border border-[#E7E7E5] rounded-[8px] shadow-subtle space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Cloud className="w-4 h-4 text-[#286BFF]" />
              <h3 className="font-display text-lg font-bold text-[#111318]">
                Global Live Sync — Cloudflare Edge KV
              </h3>
            </div>
            <p className="text-xs text-[#666666] leading-relaxed max-w-2xl">
              Connected directly to <code className="font-mono text-[#111318]">https://api.airgocabs.com</code>. Any vehicle price, availability, or business setting saved in Admin is published globally to all visitors across all devices in real time.
            </p>
          </div>

          <div className="shrink-0">
            {syncStatus.state === 'synced' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-mono font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Live Edge Sync Active
              </span>
            ) : syncStatus.state === 'syncing' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-mono font-semibold">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Syncing...
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-mono font-semibold">
                <AlertTriangle className="w-3.5 h-3.5" />
                Sync Attention Needed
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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-[6px] bg-[#F7F7F5] border border-[#E7E7E5] space-y-1">
            <span className="text-[10px] font-mono uppercase text-[#777777] flex items-center gap-1.5">
              <Globe className="w-3 h-3 text-[#286BFF]" />
              API Endpoint
            </span>
            <div className="font-mono font-semibold text-[#111318]">api.airgocabs.com</div>
          </div>

          <div className="p-4 rounded-[6px] bg-[#F7F7F5] border border-[#E7E7E5] space-y-1">
            <span className="text-[10px] font-mono uppercase text-[#777777] flex items-center gap-1.5">
              <ShieldCheck className="w-3 h-3 text-emerald-600" />
              Write Security
            </span>
            <div className="font-mono font-semibold text-[#111318]">Server-Verified Passhash</div>
          </div>

          <div className="p-4 rounded-[6px] bg-[#F7F7F5] border border-[#E7E7E5] space-y-1">
            <span className="text-[10px] font-mono uppercase text-[#777777]">Last Synced</span>
            <div className="font-mono font-semibold text-[#111318]">
              {syncStatus.lastSyncedAt
                ? new Date(syncStatus.lastSyncedAt).toLocaleString()
                : 'Ready to publish'}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            disabled={busy}
            onClick={handlePushAll}
            className="px-5 py-2.5 rounded-[5px] bg-[#286BFF] hover:bg-[#1B57DE] text-white text-xs font-semibold uppercase tracking-wider transition-colors flex items-center gap-2 disabled:opacity-60"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Publish All Fleet & Settings to Live Site</span>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={handlePullNow}
            className="px-4 py-2.5 rounded-[5px] bg-[#F7F7F5] hover:bg-[#EAEAEA] text-[#111318] border border-[#E7E7E5] text-xs font-medium uppercase tracking-wider flex items-center gap-2 disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
            <span>Pull Latest Live Data</span>
          </button>
        </div>
      </div>

      {/* Portable Backup Card */}
      <div className="p-6 bg-white border border-[#E7E7E5] rounded-[8px] shadow-subtle space-y-4">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#777777] font-bold block">
            Portable Snapshot
          </span>
          <h4 className="font-display text-base font-bold text-[#111318]">
            JSON Backup & Restore
          </h4>
          <p className="text-xs text-[#666666] mt-1">
            Download a full JSON backup of your 25-car fleet, settings, and bookings, or restore from a saved file.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 text-xs">
          <button
            type="button"
            onClick={handleExportJson}
            className="px-4 py-2 rounded-[5px] bg-[#F7F7F5] hover:bg-[#EAEAEA] border border-[#E7E7E5] text-[#111318] font-medium flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Backup JSON</span>
          </button>

          <label className="px-4 py-2 rounded-[5px] bg-[#111318] hover:bg-[#286BFF] text-white font-medium flex items-center gap-1.5 cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5" />
            <span>Restore & Publish JSON</span>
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
  );
};
