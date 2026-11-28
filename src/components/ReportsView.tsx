import React, { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Expense, Language, Order } from '../types';
import {
  discountAmount,
  grandTotal,
  money,
  subtotal,
  taxAmount,
  todayStr,
} from '../data/menuSeed';
import { translate } from '../i18n/translations';

interface ReportsViewProps {
  orders: Order[];
  expenses: Expense[];
  language: Language;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  orders,
  expenses,
  language,
}) => {
  const [fromDate, setFromDate] = useState(todayStr());
  const [toDate, setToDate] = useState(todayStr());

  const t = (k: string) => translate(language, k);

  const report = useMemo(() => {
    const from = fromDate || todayStr();
    const to = toDate || todayStr();

    const paid = orders.filter(
      (o) => o.date >= from && o.date <= to && o.status === 'settled'
    );

    const grossSales = paid.reduce((s, o) => s + subtotal(o), 0);
    const discounts = paid.reduce((s, o) => s + discountAmount(o), 0);
    const gst = paid.reduce((s, o) => s + taxAmount(o), 0);
    const netSales = paid.reduce((s, o) => s + grandTotal(o), 0);
    const cash = paid
      .filter((o) => o.payment === 'Cash')
      .reduce((s, o) => s + grandTotal(o), 0);
    const upi = paid
      .filter((o) => o.payment === 'UPI')
      .reduce((s, o) => s + grandTotal(o), 0);

    const periodExpenses = expenses
      .filter((e) => e.date >= from && e.date <= to)
      .reduce((s, e) => s + Number(e.amount || 0), 0);

    const netProfit = netSales - periodExpenses;

    const itemMap: Record<
      string,
      { qty: number; amount: number; events: string[] }
    > = {};

    paid.forEach((o) => {
      o.items.forEach((item) => {
        if (!itemMap[item.name]) {
          itemMap[item.name] = { qty: 0, amount: 0, events: [] };
        }
        itemMap[item.name].qty += item.qty;
        itemMap[item.name].amount += item.price * item.qty;
        itemMap[item.name].events.push(
          `${o.date} ${item.addedAt || o.time} · ${t('Table')} ${o.table} · ${
            item.qty
          } pcs · ${money(item.price * item.qty)}`
        );
      });
    });

    const itemBreakdown = Object.entries(itemMap).sort(
      (a, b) => b[1].qty - a[1].qty
    );

    return {
      paidCount: paid.length,
      grossSales,
      discounts,
      gst,
      netSales,
      cash,
      upi,
      periodExpenses,
      netProfit,
      itemBreakdown,
    };
  }, [orders, expenses, fromDate, toDate, language]);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#dce5d7] rounded-2xl p-5">
        <h2 className="text-lg font-bold text-[#1a241c] mb-4">
          {t('Sales Report')}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
          <div>
            <label className="block text-xs font-semibold text-[#435246] mb-1">
              {t('Start Date')}
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#435246] mb-1">
              {t('End Date')}
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="border border-[#e4ece0] rounded-xl p-3.5 bg-[#fafbf9]">
            <div className="text-lg font-extrabold text-[#1a241c] tabular-nums">
              {money(report.grossSales)}
            </div>
            <div className="text-xs text-[#5d6b5f] mt-0.5">{t('Gross Sales')}</div>
          </div>
          <div className="border border-[#e4ece0] rounded-xl p-3.5 bg-[#fafbf9]">
            <div className="text-lg font-extrabold text-[#d97706] tabular-nums">
              {money(report.discounts)}
            </div>
            <div className="text-xs text-[#5d6b5f] mt-0.5">
              {t('Total Discounts')}
            </div>
          </div>
          <div className="border border-[#e4ece0] rounded-xl p-3.5 bg-[#fafbf9]">
            <div className="text-lg font-extrabold text-[#1a241c] tabular-nums">
              {money(report.gst)}
            </div>
            <div className="text-xs text-[#5d6b5f] mt-0.5">{t('GST Collected')}</div>
          </div>
          <div className="border border-[#e4ece0] rounded-xl p-3.5 bg-[#fafbf9]">
            <div className="text-lg font-extrabold text-[#075b2b] tabular-nums">
              {money(report.netSales)}
            </div>
            <div className="text-xs text-[#5d6b5f] mt-0.5">{t('Net Sales')}</div>
          </div>
          <div className="border border-[#e4ece0] rounded-xl p-3.5 bg-[#fafbf9]">
            <div className="text-lg font-extrabold text-[#1a241c] tabular-nums">
              {report.paidCount}
            </div>
            <div className="text-xs text-[#5d6b5f] mt-0.5">{t('Settled Bills')}</div>
          </div>
          <div className="border border-[#e4ece0] rounded-xl p-3.5 bg-[#fafbf9]">
            <div className="text-lg font-extrabold text-[#075b2b] tabular-nums">
              {money(report.cash)}
            </div>
            <div className="text-xs text-[#5d6b5f] mt-0.5">{t('Cash')}</div>
          </div>
          <div className="border border-[#e4ece0] rounded-xl p-3.5 bg-[#fafbf9]">
            <div className="text-lg font-extrabold text-[#075b2b] tabular-nums">
              {money(report.upi)}
            </div>
            <div className="text-xs text-[#5d6b5f] mt-0.5">{t('UPI')}</div>
          </div>
          <div className="border border-[#e4ece0] rounded-xl p-3.5 bg-[#fafbf9]">
            <div className="text-lg font-extrabold text-[#b83232] tabular-nums">
              {money(report.periodExpenses)}
            </div>
            <div className="text-xs text-[#5d6b5f] mt-0.5">{t('Expenses')}</div>
          </div>
          <div className="col-span-2 sm:col-span-1 border border-[#dce5d7] rounded-xl p-3.5 bg-[#edf5eb]">
            <div className="text-lg font-extrabold text-[#075b2b] tabular-nums">
              {money(report.netProfit)}
            </div>
            <div className="text-xs text-[#243227] mt-0.5">
              {t('Net (Sales - Expenses)')}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-[#dce5d7] rounded-2xl p-5">
        <h3 className="text-base font-bold text-[#1a241c] mb-3">
          {t('Item Sales Breakdown')}
        </h3>
        {report.itemBreakdown.length === 0 ? (
          <div className="py-10 text-center text-sm text-[#5d6b5f] border border-dashed border-[#dce5d7] rounded-xl">
            {t('No settled bills in this date range')}
          </div>
        ) : (
          <div className="divide-y divide-[#eef2eb]">
            {report.itemBreakdown.map(([name, info]) => (
              <details key={name} className="py-3">
                <summary className="flex items-center justify-between gap-2 cursor-pointer list-none">
                  <span className="text-sm font-semibold text-[#1a241c]">
                    {name}
                  </span>
                  <div className="flex items-center gap-2 text-xs tabular-nums shrink-0">
                    <span className="text-[#5d6b5f]">{info.qty} pcs</span>
                    <span className="font-bold text-[#075b2b]">
                      {money(info.amount)}
                    </span>
                    <ChevronDown className="w-4 h-4 text-[#5d6b5f]" />
                  </div>
                </summary>
                <div className="mt-2 pl-3 space-y-1 text-xs text-[#5d6b5f] tabular-nums">
                  {info.events.map((ev, i) => (
                    <div key={i}>{ev}</div>
                  ))}
                </div>
              </details>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
