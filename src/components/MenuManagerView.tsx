import React, { useMemo, useState } from 'react';
import { Plus, Search, Trash2, X } from 'lucide-react';
import { Language, MenuItem } from '../types';
import { money } from '../data/menuSeed';
import { translate } from '../i18n/translations';

interface MenuManagerViewProps {
  menu: MenuItem[];
  language: Language;
  onSaveItem: (item: MenuItem, isNew: boolean) => void;
  onDeleteItem: (id: number) => void;
}

export const MenuManagerView: React.FC<MenuManagerViewProps> = ({
  menu,
  language,
  onSaveItem,
  onDeleteItem,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('ALL');
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [formError, setFormError] = useState('');

  const t = (k: string) => translate(language, k);

  const categories = useMemo(() => {
    const s = new Set(menu.map((m) => m.cat));
    return ['ALL', ...Array.from(s)];
  }, [menu]);

  const grouped = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = menu.filter((m) => {
      const catMatch = selectedCat === 'ALL' || m.cat === selectedCat;
      const qMatch =
        !q || m.name.toLowerCase().includes(q) || m.cat.toLowerCase().includes(q);
      return catMatch && qMatch;
    });

    const map: Record<string, MenuItem[]> = {};
    filtered.forEach((m) => {
      if (!map[m.cat]) map[m.cat] = [];
      map[m.cat].push(m);
    });
    return map;
  }, [menu, search, selectedCat]);

  const openNew = () => {
    setIsNew(true);
    setFormError('');
    setConfirmDeleteId(null);
    setEditing({
      id: Date.now(),
      cat: '',
      name: '',
      price: 0,
      full: null,
      desc: '',
    });
  };

  const openEdit = (item: MenuItem) => {
    setIsNew(false);
    setFormError('');
    setConfirmDeleteId(null);
    setEditing({ ...item });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const cat = editing.cat.trim();
    const name = editing.name.trim();
    if (!cat || !name) {
      setFormError(t('Please enter category and item name'));
      return;
    }
    onSaveItem(
      {
        ...editing,
        cat,
        name,
        price: Number(editing.price) || 0,
        full: editing.full ? Number(editing.full) : null,
        desc: editing.desc.trim(),
      },
      isNew
    );
    setEditing(null);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#dce5d7] rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-bold text-[#1a241c]">{t('Manage Menu')}</h2>
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] rounded-xl bg-[#f5c51b] hover:bg-[#e5b611] text-[#19321f] font-bold text-sm transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t('New Item')}</span>
          </button>
        </div>

        <div className="space-y-3 mb-5">
          <div className="relative">
            <Search className="w-4 h-4 text-[#5d6b5f] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('Search items...')}
              className="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-xl border border-[#dce5d7] bg-[#fafbf9] text-sm focus:bg-white focus:border-[#075b2b] focus:outline-none"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCat === cat
                    ? 'bg-[#075b2b] text-white'
                    : 'bg-[#f3f6ee] text-[#435246] hover:bg-[#e5eee2]'
                }`}
              >
                {cat === 'ALL' ? t('All Categories') : cat}
              </button>
            ))}
          </div>
        </div>

        {Object.keys(grouped).length === 0 ? (
          <div className="py-12 text-center text-sm text-[#5d6b5f]">
            {t('No items found')}
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(grouped).map(([cat, items]) => (
              <div key={cat}>
                <h3 className="text-xs font-bold text-[#075b2b] tracking-wide mb-2.5 px-1">
                  {cat} · <span className="tabular-nums">{items.length}</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openEdit(item)}
                      className="text-left p-3.5 rounded-xl border border-[#dce5d7] bg-white hover:border-[#075b2b] hover:bg-[#f8fbf7] transition-colors cursor-pointer flex flex-col justify-between"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold text-[#1a241c]">
                          {item.name}
                        </span>
                        <span className="text-sm font-bold text-[#075b2b] tabular-nums whitespace-nowrap shrink-0">
                          {item.full
                            ? `Half ${money(item.price)} / Full ${money(item.full)}`
                            : item.price > 0
                            ? money(item.price)
                            : 'MRP'}
                        </span>
                      </div>
                      {item.desc && (
                        <span className="text-xs text-[#5d6b5f] mt-1.5 line-clamp-2">
                          {item.desc}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Item Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4"
          onClick={() => setEditing(null)}
        >
          <div
            className="w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl border border-[#dce5d7] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#1a241c]">
                {isNew ? t('New Item') : t('Edit Item')}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="w-9 h-9 flex items-center justify-center rounded-lg text-[#5d6b5f] hover:bg-[#f3f6ee]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#435246] mb-1">
                  {t('Category')}
                </label>
                <input
                  type="text"
                  list="menu-categories"
                  required
                  value={editing.cat}
                  onChange={(e) => setEditing({ ...editing, cat: e.target.value })}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm"
                />
                <datalist id="menu-categories">
                  {categories
                    .filter((c) => c !== 'ALL')
                    .map((c) => (
                      <option key={c} value={c} />
                    ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#435246] mb-1">
                  {t('Item Name')}
                </label>
                <input
                  type="text"
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#435246] mb-1">
                    {t('Price (₹)')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={editing.price}
                    onChange={(e) =>
                      setEditing({ ...editing, price: Number(e.target.value) })
                    }
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#435246] mb-1">
                    {t('Full Price (optional)')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={editing.full ?? ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        full: e.target.value === '' ? null : Number(e.target.value),
                      })
                    }
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#435246] mb-1">
                  {t('Extra Detail')}
                </label>
                <input
                  type="text"
                  value={editing.desc}
                  onChange={(e) => setEditing({ ...editing, desc: e.target.value })}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm"
                />
              </div>

              {formError && (
                <p className="text-xs font-semibold text-[#b83232] bg-red-50 border border-red-200 rounded-lg p-2.5">
                  {formError}
                </p>
              )}

              {confirmDeleteId === editing.id && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 space-y-2">
                  <p className="text-xs font-medium text-[#8b1d1d]">
                    {t('Confirm Delete Item')}
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="flex-1 min-h-[36px] rounded-lg bg-white border border-red-200 text-xs font-semibold"
                    >
                      {t('Cancel')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteItem(editing.id);
                        setConfirmDeleteId(null);
                        setEditing(null);
                      }}
                      className="flex-1 min-h-[36px] rounded-lg bg-[#b83232] text-white text-xs font-bold"
                    >
                      {t('Delete')}
                    </button>
                  </div>
                </div>
              )}

              <div className="flex gap-2.5 pt-2">
                {!isNew && (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(editing.id)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-red-50 text-[#b83232] hover:bg-red-100 text-sm font-bold cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>{t('Delete')}</span>
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-[#075b2b] hover:bg-[#097036] text-white text-sm font-bold cursor-pointer"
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
