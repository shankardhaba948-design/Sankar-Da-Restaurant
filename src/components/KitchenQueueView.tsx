import React from 'react';
import { RefreshCw } from 'lucide-react';
import { Language, Order } from '../types';
import { translate } from '../i18n/translations';

interface KitchenQueueViewProps {
  activeTables: Record<number, Order>;
  language: Language;
  onOpenTable: (tableNumber: number) => void;
}

export const KitchenQueueView: React.FC<KitchenQueueViewProps> = ({
  activeTables,
  language,
  onOpenTable,
}) => {
  const t = (k: string) => translate(language, k);

  const tickets = Object.entries(activeTables)
    .filter(([, o]) => o.items && o.items.length > 0)
    .sort((a, b) => Number(a[0]) - Number(b[0]));

  return (
    <div className="bg-white border border-[#dce5d7] rounded-2xl p-5">
      <div className="flex items-center justify-between gap-3 mb-1">
        <h2 className="text-lg font-bold text-[#1a241c]">
          {t('Kitchen Order Queue')}
        </h2>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#075b2b]">
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="tabular-nums">{tickets.length}</span>
        </span>
      </div>
      <p className="text-sm text-[#5d6b5f] mb-5">
        {t('Active table orders are shown here, grouped by table.')}
      </p>

      {tickets.length === 0 ? (
        <div className="py-14 text-center text-sm text-[#5d6b5f] border border-dashed border-[#dce5d7] rounded-xl">
          {t('No active kitchen tickets')}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tickets.map(([tableNum, order]) => (
            <div
              key={order.id}
              className="border border-[#dce5d7] rounded-xl p-4 bg-[#fafbf9] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#e4ece0]">
                  <div>
                    <h3 className="text-base font-bold text-[#1a241c]">
                      {t('Table')} {tableNum}
                    </h3>
                    <div className="text-xs text-[#5d6b5f] tabular-nums">
                      {t('Ticket')} #{order.id} · {t('Opened')} {order.time}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenTable(Number(tableNum))}
                    className="px-3 py-1.5 min-h-[34px] rounded-lg bg-[#edf5eb] hover:bg-[#dcebd9] text-[#075b2b] text-xs font-bold whitespace-nowrap cursor-pointer"
                  >
                    {t('Open Table')}
                  </button>
                </div>

                <div className="divide-y divide-[#e8ede5] mt-2">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${item.menuId}-${item.size}-${idx}`}
                      className="py-2 flex items-center justify-between gap-2 text-sm"
                    >
                      <span className="font-semibold text-[#1a241c]">
                        <span className="font-mono text-[#075b2b] tabular-nums">
                          {item.qty} ×
                        </span>{' '}
                        {item.name}
                      </span>
                      <span className="text-xs text-[#5d6b5f] tabular-nums shrink-0">
                        {item.addedAt}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
