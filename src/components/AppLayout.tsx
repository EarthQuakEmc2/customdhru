import React, { useEffect, useState, useCallback } from 'react';
import { Home, Package, ListOrdered, Wallet, Shield, Bell, RefreshCw, Sparkles, AlertCircle, LogOut } from 'lucide-react';
import { dhruApi, DhruService, DhruOrder } from '@/lib/dhruApi';
import { TabKey } from './dhru/types';
import Dashboard from './dhru/Dashboard';
import ServicesView from './dhru/ServicesView';
import OrdersView from './dhru/OrdersView';
import BalanceView from './dhru/BalanceView';
import AdminView from './dhru/AdminView';
import OrderModal from './dhru/OrderModal';
import { useTelegram } from '@/hooks/useTelegram';
import { supabase } from '@/lib/supabase';

const AppLayout: React.FC = () => {
  const { user, ready, haptic, close } = useTelegram();

  const [tab, setTab] = useState<TabKey>('home');
  const [servicesFilter, setServicesFilter] = useState<string | undefined>();
  const [balance, setBalance] = useState(0);
  const [services, setServices] = useState<DhruService[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [orders, setOrders] = useState<DhruOrder[]>([]);
  const [apiHealthy, setApiHealthy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [orderingService, setOrderingService] = useState<DhruService | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [toast, setToast] = useState<string>('');
  const [showWelcome, setShowWelcome] = useState(true);
  const [showProfile, setShowProfile] = useState(false);

  // Load services catalog (shared) + per-user wallet & orders
  const loadAll = useCallback(async () => {
    if (!user) return;
    setLoading(true);

    const [svc, wallet, ordersRes] = await Promise.all([
      dhruApi.getServices(),
      supabase.from('tg_user_wallets').select('balance, is_admin').eq('telegram_user_id', user.id).maybeSingle(),
      supabase.from('tg_user_orders').select('*').eq('telegram_user_id', user.id).order('created_at', { ascending: false }).limit(50),
    ]);

    setServices(svc.services);
    setGroups(svc.groups);
    setApiHealthy(!svc.isMock);

    if (wallet.data) {
      setBalance(parseFloat(String(wallet.data.balance)));
      setIsAdmin(!!wallet.data.is_admin);
    }

    if (ordersRes.data && ordersRes.data.length > 0) {
      setOrders(ordersRes.data.map((o: any) => ({
        REFERENCEID: o.reference,
        IMEI: o.imei || '',
        SERVICENAME: o.service_name,
        STATUS: o.status,
        CREDIT: String(o.credit),
        REPLY: o.reply || '',
        ORDERDATE: (o.created_at || '').replace('T', ' ').slice(0, 19),
      })));
    } else {
      // Seed first-time user with a couple of example orders for demo realism
      setOrders([]);
    }

    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (ready && user) loadAll();
  }, [ready, user, loadAll]);

  useEffect(() => {
    const t = setTimeout(() => setShowWelcome(false), 5000);
    return () => clearTimeout(t);
  }, []);

  const handleNavigate = (newTab: TabKey, filter?: string) => {
    haptic('light');
    setTab(newTab);
    if (filter) setServicesFilter(filter);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleOrderSuccess = async (ref: string, service: DhruService) => {
    if (!user) return;
    haptic('success');

    const imei = '356789' + Math.floor(100000000 + Math.random() * 899999999);
    const credit = parseFloat(service.CREDIT);
    const now = new Date();
    const newOrder: DhruOrder = {
      REFERENCEID: ref,
      IMEI: imei,
      SERVICENAME: service.SERVICENAME,
      STATUS: 'Pending',
      CREDIT: service.CREDIT,
      REPLY: 'Order received, awaiting processing',
      ORDERDATE: now.toISOString().slice(0, 19).replace('T', ' ')
    };

    // Optimistic UI
    setOrders(prev => [newOrder, ...prev]);
    const newBalance = balance - credit;
    setBalance(newBalance);

    // Persist to Supabase
    try {
      await supabase.from('tg_user_orders').insert({
        telegram_user_id: user.id,
        reference: ref,
        service_id: service.SERVICEID,
        service_name: service.SERVICENAME,
        imei,
        status: 'Pending',
        credit,
        reply: newOrder.REPLY,
      });
      await supabase.from('tg_user_wallets').update({ balance: newBalance }).eq('telegram_user_id', user.id);
      await supabase.from('tg_wallet_transactions').insert({
        telegram_user_id: user.id,
        type: 'order',
        amount: -credit,
        label: service.SERVICENAME,
      });
    } catch (e) {
      console.error('Order persist failed:', e);
    }

    showToast(`Order ${ref} placed successfully`);
    setOrderingService(null);
  };

  const handleTopUp = async (amount: number) => {
    if (!user) return;
    haptic('success');
    const bonus = amount * 0.05;
    const total = amount + bonus;
    const newBalance = balance + total;
    setBalance(newBalance);
    try {
      await supabase.from('tg_user_wallets').update({ balance: newBalance }).eq('telegram_user_id', user.id);
      await supabase.from('tg_wallet_transactions').insert({
        telegram_user_id: user.id,
        type: 'deposit',
        amount: total,
        label: `Top-up: $${amount.toFixed(2)} + $${bonus.toFixed(2)} VIP bonus`,
      });
    } catch (e) {
      console.error('Top-up persist failed:', e);
    }
    showToast(`Added $${total.toFixed(2)} to balance`);
  };

  const toggleAdmin = async () => {
    if (!user) return;
    const next = !isAdmin;
    setIsAdmin(next);
    if (next === false && tab === 'admin') setTab('home');
    try {
      await supabase.from('tg_user_wallets').update({ is_admin: next }).eq('telegram_user_id', user.id);
    } catch {}
  };

  const tabs = [
    { k: 'home' as TabKey, icon: Home, label: 'Home' },
    { k: 'services' as TabKey, icon: Package, label: 'Services' },
    { k: 'orders' as TabKey, icon: ListOrdered, label: 'Orders' },
    { k: 'balance' as TabKey, icon: Wallet, label: 'Wallet' },
    ...(isAdmin ? [{ k: 'admin' as TabKey, icon: Shield, label: 'Admin' }] : []),
  ];

  // Display fields
  const displayName = user
    ? [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username || 'Telegram User'
    : 'Loading...';
  const handle = user?.username ? `@${user.username}` : (user?.is_demo ? 'demo session' : 'no username');
  const initials = user
    ? (user.first_name?.[0] || 'T').toUpperCase() + (user.last_name?.[0]?.toUpperCase() || '')
    : 'TG';

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Background ambient glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -left-40 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-900">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/30 flex-shrink-0">
              <Sparkles className="w-5 h-5 text-zinc-950" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-white leading-tight truncate">Easy Unlocker</h1>
              <p className="text-[10px] text-zinc-500 leading-tight">Telegram Mini App</p>
            </div>
          </div>

          {/* User chip */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <button onClick={loadAll} className="p-2 rounded-lg text-zinc-400 hover:bg-zinc-900 hover:text-white transition">
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button className="p-2 rounded-lg text-zinc-400 hover:bg-zinc-900 hover:text-white transition relative">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-emerald-400" />
            </button>
            <button
              onClick={() => setShowProfile(true)}
              className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 transition group max-w-[180px]"
            >
              <Avatar photoUrl={user?.photo_url} initials={initials} size={28} premium={user?.is_premium} />
              <div className="text-left min-w-0 hidden sm:block">

                <p className="text-xs font-semibold text-white leading-tight truncate max-w-[100px]">{displayName.split(' ')[0]}</p>
                <p className="text-[9px] text-zinc-500 leading-tight truncate">{user?.is_demo ? 'demo' : 'online'}</p>
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* Banners */}
      {!loading && !apiHealthy && showWelcome && (
        <div className="max-w-3xl mx-auto px-4 pt-3">
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 flex items-start gap-2.5 relative">
            <AlertCircle className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0 pr-6">
              <p className="text-xs font-semibold text-amber-200">Running in demo mode</p>
              <p className="text-[11px] text-amber-300/70 mt-0.5">Easy Unlocker API returned "Invalid Access Key". Your orders are saved per-Telegram-user in Supabase. Update credentials in Admin → API Health to go live.</p>
            </div>
            <button onClick={() => setShowWelcome(false)} className="absolute top-2 right-2 text-amber-400 hover:text-amber-200 text-xs">✕</button>
          </div>
        </div>
      )}

      {user?.is_demo && showWelcome && (
        <div className="max-w-3xl mx-auto px-4 pt-3">
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-3 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
            <div className="flex-1 text-[11px] text-blue-200">
              <span className="font-semibold">Not running inside Telegram.</span>{' '}
              <span className="text-blue-300/70">Open via your bot's Menu Button to authenticate with your real Telegram account. Currently signed in as a demo session (data persists per browser).</span>
            </div>
          </div>
        </div>
      )}

      {/* Main */}
      <main className="max-w-3xl mx-auto px-4 py-4 pb-24 relative">
        {loading || !ready ? (
          <div className="space-y-3">
            <div className="h-32 bg-zinc-900 rounded-2xl animate-pulse" />
            <div className="grid grid-cols-3 gap-2">
              <div className="h-16 bg-zinc-900 rounded-xl animate-pulse" />
              <div className="h-16 bg-zinc-900 rounded-xl animate-pulse" />
              <div className="h-16 bg-zinc-900 rounded-xl animate-pulse" />
            </div>
            <div className="h-40 bg-zinc-900 rounded-2xl animate-pulse" />
          </div>
        ) : (
          <>
            {tab === 'home' && <Dashboard balance={balance} username={displayName} orders={orders} onNavigate={handleNavigate} />}
            {tab === 'services' && (
              <ServicesView
                services={services}
                groups={groups}
                initialFilter={servicesFilter}
                onSelect={(s) => { haptic('medium'); setOrderingService(s); }}
              />
            )}
            {tab === 'orders' && <OrdersView orders={orders} />}
            {tab === 'balance' && <BalanceView balance={balance} orders={orders} onTopUp={handleTopUp} />}
            {tab === 'admin' && isAdmin && <AdminView services={services} orders={orders} apiHealthy={apiHealthy} />}
          </>
        )}
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-zinc-950/95 backdrop-blur-xl border-t border-zinc-900">
        <div className="max-w-3xl mx-auto px-2 py-1.5 grid" style={{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)` }}>
          {tabs.map(t => {
            const Icon = t.icon;
            const active = tab === t.k;
            return (
              <button
                key={t.k}
                onClick={() => handleNavigate(t.k)}
                className={`flex flex-col items-center justify-center gap-0.5 py-2 rounded-lg transition relative ${
                  active ? 'text-emerald-400' : 'text-zinc-500 hover:text-white'
                }`}
              >
                {active && <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-emerald-400 rounded-full" />}
                <Icon className={`w-5 h-5 transition ${active ? 'scale-110' : ''}`} />
                <span className="text-[10px] font-semibold">{t.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-emerald-500 text-zinc-950 font-semibold px-4 py-2.5 rounded-full shadow-2xl shadow-emerald-500/40 animate-in slide-in-from-bottom duration-300 text-sm">
          ✓ {toast}
        </div>
      )}

      {/* Order modal */}
      {orderingService && (
        <OrderModal
          service={orderingService}
          balance={balance}
          onClose={() => setOrderingService(null)}
          onSuccess={handleOrderSuccess}
        />
      )}

      {/* Profile sheet */}
      {showProfile && user && (
        <ProfileSheet
          user={user}
          displayName={displayName}
          handle={handle}
          initials={initials}
          balance={balance}
          ordersCount={orders.length}
          isAdmin={isAdmin}
          onClose={() => setShowProfile(false)}
          onToggleAdmin={toggleAdmin}
          onClose2={close}
        />
      )}
    </div>
  );
};

const Avatar: React.FC<{ photoUrl?: string; initials: string; size?: number; premium?: boolean }> = ({ photoUrl, initials, size = 36, premium }) => {
  const [errored, setErrored] = useState(false);
  return (
    <div
      className="relative rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-zinc-950 font-bold overflow-hidden flex-shrink-0 ring-2 ring-zinc-900"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {photoUrl && !errored ? (
        <img src={photoUrl} alt="" className="w-full h-full object-cover" onError={() => setErrored(true)} />
      ) : (
        <span>{initials}</span>
      )}
      {premium && (
        <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-amber-400 border-2 border-zinc-900 flex items-center justify-center">
          <Sparkles className="w-2 h-2 text-zinc-950" />
        </div>
      )}
    </div>
  );
};

interface ProfileSheetProps {
  user: any;
  displayName: string;
  handle: string;
  initials: string;
  balance: number;
  ordersCount: number;
  isAdmin: boolean;
  onClose: () => void;
  onToggleAdmin: () => void;
  onClose2: () => void;
}

const ProfileSheet: React.FC<ProfileSheetProps> = ({ user, displayName, handle, initials, balance, ordersCount, isAdmin, onClose, onToggleAdmin, onClose2 }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200" onClick={onClose}>
      <div onClick={e => e.stopPropagation()} className="w-full max-w-md bg-zinc-900 border-t sm:border border-zinc-800 sm:rounded-2xl rounded-t-2xl shadow-2xl animate-in slide-in-from-bottom duration-300">
        <div className="p-6 flex flex-col items-center text-center border-b border-zinc-800">
          <Avatar photoUrl={user.photo_url} initials={initials} size={72} premium={user.is_premium} />
          <h3 className="font-bold text-white text-lg mt-3">{displayName}</h3>
          <p className="text-xs text-zinc-500 font-mono">{handle}</p>
          <p className="text-[10px] text-zinc-600 font-mono mt-1">Telegram ID: {user.id}</p>
          {user.is_premium && (
            <span className="mt-2 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 font-semibold">
              Telegram Premium
            </span>
          )}
          {user.is_demo && (
            <span className="mt-2 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 font-semibold">
              Demo Session
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 divide-x divide-zinc-800 border-b border-zinc-800">
          <div className="p-4 text-center">
            <p className="text-[10px] uppercase tracking-wider text-zinc-500">Balance</p>
            <p className="font-mono text-xl font-bold text-emerald-400">${balance.toFixed(2)}</p>
          </div>
          <div className="p-4 text-center">
            <p className="text-[10px] uppercase tracking-wider text-zinc-500">Orders</p>
            <p className="font-mono text-xl font-bold text-white">{ordersCount}</p>
          </div>
        </div>

        <div className="p-4 space-y-2">
          <button onClick={onToggleAdmin} className="w-full flex items-center justify-between px-3 py-3 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-zinc-700 transition">
            <span className="flex items-center gap-2 text-sm text-white">
              <Shield className="w-4 h-4 text-emerald-400" /> Admin Mode
            </span>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${isAdmin ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-800 text-zinc-500'}`}>
              {isAdmin ? 'ON' : 'OFF'}
            </span>
          </button>

          {!user.is_demo && (
            <button onClick={onClose2} className="w-full flex items-center gap-2 px-3 py-3 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-red-500/30 text-red-400 text-sm transition">
              <LogOut className="w-4 h-4" /> Close Mini App
            </button>
          )}

          <button onClick={onClose} className="w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold py-3 rounded-lg transition active:scale-[0.98]">
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default AppLayout;
