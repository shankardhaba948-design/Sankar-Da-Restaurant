import React, { useMemo, useState } from 'react';
import { Minus, Plus, Search, Trash2, X } from 'lucide-react';
import { DiscountType, Language, MenuItem, Order, PaymentMethod } from '../types';
import {
  discountAmount,
  grandTotal,
  money,
  subtotal,
  taxAmount,
  timeStr,
} from '../data/menuSeed';
import { translate } from '../i18n/translations';

interface TableOrderModalProps {
  tableNumber: number;
  order: Order;
  menu: MenuItem[];
  language: Language;
  onUpdateOrder: (updated: Order) => void;
  onSettleOrder: (tableNumber: number) => void;
  onClearTable: (tableNumber: number) => void;
  onClose: () => void;
}

export const TableOrderModal: React.FC<TableOrderModalProps> = ({
  tableNumber,
  order,
  menu,
  language,
  onUpdateOrder,
  onSettleOrder,
  onClearTable,
  onClose,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [mobilePane, setMobilePane] = useState<'menu' | 'bill'>('menu');
  const [portionModalItem, setPortionModalItem] = useState<MenuItem | null>(null);
  const [mrpModalItem, setMrpModalItem] = useState<MenuItem | null>(null);
  const [mrpPrice, setMrpPrice] = useState('');
  const [confirmAction, setConfirmAction] = useState<'settlePending' | 'clearTable' | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const t = (k: string) => translate(language, k);

  const categories = useMemo(() => {
    const set = new Set(menu.map((m) => m.cat));
    return ['ALL', ...Array.from(set)];
  }, [menu]);

  const groupedMenu = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = menu.filter((m) => {
      const matchesCategory = selectedCategory === 'ALL' || m.cat === selectedCategory;
      const matchesSearch =
        !q || m.name.toLowerCase().includes(q) || m.cat.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });

    const groups: Record<string, MenuItem[]> = {};
    filtered.forEach((m) => {
      if (!groups[m.cat]) groups[m.cat] = [];
      groups[m.cat].push(m);
    });
    return groups;
  }, [menu, search, selectedCategory]);

  const addMenuItemToOrder = (
    item: MenuItem,
    size: '' | 'Half' | 'Full',
    unitPrice: number
  ) => {
    setErrorMsg('');
    const displayName = size ? `${item.name} (${size})` : item.name;
    const existingIdx = order.items.findIndex(
      (x) => x.menuId === item.id && x.size === size && x.price === unitPrice
    );
    const nextItems = [...order.items];
    if (existingIdx >= 0) {
      nextItems[existingIdx] = {
        ...nextItems[existingIdx],
        qty: nextItems[existingIdx].qty + 1,
      };
    } else {
      nextItems.push({
        menuId: item.id,
        name: displayName,
        price: unitPrice,
        qty: 1,
        size,
        addedAt: timeStr(),
      });
    }
    onUpdateOrder({ ...order, items: nextItems });
  };

  const handleMenuTileClick = (item: MenuItem) => {
    if (item.full) {
      setPortionModalItem(item);
      return;
    }
    if (item.price === 0) {
      setMrpModalItem(item);
      setMrpPrice('');
      return;
    }
    addMenuItemToOrder(item, '', Number(item.price));
  };

  const changeQty = (index: number, delta: number) => {
    const nextItems = [...order.items];
    const nextQty = nextItems[index].qty + delta;
    if (nextQty <= 0) {
      nextItems.splice(index, 1);
    } else {
      nextItems[index] = { ...nextItems[index], qty: nextQty };
    }
    onUpdateOrder({ ...order, items: nextItems });
  };

  const removeLine = (index: number) => {
    const nextItems = order.items.filter((_, idx) => idx !== index);
    onUpdateOrder({ ...order, items: nextItems });
  };

  const updateAdjustment = (
    discountType: DiscountType,
    discountValueRaw: number,
    gstRateRaw: number
  ) => {
    let discountValue = Math.max(0, Number.isFinite(discountValueRaw) ? discountValueRaw : 0);
    if (discountType === 'percent') {
      discountValue = Math.min(100, discountValue);
    }
    const gstRate = Math.min(100, Math.max(0, Number.isFinite(gstRateRaw) ? gstRateRaw : 0));
    onUpdateOrder({
      ...order,
      discountType,
      discountValue,
      gstRate,
    });
  };

  const handleSettleClick = () => {
    if (order.items.length === 0) {
      setErrorMsg(t('Add items before saving bill'));
      return;
    }
    if (!order.payment) {
      setConfirmAction('settlePending');
      return;
    }
    onSettleOrder(tableNumber);
  };

  const handleClearClick = () => {
    if (order.items.length === 0) {
      onClearTable(tableNumber);
      return;
    }
    setConfirmAction('clearTable');
  };

  const totalCount = order.items.reduce((acc, x) => acc + x.qty, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end lg:items-center justify-center bg-black/55 p-0 lg:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl bg-white rounded-t-2xl lg:rounded-2xl border border-[#dce5d7] shadow-2xl flex flex-col max-h-[94vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#dce5d7] bg-[#fafbf9] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <h2 className="text-lg font-bold text-[#1a241c] truncate">
              {t('Table')} {tableNumber} · {t('Order / Billing')}
            </h2>
            <span className="text-xs text-[#5d6b5f] tabular-nums whitespace-nowrap">
              {t('Bill')} #{order.id} · {totalCount} {t('items')}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('Close')}
            className="w-10 h-10 flex items-center justify-center rounded-xl text-[#435246] hover:bg-[#edf5eb] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mobile Switcher between Menu & Bill */}
        <div className="lg:hidden grid grid-cols-2 gap-2 px-4 py-2.5 bg-[#f6f7f4] border-b border-[#dce5d7] shrink-0">
          <button
            type="button"
            onClick={() => setMobilePane('menu')}
            className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors ${
              mobilePane === 'menu'
                ? 'bg-[#075b2b] text-white'
                : 'bg-white text-[#435246] border border-[#dce5d7]'
            }`}
          >
            {t('Menu')}
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('bill')}
            className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors tabular-nums ${
              mobilePane === 'bill'
                ? 'bg-[#075b2b] text-white'
                : 'bg-white text-[#435246] border border-[#dce5d7]'
            }`}
          >
            {t('Order Items')} ({totalCount}) · {money(grandTotal(order))}
          </button>
        </div>

        {/* Body Two-Column Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 min-h-0 overflow-hidden">
          {/* Left Menu Pane */}
          <div
            className={`lg:col-span-7 flex flex-col min-h-0 border-b lg:border-b-0 lg:border-r border-[#dce5d7] ${
              mobilePane === 'menu' ? 'flex' : 'hidden lg:flex'
            }`}
          >
            <div className="p-4 border-b border-[#eef2eb] space-y-2.5 shrink-0">
              <div className="relative">
                <Search className="w-4 h-4 text-[#5d6b5f] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t('Search menu items...')}
                  className="w-full min-h-[42px] pl-10 pr-3.5 py-2 rounded-xl border border-[#dce5d7] bg-[#fafbf9] text-sm focus:bg-white focus:border-[#075b2b] focus:outline-none"
                />
              </div>

              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-[#075b2b] text-white'
                        : 'bg-[#f3f6ee] text-[#435246] hover:bg-[#e5eee2]'
                    }`}
                  >
                    {cat === 'ALL' ? t('All Categories') : cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {Object.keys(groupedMenu).length === 0 ? (
                <div className="py-12 text-center text-sm text-[#5d6b5f]">
                  {t('No items found')}
                </div>
              ) : (
                Object.entries(groupedMenu).map(([cat, items]) => (
                  <div key={cat}>
                    <h3 className="text-xs font-bold text-[#075b2b] tracking-wide mb-2 px-1">
                      {cat}
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {items.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleMenuTileClick(item)}
                          className="text-left p-3 rounded-xl border border-[#dce5d7] bg-white hover:border-[#075b2b] hover:bg-[#f8fbf7] transition-colors cursor-pointer flex flex-col justify-between min-h-[78px]"
                        >
                          <span className="text-sm font-semibold text-[#1a241c] leading-snug line-clamp-2">
                            {item.name}
                          </span>
                          <span className="text-xs font-bold text-[#075b2b] mt-1.5 tabular-nums">
                            {item.full
                              ? `H ${money(item.price)} / F ${money(item.full)}`
                              : item.price > 0
                              ? money(item.price)
                              : 'MRP'}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right Order Summary Pane */}
          <div
            className={`lg:col-span-5 flex flex-col min-h-0 bg-[#fafbf9] ${
              mobilePane === 'bill' ? 'flex' : 'hidden lg:flex'
            }`}
          >
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-[#1a241c] mb-2">
                  {t('Order Items')}
                </h3>
                {order.items.length === 0 ? (
                  <div className="py-8 text-center text-sm text-[#5d6b5f] border border-dashed border-[#dce5d7] rounded-xl bg-white">
                    {t('No items added yet')}
                  </div>
                ) : (
                  <div className="bg-white border border-[#dce5d7] rounded-xl divide-y divide-[#eef2eb]">
                    {order.items.map((line, idx) => (
                      <div
                        key={`${line.menuId}-${line.size}-${idx}`}
                        className="flex items-center justify-between gap-2 p-3"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#1a241c] truncate">
                            {line.name}
                          </div>
                          <div className="text-xs text-[#5d6b5f] tabular-nums">
                            {money(line.price)} · {line.addedAt} ·{' '}
                            <strong className="text-[#1a241c]">
                              {money(line.price * line.qty)}
                            </strong>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => changeQty(idx, -1)}
                            aria-label="Decrease quantity"
                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#edf5eb] text-[#075b2b] hover:bg-[#dcebd9] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center text-sm font-bold tabular-nums">
                            {line.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => changeQty(idx, 1)}
                            aria-label="Increase quantity"
                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#edf5eb] text-[#075b2b] hover:bg-[#dcebd9] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeLine(idx)}
                            aria-label="Remove item"
                            className="w-8 h-8 flex items-center justify-center rounded-lg text-[#b83232] hover:bg-red-50 cursor-pointer ml-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Discount & GST Controls */}
              <div className="bg-white border border-[#dce5d7] rounded-xl p-3.5 space-y-3">
                <h4 className="text-xs font-bold text-[#435246]">{t('Discount & GST')}</h4>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-[#5d6b5f] mb-1">
                      {t('Discount Type')}
                    </label>
                    <select
                      value={order.discountType || 'amount'}
                      onChange={(e) =>
                        updateAdjustment(
                          e.target.value as DiscountType,
                          order.discountValue || 0,
                          order.gstRate || 0
                        )
                      }
                      className="w-full min-h-[38px] px-2.5 py-1.5 rounded-lg border border-[#dce5d7] text-xs bg-white"
                    >
                      <option value="amount">{t('₹ Amount')}</option>
                      <option value="percent">{t('Percent %')}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[#5d6b5f] mb-1">
                      {t('Discount Value')}
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={order.discountValue ?? 0}
                      onChange={(e) =>
                        updateAdjustment(
                          order.discountType || 'amount',
                          Number(e.target.value),
                          order.gstRate || 0
                        )
                      }
                      className="w-full min-h-[38px] px-2.5 py-1.5 rounded-lg border border-[#dce5d7] text-xs tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-medium text-[#5d6b5f]">
                      {t('GST Rate (%)')}
                    </label>
                    <div className="flex gap-1">
                      {[0, 5, 12, 18].map((rate) => (
                        <button
                          key={rate}
                          type="button"
                          onClick={() =>
                            updateAdjustment(
                              order.discountType || 'amount',
                              order.discountValue || 0,
                              rate
                            )
                          }
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold tabular-nums cursor-pointer ${
                            Number(order.gstRate || 0) === rate
                              ? 'bg-[#075b2b] text-white'
                              : 'bg-[#f3f6ee] text-[#435246]'
                          }`}
                        >
                          {rate}%
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={order.gstRate ?? 0}
                    onChange={(e) =>
                      updateAdjustment(
                        order.discountType || 'amount',
                        order.discountValue || 0,
                        Number(e.target.value)
                      )
                    }
                    className="w-full min-h-[38px] px-2.5 py-1.5 rounded-lg border border-[#dce5d7] text-xs tabular-nums"
                  />
                </div>
              </div>

              {/* Totals Breakdown */}
              <div className="bg-white border border-dashed border-[#b9cbb4] rounded-xl p-3.5 space-y-1.5 text-sm tabular-nums">
                <div className="flex justify-between text-[#435246]">
                  <span>{t('Subtotal')}</span>
                  <span className="font-semibold">{money(subtotal(order))}</span>
                </div>
                <div className="flex justify-between text-[#435246]">
                  <span>
                    {t('Discount')}
                    {order.discountType === 'percent' && order.discountValue
                      ? ` (${order.discountValue}%)`
                      : ''}
                  </span>
                  <span className="font-semibold">− {money(discountAmount(order))}</span>
                </div>
                <div className="flex justify-between text-[#435246]">
                  <span>
                    {t('GST')} ({Number(order.gstRate || 0)}%)
                  </span>
                  <span className="font-semibold">+ {money(taxAmount(order))}</span>
                </div>
                <div className="flex justify-between text-lg font-extrabold text-[#075b2b] border-t-2 border-[#075b2b] pt-2 mt-1">
                  <span>{t('Grand Total')}</span>
                  <span>{money(grandTotal(order))}</span>
                </div>
              </div>

              {/* Payment Status */}
              <div>
                <label className="block text-xs font-semibold text-[#435246] mb-1.5">
                  {t('Payment Status')}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['', 'Cash', 'UPI'] as const).map((method) => {
                    const active = (order.payment || '') === method;
                    return (
                      <button
                        key={method || 'pending'}
                        type="button"
                        onClick={() =>
                          onUpdateOrder({
                            ...order,
                            payment: (method || null) as PaymentMethod,
                          })
                        }
                        className={`min-h-[40px] rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#075b2b] text-white border-[#075b2b]'
                            : 'bg-white text-[#435246] border-[#dce5d7] hover:bg-[#f3f6ee]'
                        }`}
                      >
                        {method === '' ? t('Pending') : t(method)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {errorMsg && (
                <p className="text-xs font-semibold text-[#b83232] bg-red-50 border border-red-200 rounded-xl p-2.5">
                  {errorMsg}
                </p>
              )}

              {confirmAction && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2.5">
                  <p className="text-xs font-medium text-amber-950">
                    {confirmAction === 'settlePending'
                      ? t('Payment is still Pending. Save bill anyway?')
                      : t('Clearing this table will save the current order to bill history. Continue?')}
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmAction(null)}
                      className="flex-1 min-h-[36px] rounded-lg bg-white border border-amber-300 text-xs font-semibold text-amber-900"
                    >
                      {t('Cancel')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const action = confirmAction;
                        setConfirmAction(null);
                        if (action === 'settlePending') onSettleOrder(tableNumber);
                        else onClearTable(tableNumber);
                      }}
                      className="flex-1 min-h-[36px] rounded-lg bg-[#075b2b] text-white text-xs font-bold"
                    >
                      {t('Confirm Save')}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Action Bar */}
            <div className="p-4 border-t border-[#dce5d7] bg-white space-y-2 shrink-0">
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={handleSettleClick}
                  className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-[#f5c51b] hover:bg-[#e5b611] text-[#19321f] font-bold text-sm transition-colors whitespace-nowrap cursor-pointer"
                >
                  {t('Settle / Save Bill')}
                </button>
                <button
                  type="button"
                  onClick={handleClearClick}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#edf5eb] hover:bg-[#dcebd9] text-[#075b2b] font-bold text-sm transition-colors whitespace-nowrap cursor-pointer"
                >
                  {t('Clear Table')}
                </button>
              </div>
              <p className="text-[11px] text-[#5d6b5f] text-center">
                {t('You can edit items and quantities in the bill anytime.')}
              </p>
            </div>
          </div>
        </div>

        {/* Portion Picker Sub-Modal */}
        {portionModalItem && (
          <div
            className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setPortionModalItem(null)}
          >
            <div
              className="w-full max-w-xs bg-white rounded-2xl border border-[#dce5d7] p-5 shadow-xl space-y-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-[#1a241c]">{portionModalItem.name}</h4>
                <button
                  type="button"
                  onClick={() => setPortionModalItem(null)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-[#5d6b5f] hover:bg-[#f3f6ee]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-[#5d6b5f]">{t('Select Portion')}</p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    addMenuItemToOrder(portionModalItem, 'Half', portionModalItem.price);
                    setPortionModalItem(null);
                  }}
                  className="p-3 rounded-xl border border-[#dce5d7] hover:border-[#075b2b] hover:bg-[#f3f6ee] text-center cursor-pointer"
                >
                  <div className="text-xs font-semibold text-[#5d6b5f]">{t('Half')}</div>
                  <div className="text-base font-bold text-[#075b2b] tabular-nums mt-0.5">
                    {money(portionModalItem.price)}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    addMenuItemToOrder(
                      portionModalItem,
                      'Full',
                      portionModalItem.full || portionModalItem.price
                    );
                    setPortionModalItem(null);
                  }}
                  className="p-3 rounded-xl border border-[#dce5d7] hover:border-[#075b2b] hover:bg-[#f3f6ee] text-center cursor-pointer"
                >
                  <div className="text-xs font-semibold text-[#5d6b5f]">{t('Full')}</div>
                  <div className="text-base font-bold text-[#075b2b] tabular-nums mt-0.5">
                    {money(portionModalItem.full || portionModalItem.price)}
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MRP Price Sub-Modal */}
        {mrpModalItem && (
          <div
            className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setMrpModalItem(null)}
          >
            <form
              className="w-full max-w-xs bg-white rounded-2xl border border-[#dce5d7] p-5 shadow-xl space-y-3"
              onClick={(e) => e.stopPropagation()}
              onSubmit={(e) => {
                e.preventDefault();
                const val = Number(mrpPrice);
                if (!Number.isFinite(val) || val <= 0) return;
                addMenuItemToOrder(mrpModalItem, '', val);
                setMrpModalItem(null);
              }}
            >
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-[#1a241c]">{mrpModalItem.name} (MRP)</h4>
                <button
                  type="button"
                  onClick={() => setMrpModalItem(null)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-[#5d6b5f] hover:bg-[#f3f6ee]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#435246] mb-1">
                  {t('Enter Price (₹)')}
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  autoFocus
                  value={mrpPrice}
                  onChange={(e) => setMrpPrice(e.target.value)}
                  placeholder="e.g. 20, 40, 95"
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm tabular-nums"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-[42px] rounded-xl bg-[#075b2b] text-white text-sm font-bold hover:bg-[#097036]"
              >
                {t('Add to Order')}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
