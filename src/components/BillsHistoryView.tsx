import React, { useMemo, useState } from 'react';
import { ChevronDown, Minus, Plus, Printer, Search, Trash2, X } from 'lucide-react';
import { DiscountType, Language, Order, PaymentMethod } from '../types';
import { grandTotal, money, timeStr, todayStr } from '../data/menuSeed';
import { translate } from '../i18n/translations';
import { ReceiptPrintModal } from './ReceiptPrintModal';

interface BillsHistoryViewProps {
  orders: Order[];
  activeTables: Record<number, Order>;
  language: Language;
  onUpdateOrder: (updated: Order) => void;
  onDeleteOrder: (orderId: number) => void;
  onNotify: (msg: string) => void;
}

export const BillsHistoryView: React.FC<BillsHistoryViewProps> = ({
  orders,
  activeTables,
  language,
  onUpdateOrder,
  onDeleteOrder,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [printingOrder, setPrintingOrder] = useState<Order | null>(null);
  const [editingAdjustOrder, setEditingAdjustOrder] = useState<Order | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const t = (k: string) => translate(language, k);

  const combined = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...orders, ...Object.values(activeTables)]
      .sort((a, b) => b.id - a.id)
      .filter((o) => {
        if (!q) return true;
        return (
          String(o.id).includes(q) ||
          String(o.table).includes(q) ||
          (o.payment || 'pending').toLowerCase().includes(q) ||
          o.status.toLowerCase().includes(q)
        );
      });
  }, [orders, activeTables, search]);

  const changeQty = (order: Order, idx: number, delta: number) => {
    const nextItems = [...order.items];
    const nextQty = nextItems[idx].qty + delta;
    if (nextQty <= 0) nextItems.splice(idx, 1);
    else nextItems[idx] = { ...nextItems[idx], qty: nextQty };
    onUpdateOrder({ ...order, items: nextItems });
  };

  const changePayment = (order: Order, payment: PaymentMethod) => {
    onUpdateOrder({
      ...order,
      payment,
      status: payment ? 'settled' : 'open',
    });
  };

  const saveBillTimestamp = (order: Order) => {
    onUpdateOrder({
      ...order,
      date: todayStr(),
      time: timeStr(),
      status: order.payment ? 'settled' : 'open',
    });
    onNotify(t('Save Bill'));
  };

  return (
    <div className="bg-white border border-[#dce5d7] rounded-2xl p-5">
      <h2 className="text-lg font-bold text-[#1a241c] mb-3">
        {t('Bill / Order History')}
      </h2>

      <div className="relative mb-4">
        <Search className="w-4 h-4 text-[#5d6b5f] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('Search table, bill #, or payment...')}
          className="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-xl border border-[#dce5d7] bg-[#fafbf9] text-sm focus:bg-white focus:border-[#075b2b] focus:outline-none"
        />
      </div>

      {combined.length === 0 ? (
        <div className="py-12 text-center text-sm text-[#5d6b5f] border border-dashed border-[#dce5d7] rounded-xl">
          {t('No bill history found')}
        </div>
      ) : (
        <div className="divide-y divide-[#eef2eb]">
          {combined.map((o) => (
            <div key={`${o.id}-${o.table}-${o.status}`} className="py-3.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-[#1a241c] tabular-nums">
                    {t('Bill')} #{o.id} · {t('Table')} {o.table}
                  </div>
                  <div className="text-xs text-[#5d6b5f] tabular-nums mt-0.5">
                    {o.date} {o.time} · {o.payment ? t(o.payment) : t('Pending')} ·{' '}
                    <span className="capitalize">{o.status}</span>
                  </div>
                </div>
                <div className="text-base font-extrabold text-[#075b2b] tabular-nums shrink-0">
                  {money(grandTotal(o))}
                </div>
              </div>

              <details className="mt-2.5 bg-[#fafbf9] border border-[#e4ece0] rounded-xl px-3.5 py-2.5">
                <summary className="text-xs font-bold text-[#075b2b] cursor-pointer flex items-center justify-between list-none">
                  <span>{t('Bill Details / Edit')}</span>
                  <ChevronDown className="w-4 h-4" />
                </summary>

                <div className="mt-3 pt-2.5 border-t border-[#e4ece0] space-y-2">
                  {o.items.map((item, idx) => (
                    <div
                      key={`${item.menuId}-${idx}`}
                      className="flex items-center justify-between gap-2 text-sm py-1"
                    >
                      <span className="text-[#1a241c] tabular-nums">
                        {item.name} × <strong>{item.qty}</strong>{' '}
                        <span className="text-xs text-[#5d6b5f]">
                          ({money(item.price)})
                        </span>
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => changeQty(o, idx, -1)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#edf5eb] text-[#075b2b] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => changeQty(o, idx, 1)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#edf5eb] text-[#075b2b] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    <select
                      value={o.payment || ''}
                      onChange={(e) =>
                        changePayment(o, (e.target.value || null) as PaymentMethod)
                      }
                      className="min-h-[38px] px-2.5 py-1.5 rounded-lg border border-[#dce5d7] bg-white text-xs font-semibold"
                    >
                      <option value="">{t('Pending')}</option>
                      <option value="Cash">{t('Cash')}</option>
                      <option value="UPI">{t('UPI')}</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => saveBillTimestamp(o)}
                      className="px-3 py-1.5 min-h-[38px] rounded-lg bg-[#075b2b] text-white text-xs font-bold cursor-pointer"
                    >
                      {t('Save Bill')}
                    </button>

                    <button
                      type="button"
                      onClick={() => setEditingAdjustOrder({ ...o })}
                      className="px-3 py-1.5 min-h-[38px] rounded-lg bg-white border border-[#dce5d7] text-[#075b2b] text-xs font-bold cursor-pointer"
                    >
                      {t('Discount / GST')}
                    </button>

                    <button
                      type="button"
                      onClick={() => setPrintingOrder(o)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[38px] rounded-lg bg-white border border-[#dce5d7] text-[#1a241c] text-xs font-bold cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>{t('Print')}</span>
                    </button>

                    {confirmDeleteId === o.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 min-h-[38px] rounded-lg bg-white border border-[#dce5d7] text-xs font-semibold"
                        >
                          {t('Cancel')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteOrder(o.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2.5 py-1.5 min-h-[38px] rounded-lg bg-[#b83232] text-white text-xs font-bold"
                        >
                          {t('Delete')}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(o.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[38px] rounded-lg bg-red-50 text-[#b83232] text-xs font-bold cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{t('Delete Bill')}</span>
                      </button>
                    )}
                  </div>
                </div>
              </details>
            </div>
          ))}
        </div>
      )}

      {printingOrder && (
        <ReceiptPrintModal
          order={printingOrder}
          language={language}
          onClose={() => setPrintingOrder(null)}
        />
      )}

      {editingAdjustOrder && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4"
          onClick={() => setEditingAdjustOrder(null)}
        >
          <div
            className="w-full sm:max-w-sm bg-white rounded-t-2xl sm:rounded-2xl border border-[#dce5d7] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[#1a241c]">
                {t('Bill')} #{editingAdjustOrder.id} · {t('Discount / GST')}
              </h3>
              <button
                type="button"
                onClick={() => setEditingAdjustOrder(null)}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-[#5d6b5f]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              className="space-y-3.5"
              onSubmit={(e) => {
                e.preventDefault();
                onUpdateOrder(editingAdjustOrder);
                setEditingAdjustOrder(null);
              }}
            >
              <div>
                <label className="block text-xs font-semibold text-[#435246] mb-1">
                  {t('Discount Type')}
                </label>
                <select
                  value={editingAdjustOrder.discountType || 'amount'}
                  onChange={(e) =>
                    setEditingAdjustOrder({
                      ...editingAdjustOrder,
                      discountType: e.target.value as DiscountType,
                    })
                  }
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm bg-white"
                >
                  <option value="amount">{t('₹ Amount')}</option>
                  <option value="percent">{t('Percent %')}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#435246] mb-1">
                  {t('Discount Value')}
                </label>
                <input
                  type="number"
                  min="0"
                  max={editingAdjustOrder.discountType === 'percent' ? 100 : undefined}
                  step="0.01"
                  value={editingAdjustOrder.discountValue ?? 0}
                  onChange={(e) =>
                    setEditingAdjustOrder({
                      ...editingAdjustOrder,
                      discountValue: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#435246] mb-1">
                  {t('GST Rate (%)')}
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={editingAdjustOrder.gstRate ?? 0}
                  onChange={(e) =>
                    setEditingAdjustOrder({
                      ...editingAdjustOrder,
                      gstRate: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                    })
                  }
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm tabular-nums"
                />
              </div>
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingAdjustOrder(null)}
                  className="flex-1 min-h-[42px] rounded-xl border border-[#dce5d7] text-sm font-semibold"
                >
                  {t('Cancel')}
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[42px] rounded-xl bg-[#075b2b] text-white text-sm font-bold"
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
