import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { Expense, Language } from '../types';
import { money, timeStr, todayStr } from '../data/menuSeed';
import { translate } from '../i18n/translations';

interface ExpensesViewProps {
  expenses: Expense[];
  language: Language;
  onAddExpense: (expense: Expense) => void;
  onDeleteExpense: (id: number) => void;
}

export const ExpensesView: React.FC<ExpensesViewProps> = ({
  expenses,
  language,
  onAddExpense,
  onDeleteExpense,
}) => {
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('General');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(todayStr());
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const t = (k: string) => translate(language, k);

  const todayTotal = expenses
    .filter((e) => e.date === todayStr())
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const sorted = [...expenses].sort((a, b) => b.id - a.id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!title.trim() || !Number.isFinite(num) || num <= 0) return;
    onAddExpense({
      id: Date.now(),
      title: title.trim(),
      amount: num,
      category: category || 'General',
      note: note.trim(),
      date: date || todayStr(),
      time: timeStr(),
    });
    setTitle('');
    setAmount('');
    setCategory('General');
    setNote('');
    setDate(todayStr());
    setShowAdd(false);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white border border-[#dce5d7] rounded-2xl p-4">
          <div className="text-2xl font-extrabold text-[#075b2b] tabular-nums">
            {money(todayTotal)}
          </div>
          <div className="text-xs text-[#5d6b5f] mt-1">{t('Today’s Expenses')}</div>
        </div>
        <div className="bg-white border border-[#dce5d7] rounded-2xl p-4">
          <div className="text-2xl font-extrabold text-[#1a241c] tabular-nums">
            {expenses.length}
          </div>
          <div className="text-xs text-[#5d6b5f] mt-1">{t('Total Records')}</div>
        </div>
      </div>

      <div className="bg-white border border-[#dce5d7] rounded-2xl p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-bold text-[#1a241c]">
            {t('Expense Tracking')}
          </h2>
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] rounded-xl bg-[#f5c51b] hover:bg-[#e5b611] text-[#19321f] font-bold text-sm whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t('Add Expense')}</span>
          </button>
        </div>

        {sorted.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#5d6b5f] border border-dashed border-[#dce5d7] rounded-xl">
            {t('No expenses recorded')}
          </div>
        ) : (
          <div className="divide-y divide-[#eef2eb]">
            {sorted.map((exp) => (
              <div
                key={exp.id}
                className="py-3.5 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#1a241c]">
                    {exp.title}
                  </div>
                  <div className="text-xs text-[#5d6b5f] tabular-nums">
                    {exp.date} · {t(exp.category || 'General')}
                    {exp.note ? ` · ${exp.note}` : ''}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm font-bold text-[#1a241c] tabular-nums">
                    {money(exp.amount)}
                  </span>
                  {confirmDeleteId === exp.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1.5 rounded-lg border border-[#dce5d7] text-xs font-semibold"
                      >
                        {t('Cancel')}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteExpense(exp.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-[#b83232] text-white text-xs font-bold"
                      >
                        {t('Delete')}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(exp.id)}
                      aria-label={t('Delete')}
                      className="w-9 h-9 flex items-center justify-center rounded-lg text-[#b83232] hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showAdd && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4"
          onClick={() => setShowAdd(false)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl border border-[#dce5d7] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#1a241c]">{t('Add Expense')}</h3>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="w-9 h-9 flex items-center justify-center rounded-lg text-[#5d6b5f] hover:bg-[#f3f6ee]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#435246] mb-1">
                  {t('Expense Title')}
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t('e.g. Vegetables, Gas, Rent')}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#435246] mb-1">
                    {t('Amount (₹)')}
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#435246] mb-1">
                    {t('Category')}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm bg-white"
                  >
                    <option value="General">{t('General')}</option>
                    <option value="Food">{t('Food')}</option>
                    <option value="Utilities">{t('Utilities')}</option>
                    <option value="Rent">{t('Rent')}</option>
                    <option value="Other">{t('Other')}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#435246] mb-1">
                    {t('Date')}
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#435246] mb-1">
                    {t('Note (optional)')}
                  </label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm"
                  />
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="flex-1 min-h-[44px] rounded-xl border border-[#dce5d7] text-sm font-semibold text-[#435246]"
                >
                  {t('Cancel')}
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[44px] rounded-xl bg-[#075b2b] hover:bg-[#097036] text-white text-sm font-bold"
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
