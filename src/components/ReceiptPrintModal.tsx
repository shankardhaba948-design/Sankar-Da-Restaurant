import React from 'react';
import { Printer, X } from 'lucide-react';
import { Language, Order } from '../types';
import { discountAmount, grandTotal, money, subtotal, taxAmount } from '../data/menuSeed';
import { translate } from '../i18n/translations';

interface ReceiptPrintModalProps {
  order: Order;
  language: Language;
  onClose: () => void;
}

export const ReceiptPrintModal: React.FC<ReceiptPrintModalProps> = ({
  order,
  language,
  onClose,
}) => {
  const t = (k: string) => translate(language, k);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-2xl border border-[#dce5d7] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="no-print flex items-center justify-between px-5 py-3.5 border-b border-[#dce5d7] bg-[#fafbf9]">
          <span className="text-sm font-bold text-[#1a241c]">
            {t('Bill')} #{order.id} · {t('Table')} {order.table}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg bg-[#075b2b] text-white text-xs font-bold hover:bg-[#097036] cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{t('Print Bill')}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center rounded-lg text-[#5d6b5f] hover:bg-[#edf5eb]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div id="printable-receipt" className="p-6 overflow-y-auto text-[#1a241c]">
          <div className="text-center border-b border-dashed border-[#c7d4c1] pb-4 mb-4">
            <h2 className="text-xl font-bold text-[#075b2b]">Sankar Da Restaurant</h2>
            <p className="text-xs text-[#5d6b5f] mt-0.5">
              {t('Pure Veg')} · {t('Customer Bill')}
            </p>
          </div>

          <div className="flex justify-between text-xs text-[#435246] mb-4 tabular-nums">
            <div>
              <div>
                <strong>{t('Bill')} #{order.id}</strong> · {t('Table')} {order.table}
              </div>
              <div>
                {order.date} {order.time}
              </div>
            </div>
            <div className="text-right">
              <div>
                {t('Payment Status')}: <strong>{order.payment ? t(order.payment) : t('Pending')}</strong>
              </div>
              <div className="capitalize">{order.status}</div>
            </div>
          </div>

          <table className="w-full text-sm border-collapse mb-4">
            <thead>
              <tr className="border-y border-[#dce5d7] text-xs text-[#5d6b5f]">
                <th className="py-2 text-left font-semibold">{t('Item Name')}</th>
                <th className="py-2 text-right font-semibold">{t('Qty')}</th>
                <th className="py-2 text-right font-semibold">{t('Rate')}</th>
                <th className="py-2 text-right font-semibold">{t('Amount')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2eb] tabular-nums">
              {order.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-2 pr-2 font-medium">{item.name}</td>
                  <td className="py-2 text-right">{item.qty}</td>
                  <td className="py-2 text-right">{money(item.price)}</td>
                  <td className="py-2 text-right font-semibold">
                    {money(item.qty * item.price)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="ml-auto w-full max-w-[260px] space-y-1.5 text-sm border-t border-dashed border-[#c7d4c1] pt-3 tabular-nums">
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
            <div className="flex justify-between text-lg font-extrabold text-[#075b2b] border-t-2 border-[#075b2b] pt-2 mt-2">
              <span>{t('Grand Total')}</span>
              <span>{money(grandTotal(order))}</span>
            </div>
          </div>

          <p className="text-center text-xs text-[#5d6b5f] mt-8 pt-4 border-t border-[#eef2eb]">
            {t('Thank you! Visit again.')}
          </p>
        </div>
      </div>
    </div>
  );
};
