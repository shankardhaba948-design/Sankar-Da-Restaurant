import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  ChefHat,
  Grid2x2,
  KeyRound,
  Languages,
  LayoutDashboard,
  LogOut,
  MoreHorizontal,
  Receipt,
  Settings,
  Users,
  UtensilsCrossed,
  Wallet,
  WifiOff,
  X,
} from 'lucide-react';
import {
  AppTab,
  Expense,
  Language,
  MenuItem,
  Order,
  RestaurantAppState,
  StaffMember,
  UserRole,
} from './types';
import {
  createInitialMenu,
  grandTotal,
  money,
  staffInit,
  timeStr,
  todayStr,
} from './data/menuSeed';
import { translate } from './i18n/translations';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import {
  pushCloudState,
  restoreCloudSession,
  signInAndSyncCloud,
  signOutCloud,
} from './lib/supabaseSync';
import { LoginScreen } from './components/LoginScreen';
import { PWAInstallButton } from './components/PWAInstallButton';
import { PasswordModal } from './components/PasswordModal';
import { TableOrderModal } from './components/TableOrderModal';
import { MenuManagerView } from './components/MenuManagerView';
import { KitchenQueueView } from './components/KitchenQueueView';
import { ExpensesView } from './components/ExpensesView';
import { StaffView } from './components/StaffView';
import { ReportsView } from './components/ReportsView';
import { BillsHistoryView } from './components/BillsHistoryView';
import { SettingsView } from './components/SettingsView';

function safeJsonParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function loadInitialState(): RestaurantAppState {
  const menu = safeJsonParse<MenuItem[] | null>(
    localStorage.getItem('sd_menu'),
    null
  );
  const orders = safeJsonParse<Order[]>(localStorage.getItem('sd_orders'), []);
  const active = safeJsonParse<Record<number, Order>>(
    localStorage.getItem('sd_active'),
    {}
  );
  const nextOrderId = Number(localStorage.getItem('sd_next') || 1);
  const expenses = safeJsonParse<Expense[]>(
    localStorage.getItem('sd_expenses'),
    []
  );
  const rawStaff = safeJsonParse<StaffMember[]>(
    localStorage.getItem('sd_staff'),
    []
  );
  const lang = (localStorage.getItem('sd_lang') as Language) || 'en';

  return {
    menu: menu && menu.length > 0 ? menu : createInitialMenu(),
    orders,
    active,
    nextOrderId: Number.isFinite(nextOrderId) && nextOrderId > 0 ? nextOrderId : 1,
    expenses,
    staff: rawStaff.map(staffInit),
    language: lang === 'hi' ? 'hi' : 'en',
  };
}

function getInitialUserRole(): UserRole | null {
  const remembered = localStorage.getItem('sd_login_user');
  const session = sessionStorage.getItem('sd_session_user');
  const role = remembered || session;
  if (role === 'Owner' || role === 'Staff') return role;
  return null;
}

export default function App() {
  const [role, setRole] = useState<UserRole | null>(() => getInitialUserRole());
  const [appState, setAppState] = useState<RestaurantAppState>(() =>
    loadInitialState()
  );
  const [lastSaved, setLastSaved] = useState<string | null>(() =>
    localStorage.getItem('sd_last_saved')
  );
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [openTableNum, setOpenTableNum] = useState<number | null>(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showMobileMore, setShowMobileMore] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [cloudConnected, setCloudConnected] = useState(false);
  const [cloudStatusMsg, setCloudStatusMsg] = useState('');

  const isOnline = useOnlineStatus();
  const cloudTimerRef = useRef<number | null>(null);
  const cloudBusyRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);

  const t = useCallback(
    (k: string) => translate(appState.language, k),
    [appState.language]
  );

  const notify = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    document.documentElement.lang = appState.language;
  }, [appState.language]);

  const persistState = useCallback(
    (next: RestaurantAppState, skipCloud = false) => {
      const savedAt = new Date().toISOString();
      localStorage.setItem('sd_last_saved', savedAt);
      localStorage.setItem('sd_menu', JSON.stringify(next.menu));
      localStorage.setItem('sd_orders', JSON.stringify(next.orders));
      localStorage.setItem('sd_active', JSON.stringify(next.active));
      localStorage.setItem('sd_next', String(next.nextOrderId));
      localStorage.setItem('sd_expenses', JSON.stringify(next.expenses));
      localStorage.setItem('sd_staff', JSON.stringify(next.staff));
      localStorage.setItem('sd_lang', next.language);
      setLastSaved(savedAt);

      if (!skipCloud && cloudConnected) {
        if (cloudTimerRef.current) window.clearTimeout(cloudTimerRef.current);
        cloudTimerRef.current = window.setTimeout(async () => {
          if (cloudBusyRef.current) return;
          cloudBusyRef.current = true;
          try {
            await pushCloudState(next);
            setCloudStatusMsg(
              `☁ Online sync: Connected · Last saved ${new Date().toLocaleTimeString()}`
            );
          } catch (err) {
            setCloudStatusMsg(
              `⚠ Cloud save failed: ${
                err instanceof Error ? err.message : 'Check connection'
              }`
            );
          } finally {
            cloudBusyRef.current = false;
          }
        }, 900);
      }
    },
    [cloudConnected]
  );

  const updateState = useCallback(
    (updater: (prev: RestaurantAppState) => RestaurantAppState) => {
      setAppState((prev) => {
        const next = updater(prev);
        persistState(next);
        return next;
      });
    },
    [persistState]
  );

  useEffect(() => {
    let active = true;
    restoreCloudSession()
      .then((remote) => {
        if (!active || !remote) return;
        const normalized: RestaurantAppState = {
          menu: remote.menu?.length ? remote.menu : createInitialMenu(),
          orders: remote.orders || [],
          active: remote.active || {},
          nextOrderId: Number(remote.nextOrderId || 1),
          expenses: remote.expenses || [],
          staff: (remote.staff || []).map(staffInit),
          language: remote.language === 'hi' ? 'hi' : 'en',
        };
        setAppState(normalized);
        persistState(normalized, true);
        setCloudConnected(true);
        setCloudStatusMsg('☁ Online sync: Connected');
      })
      .catch((err) => {
        if (!active) return;
        setCloudStatusMsg(
          `⚠ Cloud sync error: ${
            err instanceof Error ? err.message : 'Connection error'
          }`
        );
      });
    return () => {
      active = false;
    };
  }, [persistState]);

  const handleLogin = (loggedRole: UserRole, remember: boolean) => {
    setRole(loggedRole);
    sessionStorage.setItem('sd_session_user', loggedRole);
    if (remember) localStorage.setItem('sd_login_user', loggedRole);
    else localStorage.removeItem('sd_login_user');
    if (loggedRole === 'Staff' && (activeTab === 'reports' || activeTab === 'settings')) {
      setActiveTab('dashboard');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('sd_login_user');
    sessionStorage.removeItem('sd_session_user');
    setRole(null);
    setOpenTableNum(null);
    setShowMobileMore(false);
  };

  const handleOpenTable = (tableNumber: number) => {
    if (!appState.active[tableNumber]) {
      updateState((prev) => {
        if (prev.active[tableNumber]) return prev;
        const freshOrder: Order = {
          id: prev.nextOrderId,
          table: tableNumber,
          items: [],
          date: todayStr(),
          time: timeStr(),
          status: 'open',
          payment: null,
        };
        return {
          ...prev,
          nextOrderId: prev.nextOrderId + 1,
          active: {
            ...prev.active,
            [tableNumber]: freshOrder,
          },
        };
      });
    }
    setOpenTableNum(tableNumber);
  };

  const handleUpdateActiveOrder = (updated: Order) => {
    updateState((prev) => ({
      ...prev,
      active: {
        ...prev.active,
        [updated.table]: updated,
      },
    }));
  };

  const handleSettleOrder = (tableNumber: number) => {
    updateState((prev) => {
      const current = prev.active[tableNumber];
      if (!current || current.items.length === 0) return prev;
      const nowTime = timeStr();
      const finalized: Order = {
        ...current,
        items: current.items.map((x) => ({ ...x })),
        date: todayStr(),
        time: nowTime,
        status: current.payment ? 'settled' : 'open',
      };
      const replacement: Order = {
        id: prev.nextOrderId,
        table: tableNumber,
        items: [],
        date: todayStr(),
        time: nowTime,
        status: 'open',
        payment: null,
      };
      return {
        ...prev,
        orders: [...prev.orders, finalized],
        nextOrderId: prev.nextOrderId + 1,
        active: {
          ...prev.active,
          [tableNumber]: replacement,
        },
      };
    });
    setOpenTableNum(null);
    notify(t('Bill saved! Table remains open for new orders.'));
  };

  const handleClearTable = (tableNumber: number) => {
    updateState((prev) => {
      const current = prev.active[tableNumber];
      const nextActive = { ...prev.active };
      delete nextActive[tableNumber];
      if (!current || current.items.length === 0) {
        return { ...prev, active: nextActive };
      }
      const closedOrder: Order = {
        ...current,
        status: 'closed',
        date: todayStr(),
        time: timeStr(),
      };
      return {
        ...prev,
        orders: [...prev.orders, closedOrder],
        active: nextActive,
      };
    });
    setOpenTableNum(null);
    notify(t('Table cleared'));
  };

  const handleUpdateSavedOrActiveOrder = (updated: Order) => {
    updateState((prev) => {
      const inOrders = prev.orders.some((o) => o.id === updated.id);
      const nextOrders = inOrders
        ? prev.orders.map((o) => (o.id === updated.id ? updated : o))
        : prev.orders;

      const nextActive = { ...prev.active };
      for (const tbl of Object.keys(nextActive)) {
        const key = Number(tbl);
        if (nextActive[key].id === updated.id) {
          nextActive[key] = updated;
        }
      }
      return { ...prev, orders: nextOrders, active: nextActive };
    });
  };

  const handleDeleteOrder = (orderId: number) => {
    updateState((prev) => {
      const nextActive = { ...prev.active };
      for (const tbl of Object.keys(nextActive)) {
        const key = Number(tbl);
        if (nextActive[key].id === orderId) {
          delete nextActive[key];
        }
      }
      return {
        ...prev,
        orders: prev.orders.filter((o) => o.id !== orderId),
        active: nextActive,
      };
    });
  };

  const handleConnectCloud = async (email: string, password: string) => {
    setCloudStatusMsg('Connecting…');
    try {
      const { remoteData, uploadedInitial } = await signInAndSyncCloud(
        email,
        password,
        appState
      );
      if (remoteData) {
        const normalized: RestaurantAppState = {
          menu: remoteData.menu?.length ? remoteData.menu : appState.menu,
          orders: remoteData.orders || [],
          active: remoteData.active || {},
          nextOrderId: Number(remoteData.nextOrderId || 1),
          expenses: remoteData.expenses || [],
          staff: (remoteData.staff || []).map(staffInit),
          language: remoteData.language === 'hi' ? 'hi' : 'en',
        };
        setAppState(normalized);
        persistState(normalized, true);
      } else if (uploadedInitial) {
        persistState(appState, true);
      }
      setCloudConnected(true);
      localStorage.setItem('sd_cloud_connected', 'yes');
      setCloudStatusMsg('☁ Connected. Restaurant data is syncing online.');
    } catch (err) {
      setCloudConnected(false);
      setCloudStatusMsg(
        `⚠ ${err instanceof Error ? err.message : 'Connection failed'}`
      );
    }
  };

  const handlePushCloud = async () => {
    try {
      await pushCloudState(appState);
      setCloudStatusMsg(
        `☁ Online sync: Connected · Last saved ${new Date().toLocaleTimeString()}`
      );
    } catch (err) {
      setCloudStatusMsg(
        `⚠ Cloud save failed: ${
          err instanceof Error ? err.message : 'Check connection'
        }`
      );
    }
  };

  const handleDisconnectCloud = async () => {
    await signOutCloud();
    setCloudConnected(false);
    localStorage.removeItem('sd_cloud_connected');
    setCloudStatusMsg(
      t('Cloud sync is not connected. Local data remains on this device.')
    );
  };

  if (!role) {
    return (
      <LoginScreen
        language={appState.language}
        onChangeLanguage={(lang) =>
          updateState((prev) => ({ ...prev, language: lang }))
        }
        onLogin={handleLogin}
      />
    );
  }

  const navItems: Array<{
    id: AppTab;
    label: string;
    icon: React.FC<{ className?: string }>;
    ownerOnly?: boolean;
  }> = [
    { id: 'dashboard', label: t('Dashboard'), icon: LayoutDashboard },
    { id: 'tables', label: t('Tables'), icon: Grid2x2 },
    { id: 'menu', label: t('Menu'), icon: UtensilsCrossed },
    { id: 'kitchen', label: t('Kitchen'), icon: ChefHat },
    { id: 'expenses', label: t('Expenses'), icon: Wallet },
    { id: 'staff', label: t('Staff Tab'), icon: Users },
    { id: 'reports', label: t('Reports'), icon: BarChart3, ownerOnly: true },
    { id: 'history', label: t('Bills'), icon: Receipt },
    { id: 'settings', label: t('Settings'), icon: Settings, ownerOnly: true },
  ];

  const visibleNav = navItems.filter(
    (item) => !item.ownerOnly || role === 'Owner'
  );

  const mobilePrimaryTabs: AppTab[] = ['dashboard', 'tables', 'kitchen', 'history'];
  const currentTabTitle =
    visibleNav.find((n) => n.id === activeTab)?.label || t('Dashboard');

  // Dashboard metrics
  const today = todayStr();
  const todaysOrders = appState.orders.filter((o) => o.date === today);
  const todaysPaid = todaysOrders.filter((o) => o.status === 'settled');
  const todaysEarnings = todaysPaid.reduce((s, o) => s + grandTotal(o), 0);
  const activeCount = Object.keys(appState.active).length;

  const renderTableGrid = () => (
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
      {Array.from({ length: 18 }, (_, i) => i + 1).map((num) => {
        const activeOrder = appState.active[num];
        const count = activeOrder
          ? activeOrder.items.reduce((s, x) => s + x.qty, 0)
          : 0;
        const isOccupied = Boolean(activeOrder);
        return (
          <button
            key={num}
            type="button"
            onClick={() => handleOpenTable(num)}
            className={`min-h-[82px] p-3 rounded-xl border text-center transition-colors cursor-pointer flex flex-col items-center justify-center ${
              isOccupied
                ? 'bg-[#fff7d6] border-[#e6b916] hover:bg-[#ffefae]'
                : 'bg-white border-[#dce5d7] hover:border-[#075b2b] hover:bg-[#f8fbf7]'
            }`}
          >
            <span className="text-sm font-bold text-[#1a241c] tabular-nums">
              {t('Table')} {num}
            </span>
            <span
              className={`text-xs mt-1 tabular-nums ${
                isOccupied ? 'text-[#765700] font-semibold' : 'text-[#5d6b5f]'
              }`}
            >
              {isOccupied
                ? `${count} ${t('items')} · ${money(grandTotal(activeOrder))}`
                : t('Empty')}
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f6f7f4] text-[#1a241c] flex">
      {/* Desktop Sidebar (240px) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:fixed lg:inset-y-0 bg-white border-r border-[#dce5d7] z-30">
        <div className="h-16 px-4 flex items-center gap-3 border-b border-[#e8ede5]">
          <img
            src="/pwa-192x192.png"
            alt="Sankar Da Restaurant"
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-lg object-cover border border-[#dce5d7] shrink-0"
          />
          <div className="min-w-0">
            <div className="text-sm font-bold text-[#075b2b] truncate">
              {t('Sankar Da Restaurant')}
            </div>
            <div className="text-[11px] text-[#5d6b5f] truncate">
              {t('Pure Veg')} · {t(role)}
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 min-h-[42px] rounded-xl text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#075b2b] text-white'
                    : 'text-[#344237] hover:bg-[#f3f6ee]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#e8ede5] space-y-1.5">
          <button
            type="button"
            onClick={() =>
              updateState((prev) => ({
                ...prev,
                language: prev.language === 'en' ? 'hi' : 'en',
              }))
            }
            className="w-full flex items-center justify-between px-3 py-2 min-h-[38px] rounded-lg text-xs font-semibold text-[#344237] hover:bg-[#f3f6ee] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Languages className="w-4 h-4 text-[#075b2b]" />
              <span>{t('Language')}</span>
            </span>
            <span className="text-[#075b2b] font-bold">
              {appState.language === 'en' ? 'English' : 'हिन्दी'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowPasswordModal(true)}
            className="w-full flex items-center gap-2 px-3 py-2 min-h-[38px] rounded-lg text-xs font-semibold text-[#344237] hover:bg-[#f3f6ee] cursor-pointer"
          >
            <KeyRound className="w-4 h-4 text-[#075b2b]" />
            <span>{t('Change Password')}</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 min-h-[38px] rounded-lg text-xs font-semibold text-[#b83232] hover:bg-red-50 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{t('Logout')}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-60 flex flex-col min-w-0">
        {/* Clean 3-Zone Top Header (56px height) */}
        <header className="sticky top-0 z-20 h-14 bg-white/95 backdrop-blur border-b border-[#dce5d7] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/pwa-192x192.png"
              alt="Sankar Da"
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-lg object-cover border border-[#dce5d7] lg:hidden shrink-0"
            />
            <h1 className="text-base font-bold text-[#1a241c] truncate whitespace-nowrap">
              {currentTabTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <PWAInstallButton language={appState.language} variant="header" />
            <button
              type="button"
              onClick={() =>
                updateState((prev) => ({
                  ...prev,
                  language: prev.language === 'en' ? 'hi' : 'en',
                }))
              }
              className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] rounded-lg border border-[#dce5d7] text-xs font-semibold text-[#243227] whitespace-nowrap shrink-0"
            >
              <Languages className="w-3.5 h-3.5 text-[#075b2b]" />
              <span>{appState.language === 'en' ? 'हिन्दी' : 'EN'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('tables')}
              className="px-3.5 py-1.5 min-h-[36px] rounded-lg bg-[#075b2b] hover:bg-[#097036] text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t('Tables')} ({activeCount}/18)
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 pb-24 lg:pb-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <div className="space-y-5">
              {/* 4 KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-white border border-[#dce5d7] rounded-2xl p-4">
                  <div className="text-2xl font-extrabold text-[#075b2b] tabular-nums">
                    {money(todaysEarnings)}
                  </div>
                  <div className="text-xs text-[#5d6b5f] mt-1">
                    {t('Today’s Earnings (Settled)')}
                  </div>
                </div>
                <div className="bg-white border border-[#dce5d7] rounded-2xl p-4">
                  <div className="text-2xl font-extrabold text-[#1a241c] tabular-nums">
                    {todaysOrders.length}
                  </div>
                  <div className="text-xs text-[#5d6b5f] mt-1">
                    {t('Today’s Bills')}
                  </div>
                </div>
                <div className="bg-white border border-[#dce5d7] rounded-2xl p-4">
                  <div className="text-2xl font-extrabold text-[#075b2b] tabular-nums">
                    {todaysPaid.length}
                  </div>
                  <div className="text-xs text-[#5d6b5f] mt-1">
                    {t('Settled Bills')}
                  </div>
                </div>
                <div className="bg-white border border-[#dce5d7] rounded-2xl p-4">
                  <div className="text-2xl font-extrabold text-[#d97706] tabular-nums">
                    {activeCount}/18
                  </div>
                  <div className="text-xs text-[#5d6b5f] mt-1">
                    {t('Active Tables')}
                  </div>
                </div>
              </div>

              {/* 18 Tables Quick Grid */}
              <div className="bg-white border border-[#dce5d7] rounded-2xl p-5">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <h2 className="text-base font-bold text-[#1a241c]">
                    {t('Table Status')}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('tables')}
                    className="px-3 py-1.5 rounded-lg bg-[#edf5eb] hover:bg-[#dcebd9] text-[#075b2b] text-xs font-bold whitespace-nowrap cursor-pointer"
                  >
                    {t('All Tables')}
                  </button>
                </div>
                {renderTableGrid()}
              </div>

              {/* Today's Recent Orders */}
              <div className="bg-white border border-[#dce5d7] rounded-2xl p-5">
                <h2 className="text-base font-bold text-[#1a241c] mb-3">
                  {t('Today’s Recent Orders')}
                </h2>
                {todaysOrders.length === 0 ? (
                  <div className="py-10 text-center text-sm text-[#5d6b5f] border border-dashed border-[#dce5d7] rounded-xl">
                    {t('No orders today yet')}
                  </div>
                ) : (
                  <div className="divide-y divide-[#eef2eb]">
                    {todaysOrders
                      .slice(-5)
                      .reverse()
                      .map((o) => (
                        <div
                          key={o.id}
                          className="py-3 flex items-center justify-between gap-3"
                        >
                          <div>
                            <div className="text-sm font-bold text-[#1a241c] tabular-nums">
                              {t('Bill')} #{o.id} · {t('Table')} {o.table}
                            </div>
                            <div className="text-xs text-[#5d6b5f] tabular-nums">
                              {o.time} · {o.payment ? t(o.payment) : t('Pending')}
                            </div>
                          </div>
                          <div className="text-sm font-extrabold text-[#075b2b] tabular-nums">
                            {money(grandTotal(o))}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'tables' && (
            <div className="bg-white border border-[#dce5d7] rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="text-lg font-bold text-[#1a241c]">
                  {t('18 Tables')}
                </h2>
                <span className="text-xs text-[#5d6b5f]">
                  {t('Empty / Active')}
                </span>
              </div>
              {renderTableGrid()}
            </div>
          )}

          {activeTab === 'menu' && (
            <MenuManagerView
              menu={appState.menu}
              language={appState.language}
              onSaveItem={(item, isNewItem) => {
                updateState((prev) => ({
                  ...prev,
                  menu: isNewItem
                    ? [...prev.menu, item]
                    : prev.menu.map((m) => (m.id === item.id ? item : m)),
                }));
              }}
              onDeleteItem={(id) => {
                updateState((prev) => ({
                  ...prev,
                  menu: prev.menu.filter((m) => m.id !== id),
                }));
              }}
            />
          )}

          {activeTab === 'kitchen' && (
            <KitchenQueueView
              activeTables={appState.active}
              language={appState.language}
              onOpenTable={handleOpenTable}
            />
          )}

          {activeTab === 'expenses' && (
            <ExpensesView
              expenses={appState.expenses}
              language={appState.language}
              onAddExpense={(exp) =>
                updateState((prev) => ({
                  ...prev,
                  expenses: [...prev.expenses, exp],
                }))
              }
              onDeleteExpense={(id) =>
                updateState((prev) => ({
                  ...prev,
                  expenses: prev.expenses.filter((e) => e.id !== id),
                }))
              }
            />
          )}

          {activeTab === 'staff' && (
            <StaffView
              staff={appState.staff}
              language={appState.language}
              onUpdateStaff={(nextStaff) =>
                updateState((prev) => ({ ...prev, staff: nextStaff }))
              }
              onNotify={notify}
            />
          )}

          {activeTab === 'reports' && role === 'Owner' && (
            <ReportsView
              orders={appState.orders}
              expenses={appState.expenses}
              language={appState.language}
            />
          )}

          {activeTab === 'history' && (
            <BillsHistoryView
              orders={appState.orders}
              activeTables={appState.active}
              language={appState.language}
              onUpdateOrder={handleUpdateSavedOrActiveOrder}
              onDeleteOrder={handleDeleteOrder}
              onNotify={notify}
            />
          )}

          {activeTab === 'settings' && role === 'Owner' && (
            <SettingsView
              state={appState}
              lastSaved={lastSaved}
              cloudConnected={cloudConnected}
              cloudStatusMsg={cloudStatusMsg}
              onConnectCloud={handleConnectCloud}
              onPushCloud={handlePushCloud}
              onDisconnectCloud={handleDisconnectCloud}
              onImportState={(imported) =>
                updateState((prev) => ({
                  ...prev,
                  menu: imported.menu || prev.menu,
                  orders: imported.orders || [],
                  active: imported.active || {},
                  nextOrderId: imported.nextOrderId || 1,
                  expenses: imported.expenses || [],
                  staff: (imported.staff || []).map(staffInit),
                  language: imported.language || prev.language,
                }))
              }
              onResetAll={() => {
                localStorage.clear();
                sessionStorage.clear();
                window.location.reload();
              }}
              onNotify={notify}
            />
          )}

          <footer className="mt-8 text-center text-xs text-[#657268]">
            {t('Restaurant Manager')} · {t('Sankar Da Restaurant')}
          </footer>
        </main>
      </div>

      {/* Mobile Bottom Tab Bar (<= 15% aggregate sticky height with top bar) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-white/95 backdrop-blur border-t border-[#dce5d7] grid grid-cols-5">
        {mobilePrimaryTabs.map((tabId) => {
          const item = visibleNav.find((n) => n.id === tabId);
          if (!item) return null;
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={tabId}
              type="button"
              onClick={() => {
                setActiveTab(tabId);
                setShowMobileMore(false);
              }}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${
                isActive ? 'text-[#075b2b]' : 'text-[#5d6b5f]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="truncate max-w-[64px]">{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setShowMobileMore(true)}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${
            !mobilePrimaryTabs.includes(activeTab)
              ? 'text-[#075b2b]'
              : 'text-[#5d6b5f]'
          }`}
        >
          <MoreHorizontal className="w-5 h-5" />
          <span>{t('More')}</span>
        </button>
      </nav>

      {/* Mobile "More" Bottom Sheet */}
      {showMobileMore && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex items-end bg-black/50"
          onClick={() => setShowMobileMore(false)}
        >
          <div
            className="w-full bg-white rounded-t-2xl border-t border-[#dce5d7] p-5 space-y-4 max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="text-sm font-bold text-[#1a241c]">
                {t('Sankar Da Restaurant')} · {t(role)}
              </div>
              <button
                type="button"
                onClick={() => setShowMobileMore(false)}
                className="w-9 h-9 flex items-center justify-center rounded-lg text-[#5d6b5f]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {visibleNav
                .filter((n) => !mobilePrimaryTabs.includes(n.id))
                .map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setShowMobileMore(false);
                      }}
                      className={`flex items-center gap-2.5 p-3 min-h-[46px] rounded-xl border text-xs font-bold ${
                        isActive
                          ? 'bg-[#075b2b] text-white border-[#075b2b]'
                          : 'bg-[#fafbf9] text-[#1a241c] border-[#dce5d7]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
            </div>

            <div className="pt-2 border-t border-[#eef2eb] flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowMobileMore(false);
                  setShowPasswordModal(true);
                }}
                className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#dce5d7] text-xs font-bold text-[#1a241c]"
              >
                <KeyRound className="w-4 h-4 text-[#075b2b]" />
                <span>{t('Change Password')}</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-red-50 text-xs font-bold text-[#b83232]"
              >
                <LogOut className="w-4 h-4" />
                <span>{t('Logout')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Table POS Order Modal */}
      {openTableNum !== null && appState.active[openTableNum] && (
        <TableOrderModal
          tableNumber={openTableNum}
          order={appState.active[openTableNum]}
          menu={appState.menu}
          language={appState.language}
          onUpdateOrder={handleUpdateActiveOrder}
          onSettleOrder={handleSettleOrder}
          onClearTable={handleClearTable}
          onClose={() => setOpenTableNum(null)}
        />
      )}

      {/* Change Password Modal */}
      {showPasswordModal && (
        <PasswordModal
          role={role}
          language={appState.language}
          onClose={() => setShowPasswordModal(false)}
          onSuccess={notify}
        />
      )}

      {/* Offline Indicator */}
      {!isOnline && (
        <div className="fixed bottom-20 lg:bottom-4 left-4 z-40 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>{t('Offline Mode — Changes are saved locally on this device.')}</span>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-20 lg:bottom-5 right-4 z-50 max-w-sm rounded-xl bg-[#19321f] text-white px-4 py-3 text-xs font-semibold shadow-xl border border-[#2d5737]">
          {toast}
        </div>
      )}
    </div>
  );
}
