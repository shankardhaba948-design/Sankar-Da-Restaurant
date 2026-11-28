import React, { useRef, useState } from 'react';
import { Cloud, Download, FileSpreadsheet, Printer, RotateCcw, Upload } from 'lucide-react';
import { Expense, Language, MenuItem, Order, RestaurantAppState, StaffMember } from '../types';
import {
  discountAmount,
  grandTotal,
  staffAdvanceBalance,
  staffAdvanceRecovered,
  staffAdvanceTotal,
  staffInit,
  staffSalaryDue,
  subtotal,
  taxAmount,
  todayStr,
} from '../data/menuSeed';
import { translate } from '../i18n/translations';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsViewProps {
  state: RestaurantAppState;
  lastSaved: string | null;
  cloudConnected: boolean;
  cloudStatusMsg: string;
  onConnectCloud: (email: string, password: string) => Promise<void>;
  onPushCloud: () => Promise<void>;
  onDisconnectCloud: () => Promise<void>;
  onImportState: (imported: Partial<RestaurantAppState>) => void;
  onResetAll: () => void;
  onNotify: (msg: string) => void;
}

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function downloadCSV(filename: string, rows: Array<Array<string | number>>) {
  const csv = rows
    .map((row) =>
      row.map((v) => `"${String(v ?? '').replaceAll('"', '""')}"`).join(',')
    )
    .join('\r\n');
  downloadFile(filename, '\ufeff' + csv, 'text/csv;charset=utf-8;');
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  state,
  lastSaved,
  cloudConnected,
  cloudStatusMsg,
  onConnectCloud,
  onPushCloud,
  onDisconnectCloud,
  onImportState,
  onResetAll,
  onNotify,
}) => {
  const [cloudEmail, setCloudEmail] = useState('');
  const [cloudPassword, setCloudPassword] = useState('');
  const [connecting, setConnecting] = useState(false);
  const [resetStep, setResetStep] = useState<0 | 1 | 2>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const t = (k: string) => translate(state.language, k);

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cloudEmail.trim() || !cloudPassword) return;
    setConnecting(true);
    try {
      await onConnectCloud(cloudEmail.trim(), cloudPassword);
      setCloudPassword('');
    } finally {
      setConnecting(false);
    }
  };

  const exportBackup = () => {
    const payload = {
      version: 2,
      exportedAt: new Date().toISOString(),
      ...state,
    };
    downloadFile(
      `SankarDa_Restaurant_Backup_${todayStr()}.json`,
      JSON.stringify(payload, null, 2),
      'application/json'
    );
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (!Array.isArray(parsed.menu) || !Array.isArray(parsed.orders)) {
          throw new Error('Invalid backup format');
        }
        onImportState({
          menu: parsed.menu as MenuItem[],
          orders: parsed.orders as Order[],
          active: (parsed.active || {}) as Record<number, Order>,
          nextOrderId: Number(parsed.nextOrderId || 1),
          expenses: (parsed.expenses || []) as Expense[],
          staff: (parsed.staff || []) as StaffMember[],
          language: (parsed.language || 'en') as Language,
        });
        onNotify(t('Backup imported successfully'));
      } catch (err) {
        onNotify(
          err instanceof Error ? err.message : 'Could not import backup file'
        );
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const exportSalesCSV = () => {
    const rows: Array<Array<string | number>> = [
      [
        'Bill ID',
        'Date',
        'Time',
        'Table',
        'Payment',
        'Status',
        'Item',
        'Quantity',
        'Rate',
        'Item Amount',
        'Subtotal',
        'Discount Type',
        'Discount Value',
        'Discount Amount',
        'GST Rate',
        'GST Amount',
        'Grand Total',
      ],
    ];
    state.orders.forEach((o) =>
      o.items.forEach((x) =>
        rows.push([
          o.id,
          o.date,
          o.time,
          o.table,
          o.payment || 'Pending',
          o.status,
          x.name,
          x.qty,
          x.price,
          x.qty * x.price,
          subtotal(o),
          o.discountType || 'amount',
          o.discountValue || 0,
          discountAmount(o),
          o.gstRate || 0,
          taxAmount(o),
          grandTotal(o),
        ])
      )
    );
    downloadCSV(`SankarDa_Sales_${todayStr()}.csv`, rows);
  };

  const exportStaffCSV = () => {
    const rows: Array<Array<string | number>> = [
      [
        'Name',
        'Role',
        'Phone',
        'Monthly Salary',
        'Total Advance',
        'Advance Recovered',
        'Advance Balance',
        'Salary Due This Month',
      ],
    ];
    state.staff.map(staffInit).forEach((s) =>
      rows.push([
        s.name,
        s.role,
        s.phone,
        s.salary,
        staffAdvanceTotal(s),
        staffAdvanceRecovered(s),
        staffAdvanceBalance(s),
        staffSalaryDue(s),
      ])
    );
    downloadCSV(`SankarDa_Staff_${todayStr()}.csv`, rows);
  };

  return (
    <div className="space-y-4">
      {/* Supabase Cloud Sync */}
      <div className="bg-white border border-[#dce5d7] rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-1">
          <Cloud className="w-5 h-5 text-[#075b2b]" />
          <h2 className="text-lg font-bold text-[#1a241c]">
            {t('Supabase Online Backup & Sync')}
          </h2>
        </div>
        <p className="text-sm text-[#5d6b5f] mb-4">
          {t(
            'Connect this device using your Supabase Auth email and password. Devices signed into the same account share restaurant data.'
          )}
        </p>

        <form onSubmit={handleConnect} className="space-y-3 max-w-lg">
          <div>
            <label className="block text-xs font-semibold text-[#435246] mb-1">
              {t('Supabase Auth Email')}
            </label>
            <input
              type="email"
              autoComplete="username"
              value={cloudEmail}
              onChange={(e) => setCloudEmail(e.target.value)}
              placeholder="owner@example.com"
              className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#435246] mb-1">
              {t('Supabase Auth Password')}
            </label>
            <input
              type="password"
              autoComplete="current-password"
              value={cloudPassword}
              onChange={(e) => setCloudPassword(e.target.value)}
              placeholder="Supabase password"
              className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm"
            />
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="submit"
              disabled={connecting}
              className="px-4 py-2 min-h-[42px] rounded-xl bg-[#075b2b] hover:bg-[#097036] text-white text-xs font-bold whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              {t('Connect / Sync Now')}
            </button>
            {cloudConnected && (
              <>
                <button
                  type="button"
                  onClick={() => void onPushCloud()}
                  className="px-4 py-2 min-h-[42px] rounded-xl bg-[#edf5eb] text-[#075b2b] text-xs font-bold whitespace-nowrap cursor-pointer"
                >
                  {t('Upload Latest Data')}
                </button>
                <button
                  type="button"
                  onClick={() => void onDisconnectCloud()}
                  className="px-4 py-2 min-h-[42px] rounded-xl bg-red-50 text-[#b83232] text-xs font-bold whitespace-nowrap cursor-pointer"
                >
                  {t('Disconnect')}
                </button>
              </>
            )}
          </div>
        </form>

        <p className="mt-3 text-xs font-medium text-[#435246]">
          {cloudStatusMsg ||
            t('Cloud sync is not connected. Local data remains on this device.')}
        </p>
      </div>

      {/* Data Management & Exports */}
      <div className="bg-white border border-[#dce5d7] rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#1a241c]">
              {t('Settings & Data')}
            </h2>
            <p className="text-xs text-[#5d6b5f] mt-0.5 tabular-nums">
              {lastSaved
                ? `${t('Last saved')}: ${new Date(lastSaved).toLocaleString()}`
                : t('No changes saved yet')}
            </p>
          </div>
          <PWAInstallButton language={state.language} variant="card" />
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={exportBackup}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#075b2b] text-white text-xs font-bold whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{t('Export Backup (JSON)')}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#edf5eb] text-[#075b2b] text-xs font-bold whitespace-nowrap cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{t('Import Backup (JSON)')}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={exportSalesCSV}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl border border-[#dce5d7] bg-white text-[#1a241c] text-xs font-bold whitespace-nowrap cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#075b2b]" />
            <span>{t('Export Sales CSV')}</span>
          </button>

          <button
            type="button"
            onClick={exportStaffCSV}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl border border-[#dce5d7] bg-white text-[#1a241c] text-xs font-bold whitespace-nowrap cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#075b2b]" />
            <span>{t('Export Staff CSV')}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl border border-[#dce5d7] bg-white text-[#1a241c] text-xs font-bold whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#075b2b]" />
            <span>{t('Print Current Page')}</span>
          </button>
        </div>

        <div className="pt-3 border-t border-[#eef2eb]">
          {resetStep === 0 && (
            <button
              type="button"
              onClick={() => setResetStep(1)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl bg-red-50 text-[#b83232] hover:bg-red-100 text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t('Reset App Data')}</span>
            </button>
          )}

          {resetStep === 1 && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 space-y-2.5 max-w-md">
              <p className="text-xs font-semibold text-[#8b1d1d]">
                {t('Reset all local restaurant data? Export a backup first.')}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setResetStep(0)}
                  className="flex-1 min-h-[38px] rounded-lg bg-white border border-red-200 text-xs font-semibold"
                >
                  {t('Cancel')}
                </button>
                <button
                  type="button"
                  onClick={() => setResetStep(2)}
                  className="flex-1 min-h-[38px] rounded-lg bg-[#b83232] text-white text-xs font-bold"
                >
                  {t('Confirm Permanent Reset')}
                </button>
              </div>
            </div>
          )}

          {resetStep === 2 && (
            <div className="p-3.5 rounded-xl bg-red-100 border border-red-300 space-y-2.5 max-w-md">
              <p className="text-xs font-bold text-[#741212]">
                {t('Confirm Permanent Reset')}?
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setResetStep(0)}
                  className="flex-1 min-h-[38px] rounded-lg bg-white border border-red-200 text-xs font-semibold"
                >
                  {t('Cancel')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setResetStep(0);
                    onResetAll();
                  }}
                  className="flex-1 min-h-[38px] rounded-lg bg-[#991b1b] text-white text-xs font-bold"
                >
                  {t('Reset App Data')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
