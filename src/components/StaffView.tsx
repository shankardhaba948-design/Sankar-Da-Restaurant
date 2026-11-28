import React, { useState } from 'react';
import { ChevronDown, Plus, Trash2, X } from 'lucide-react';
import { Language, StaffMember } from '../types';
import {
  money,
  monthKey,
  staffAdvanceBalance,
  staffAdvanceRecovered,
  staffAdvanceTotal,
  staffInit,
  staffMonthSettled,
  staffSalaryDue,
  todayStr,
} from '../data/menuSeed';
import { translate } from '../i18n/translations';

interface StaffViewProps {
  staff: StaffMember[];
  language: Language;
  onUpdateStaff: (nextStaff: StaffMember[]) => void;
  onNotify: (msg: string) => void;
}

export const StaffView: React.FC<StaffViewProps> = ({
  staff,
  language,
  onUpdateStaff,
  onNotify,
}) => {
  const [staffModal, setStaffModal] = useState<{
    mode: 'add' | 'edit';
    id?: number;
    name: string;
    role: string;
    phone: string;
    salary: string;
  } | null>(null);

  const [advanceModal, setAdvanceModal] = useState<{
    staffId: number;
    staffName: string;
    amount: string;
    date: string;
    note: string;
    error: string;
  } | null>(null);

  const [salaryModal, setSalaryModal] = useState<{
    staffId: number;
    staffName: string;
    due: number;
    advanceRemaining: number;
    cashAmount: string;
    deduction: string;
    date: string;
    error: string;
  } | null>(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const t = (k: string) => translate(language, k);
  const normalized = staff.map(staffInit);

  const totalAdv = normalized.reduce((a, s) => a + staffAdvanceTotal(s), 0);
  const totalBalance = normalized.reduce((a, s) => a + staffAdvanceBalance(s), 0);
  const totalDue = normalized.reduce((a, s) => a + staffSalaryDue(s), 0);

  const handleSaveStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffModal) return;
    const name = staffModal.name.trim();
    if (!name) return;
    const salary = Math.max(0, Number(staffModal.salary) || 0);

    if (staffModal.mode === 'add') {
      const next: StaffMember = {
        id: Date.now(),
        name,
        role: staffModal.role.trim() || 'Staff',
        phone: staffModal.phone.trim(),
        salary,
        advances: [],
        salaryPayments: [],
      };
      onUpdateStaff([...normalized, next]);
    } else if (staffModal.id !== undefined) {
      onUpdateStaff(
        normalized.map((s) =>
          s.id === staffModal.id
            ? {
                ...s,
                name,
                role: staffModal.role.trim() || 'Staff',
                phone: staffModal.phone.trim(),
                salary,
              }
            : s
        )
      );
    }
    setStaffModal(null);
  };

  const handleSaveAdvance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!advanceModal) return;
    const amt = Number(advanceModal.amount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setAdvanceModal({ ...advanceModal, error: t('Enter a valid amount') });
      return;
    }

    onUpdateStaff(
      normalized.map((s) =>
        s.id === advanceModal.staffId
          ? {
              ...s,
              advances: [
                ...s.advances,
                {
                  id: Date.now(),
                  amount: amt,
                  date: advanceModal.date || todayStr(),
                  note: advanceModal.note.trim(),
                },
              ],
            }
          : s
      )
    );
    setAdvanceModal(null);
    onNotify(t('Advance saved successfully'));
  };

  const handleSaveSalary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!salaryModal) return;
    const cash = Number(salaryModal.cashAmount || 0);
    const ded = Number(salaryModal.deduction || 0);
    const due = salaryModal.due;
    const out = salaryModal.advanceRemaining;

    if (!Number.isFinite(cash) || cash < 0 || cash > due) {
      setSalaryModal({
        ...salaryModal,
        error: t('Cash payment must be within salary balance'),
      });
      return;
    }
    if (!Number.isFinite(ded) || ded < 0 || ded > out || cash + ded > due) {
      setSalaryModal({
        ...salaryModal,
        error: t('Check salary and advance deduction amounts'),
      });
      return;
    }
    if (cash === 0 && ded === 0) {
      setSalaryModal({
        ...salaryModal,
        error: t('Enter a payment or deduction amount'),
      });
      return;
    }

    const payDate = salaryModal.date || todayStr();
    onUpdateStaff(
      normalized.map((s) =>
        s.id === salaryModal.staffId
          ? {
              ...s,
              salaryPayments: [
                ...s.salaryPayments,
                {
                  id: Date.now(),
                  cashAmount: cash,
                  advanceDeduction: ded,
                  month: monthKey(new Date(`${payDate}T12:00:00`)),
                  date: payDate,
                  note: '',
                },
              ],
            }
          : s
      )
    );
    setSalaryModal(null);
    onNotify(t('Salary payment saved'));
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-[#dce5d7] rounded-2xl p-4">
          <div className="text-2xl font-extrabold text-[#1a241c] tabular-nums">
            {normalized.length}
          </div>
          <div className="text-xs text-[#5d6b5f] mt-1">{t('Total Staff')}</div>
        </div>
        <div className="bg-white border border-[#dce5d7] rounded-2xl p-4">
          <div className="text-2xl font-extrabold text-[#075b2b] tabular-nums">
            {money(totalAdv)}
          </div>
          <div className="text-xs text-[#5d6b5f] mt-1">
            {t('Total Advance Given')}
          </div>
        </div>
        <div className="bg-white border border-[#dce5d7] rounded-2xl p-4">
          <div className="text-2xl font-extrabold text-[#d97706] tabular-nums">
            {money(totalBalance)}
          </div>
          <div className="text-xs text-[#5d6b5f] mt-1">
            {t('Advance Outstanding')}
          </div>
        </div>
        <div className="bg-white border border-[#dce5d7] rounded-2xl p-4">
          <div className="text-2xl font-extrabold text-[#075b2b] tabular-nums">
            {money(totalDue)}
          </div>
          <div className="text-xs text-[#5d6b5f] mt-1">
            {t('This Month Salary Due')}
          </div>
        </div>
      </div>

      <div className="bg-white border border-[#dce5d7] rounded-2xl p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-bold text-[#1a241c]">
            {t('Staff Management')}
          </h2>
          <button
            type="button"
            onClick={() =>
              setStaffModal({
                mode: 'add',
                name: '',
                role: 'Staff',
                phone: '',
                salary: '0',
              })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] rounded-xl bg-[#f5c51b] hover:bg-[#e5b611] text-[#19321f] font-bold text-sm whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t('Add Staff')}</span>
          </button>
        </div>

        {normalized.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#5d6b5f] border border-dashed border-[#dce5d7] rounded-xl">
            {t('No staff added')}
          </div>
        ) : (
          <div className="space-y-4">
            {normalized.map((s) => {
              const adv = staffAdvanceTotal(s);
              const rec = staffAdvanceRecovered(s);
              const out = staffAdvanceBalance(s);
              const settled = staffMonthSettled(s);
              const due = staffSalaryDue(s);

              return (
                <div
                  key={s.id}
                  className="border border-[#dce5d7] rounded-2xl p-4 bg-[#fafbf9] space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-[#1a241c]">{s.name}</h3>
                      <p className="text-xs text-[#5d6b5f]">
                        {s.role || t('Staff')}
                        {s.phone ? ` · ${s.phone}` : ''} · {t('Monthly Salary')}{' '}
                        <span className="font-semibold text-[#1a241c] tabular-nums">
                          {money(s.salary)}
                        </span>
                      </p>
                    </div>

                    <div className="text-xs text-[#5d6b5f] tabular-nums">
                      {t('Advance recovered from salary')}: {money(rec)} ·{' '}
                      {t('Total records')}:{' '}
                      {s.advances.length + s.salaryPayments.length}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="bg-white border border-[#e4ece0] rounded-xl p-3">
                      <div className="text-base font-bold text-[#075b2b] tabular-nums">
                        {money(adv)}
                      </div>
                      <div className="text-[11px] text-[#5d6b5f]">
                        {t('Total Advance')}
                      </div>
                    </div>
                    <div className="bg-white border border-[#e4ece0] rounded-xl p-3">
                      <div className="text-base font-bold text-[#d97706] tabular-nums">
                        {money(out)}
                      </div>
                      <div className="text-[11px] text-[#5d6b5f]">
                        {t('Advance Remaining')}
                      </div>
                    </div>
                    <div className="bg-white border border-[#e4ece0] rounded-xl p-3">
                      <div className="text-base font-bold text-[#075b2b] tabular-nums">
                        {money(settled)}
                      </div>
                      <div className="text-[11px] text-[#5d6b5f]">
                        {t('Salary Settled This Month')}
                      </div>
                    </div>
                    <div className="bg-white border border-[#e4ece0] rounded-xl p-3">
                      <div className="text-base font-bold text-[#1a241c] tabular-nums">
                        {money(due)}
                      </div>
                      <div className="text-[11px] text-[#5d6b5f]">
                        {t('Salary Balance This Month')}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setAdvanceModal({
                          staffId: s.id,
                          staffName: s.name,
                          amount: '',
                          date: todayStr(),
                          note: '',
                          error: '',
                        })
                      }
                      className="px-3.5 py-2 min-h-[38px] rounded-xl bg-[#f5c51b] hover:bg-[#e5b611] text-[#19321f] text-xs font-bold whitespace-nowrap cursor-pointer"
                    >
                      ＋ {t('Add Advance')}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSalaryModal({
                          staffId: s.id,
                          staffName: s.name,
                          due,
                          advanceRemaining: out,
                          cashAmount: '0',
                          deduction: '0',
                          date: todayStr(),
                          error: '',
                        })
                      }
                      className="px-3.5 py-2 min-h-[38px] rounded-xl bg-[#075b2b] hover:bg-[#097036] text-white text-xs font-bold whitespace-nowrap cursor-pointer"
                    >
                      {t('Pay Salary')}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setStaffModal({
                          mode: 'edit',
                          id: s.id,
                          name: s.name,
                          role: s.role,
                          phone: s.phone,
                          salary: String(s.salary || 0),
                        })
                      }
                      className="px-3.5 py-2 min-h-[38px] rounded-xl bg-white border border-[#dce5d7] hover:bg-[#f3f6ee] text-[#075b2b] text-xs font-bold whitespace-nowrap cursor-pointer"
                    >
                      {t('Edit')}
                    </button>
                    {confirmDeleteId === s.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-3 py-2 min-h-[38px] rounded-xl bg-white border border-[#dce5d7] text-xs font-semibold"
                        >
                          {t('Cancel')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateStaff(normalized.filter((x) => x.id !== s.id));
                            setConfirmDeleteId(null);
                          }}
                          className="px-3 py-2 min-h-[38px] rounded-xl bg-[#b83232] text-white text-xs font-bold"
                        >
                          {t('Delete')}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(s.id)}
                        className="inline-flex items-center gap-1 px-3 py-2 min-h-[38px] rounded-xl bg-red-50 text-[#b83232] hover:bg-red-100 text-xs font-bold whitespace-nowrap cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{t('Delete')}</span>
                      </button>
                    )}
                  </div>

                  <details className="bg-white border border-[#e4ece0] rounded-xl px-3.5 py-2.5">
                    <summary className="text-xs font-bold text-[#1a241c] cursor-pointer flex items-center justify-between list-none">
                      <span>{t('Full Ledger / History')}</span>
                      <ChevronDown className="w-4 h-4 text-[#5d6b5f]" />
                    </summary>
                    <div className="mt-2.5 pt-2.5 border-t border-[#eef2eb] space-y-1.5 text-xs">
                      <div className="text-[#5d6b5f] tabular-nums mb-2">
                        {t('Advance given')}: {money(adv)} · {t('Recovered')}:{' '}
                        {money(rec)} · {t('Balance')}: {money(out)}
                      </div>
                      {s.advances
                        .slice()
                        .reverse()
                        .map((a) => (
                          <div
                            key={a.id}
                            className="flex justify-between gap-2 py-1.5 border-b border-[#f3f6ee] tabular-nums"
                          >
                            <span>
                              ＋ {t('Advance')} · {a.date}{' '}
                              {a.note ? `· ${a.note}` : ''}
                            </span>
                            <strong className="text-[#d97706]">{money(a.amount)}</strong>
                          </div>
                        ))}
                      {s.salaryPayments
                        .slice()
                        .reverse()
                        .map((p) => (
                          <div
                            key={p.id}
                            className="flex justify-between gap-2 py-1.5 border-b border-[#f3f6ee] tabular-nums"
                          >
                            <span>
                              − {t('Salary payment')} · {p.date} · {t('Cash')}:{' '}
                              {money(p.cashAmount)} · {t('Advance cut')}:{' '}
                              {money(p.advanceDeduction)}
                            </span>
                            <strong className="text-[#075b2b]">
                              {money(Number(p.cashAmount) + Number(p.advanceDeduction))}
                            </strong>
                          </div>
                        ))}
                      {s.advances.length === 0 && s.salaryPayments.length === 0 && (
                        <div className="text-[#5d6b5f] py-1">
                          {t('No salary payments yet')}
                        </div>
                      )}
                    </div>
                  </details>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Staff Modal */}
      {staffModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4"
          onClick={() => setStaffModal(null)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl border border-[#dce5d7] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#1a241c]">
                {staffModal.mode === 'add' ? t('Add Staff') : t('Edit Staff')}
              </h3>
              <button
                type="button"
                onClick={() => setStaffModal(null)}
                className="w-9 h-9 flex items-center justify-center rounded-lg text-[#5d6b5f]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveStaff} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#435246] mb-1">
                  {t('Staff Name')}
                </label>
                <input
                  type="text"
                  required
                  value={staffModal.name}
                  onChange={(e) =>
                    setStaffModal({ ...staffModal, name: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#435246] mb-1">
                    {t('Role')}
                  </label>
                  <input
                    type="text"
                    value={staffModal.role}
                    onChange={(e) =>
                      setStaffModal({ ...staffModal, role: e.target.value })
                    }
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#435246] mb-1">
                    {t('Phone (optional)')}
                  </label>
                  <input
                    type="tel"
                    value={staffModal.phone}
                    onChange={(e) =>
                      setStaffModal({ ...staffModal, phone: e.target.value })
                    }
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#435246] mb-1">
                  {t('Monthly Salary (₹)')}
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={staffModal.salary}
                  onChange={(e) =>
                    setStaffModal({ ...staffModal, salary: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm tabular-nums"
                />
              </div>
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setStaffModal(null)}
                  className="flex-1 min-h-[44px] rounded-xl border border-[#dce5d7] text-sm font-semibold"
                >
                  {t('Cancel')}
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[44px] rounded-xl bg-[#075b2b] text-white text-sm font-bold"
                >
                  {t('Save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Advance Modal */}
      {advanceModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4"
          onClick={() => setAdvanceModal(null)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl border border-[#dce5d7] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#1a241c]">
                {t('Add Advance')} · {advanceModal.staffName}
              </h3>
              <button
                type="button"
                onClick={() => setAdvanceModal(null)}
                className="w-9 h-9 flex items-center justify-center rounded-lg text-[#5d6b5f]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveAdvance} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#435246] mb-1">
                  {t('Advance Amount (₹)')}
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={advanceModal.amount}
                  onChange={(e) =>
                    setAdvanceModal({ ...advanceModal, amount: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#435246] mb-1">
                  {t('Date')}
                </label>
                <input
                  type="date"
                  required
                  value={advanceModal.date}
                  onChange={(e) =>
                    setAdvanceModal({ ...advanceModal, date: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#435246] mb-1">
                  {t('Note (optional)')}
                </label>
                <input
                  type="text"
                  value={advanceModal.note}
                  onChange={(e) =>
                    setAdvanceModal({ ...advanceModal, note: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm"
                />
              </div>
              {advanceModal.error && (
                <p className="text-xs font-semibold text-[#b83232] bg-red-50 border border-red-200 rounded-lg p-2.5">
                  {advanceModal.error}
                </p>
              )}
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setAdvanceModal(null)}
                  className="flex-1 min-h-[44px] rounded-xl border border-[#dce5d7] text-sm font-semibold"
                >
                  {t('Cancel')}
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[44px] rounded-xl bg-[#075b2b] text-white text-sm font-bold"
                >
                  {t('Save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pay Salary Modal */}
      {salaryModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4"
          onClick={() => setSalaryModal(null)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl border border-[#dce5d7] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-[#1a241c]">
                {t('Pay Salary')} · {salaryModal.staffName}
              </h3>
              <button
                type="button"
                onClick={() => setSalaryModal(null)}
                className="w-9 h-9 flex items-center justify-center rounded-lg text-[#5d6b5f]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 rounded-xl bg-[#f3f6ee] text-xs text-[#243227] space-y-1 mb-4 tabular-nums">
              <div>
                {t('Salary Balance This Month')}: <strong>{money(salaryModal.due)}</strong>
              </div>
              <div>
                {t('Advance Remaining')}: <strong>{money(salaryModal.advanceRemaining)}</strong>
              </div>
            </div>
            <form onSubmit={handleSaveSalary} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#435246] mb-1">
                  {t('Cash Amount Paid (₹)')}
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={salaryModal.cashAmount}
                  onChange={(e) =>
                    setSalaryModal({ ...salaryModal, cashAmount: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#435246] mb-1">
                  {t('Deduct from Advance (₹)')}
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={salaryModal.deduction}
                  onChange={(e) =>
                    setSalaryModal({ ...salaryModal, deduction: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#435246] mb-1">
                  {t('Date')}
                </label>
                <input
                  type="date"
                  required
                  value={salaryModal.date}
                  onChange={(e) =>
                    setSalaryModal({ ...salaryModal, date: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm"
                />
              </div>
              {salaryModal.error && (
                <p className="text-xs font-semibold text-[#b83232] bg-red-50 border border-red-200 rounded-lg p-2.5">
                  {salaryModal.error}
                </p>
              )}
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setSalaryModal(null)}
                  className="flex-1 min-h-[44px] rounded-xl border border-[#dce5d7] text-sm font-semibold"
                >
                  {t('Cancel')}
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[44px] rounded-xl bg-[#075b2b] text-white text-sm font-bold"
                >
                  {t('Save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
