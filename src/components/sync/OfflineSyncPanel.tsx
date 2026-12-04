import React, { useState } from 'react';
import { Download, Upload, HardDrive, WifiOff, CheckCircle2, RefreshCw, AlertTriangle, Database } from 'lucide-react';
import { LanguageCode } from '../../types';
import { getTranslation } from '../../services/translate';
import { StorageService } from '../../services/storage';
import { SpeechService } from '../../services/speech';

interface Props {
  lang: LanguageCode;
  onDataRestored?: () => void;
}

export const OfflineSyncPanel: React.FC<Props> = ({ lang, onDataRestored }) => {
  const [importStatus, setImportStatus] = useState<string>('');
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncSuccess, setSyncSuccess] = useState<boolean>(true);

  const t = (key: string) => getTranslation(lang, key);

  // Compute local storage usage
  const getStorageSizeKB = (): number => {
    let total = 0;
    for (let x in localStorage) {
      if (localStorage.hasOwnProperty(x)) {
        total += (localStorage[x].length * 2) / 1024;
      }
    }
    return Math.max(12, Math.round(total));
  };

  const handleExportJSON = () => {
    const jsonStr = StorageService.generateOfflineBackup();
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `PrayogShala_Offline_Backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    SpeechService.playSound('success');
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const success = StorageService.restoreOfflineBackup(content);
      if (success) {
        setImportStatus('Backup successfully imported! All observations and assessments restored.');
        SpeechService.playSound('success');
        if (onDataRestored) onDataRestored();
      } else {
        setImportStatus('Error: Invalid backup file format.');
        SpeechService.playSound('alert');
      }
    };
    reader.readAsText(file);
  };

  const handleSimulateSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      setSyncSuccess(true);
      SpeechService.playSound('success');
    }, 1200);
  };

  return (
    <div className="space-y-4">
      {/* Offline Guarantee Card */}
      <div className="bg-slate-900 text-white rounded-xl p-4 shadow-sm border border-slate-800 relative overflow-hidden">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-xl">
            📡
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold">100% Offline-First Architecture</h3>
              <span className="text-[10px] bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800 font-bold uppercase tracking-wider">
                Air-Gapped Ready
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5 max-w-xl leading-relaxed">
              PrayogShala runs without continuous internet. Every physical simulation, observation record, audio narration, and teacher assessment functions directly in client browser storage.
            </p>
          </div>
        </div>
      </div>

      {/* USB Backup Exchange for Rural Schools */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="bg-white dark:bg-slate-900 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center border border-blue-200 dark:border-blue-800">
              <Download className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800 dark:text-white">Export Portable Backup (JSON)</h4>
              <p className="text-[10px] text-slate-400">Save student trials and records to USB drive.</p>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Download a lightweight JSON package containing recorded trials, calculations, and evaluations to transfer between offline school laptops.
          </p>

          <button
            onClick={handleExportJSON}
            className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-sm transition active:scale-[0.99]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t('export_backup')}</span>
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center border border-amber-200 dark:border-amber-800">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800 dark:text-white">Import Offline Backup</h4>
              <p className="text-[10px] text-slate-400">Restore dataset from flash drive.</p>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Select a previously exported PrayogShala JSON backup to load class records and continue lab sessions seamlessly.
          </p>

          <label className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs border border-slate-200 dark:border-slate-700 transition cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{t('import_backup')}</span>
            <input
              type="file"
              accept=".json"
              onChange={handleImportJSON}
              className="hidden"
            />
          </label>

          {importStatus && (
            <p className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 text-center">
              {importStatus}
            </p>
          )}
        </div>
      </div>

      {/* Storage Meter & Cloud Sync Status */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-3.5 sm:p-4 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <HardDrive className="w-4 h-4 text-slate-400" />
          <div>
            <span className="text-xs font-bold text-slate-800 dark:text-white block">
              {t('storage_used')}: ~{getStorageSizeKB()} KB
            </span>
            <span className="text-[10px] text-slate-400">Persistent IndexedDB / LocalStorage active</span>
          </div>
        </div>

        <button
          onClick={handleSimulateSync}
          disabled={isSyncing}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
          <span>{isSyncing ? 'Syncing...' : 'Simulate Low-Bandwidth Cloud Sync'}</span>
        </button>
      </div>
    </div>
  );
};
