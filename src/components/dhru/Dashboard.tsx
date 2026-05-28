import React from 'react';
import { Wallet, Smartphone, Server, Monitor, TrendingUp, Clock, CheckCircle2, XCircle, ArrowUpRight, Zap, Sparkles } from 'lucide-react';
import { DhruOrder } from '@/lib/dhruApi';
import { TabKey } from './types';

interface Props {
  balance: number;
  username: string;
  orders: DhruOrder[];
  onNavigate: (tab: TabKey, filter?: string) => void;
}

const Dashboard: React.FC<Props> = ({ balance, username, orders, onNavigate }) => {
  const successCount = orders.filter(o => o.STATUS.toLowerCase() === 'success').length;
  const pendingCount = orders.filter(o => ['pending', 'processing'].includes(o.STATUS.toLowerCase())).length;
  const successRate = orders.length ? Math.round((successCount / orders.length) * 100) : 0;
  const totalSpent = orders.reduce((sum, o) => sum + parseFloat(o.CREDIT || '0'), 0);

  const quickActions = [
    { type: 'IMEI', icon: Smartphone, label: 'IMEI Services', desc: 'Unlock & iCloud', color: 'from-emerald-500 to-teal-500' },
    { type: 'SERVER', icon: Server, label: 'Server Services', desc: 'FRP & MDM', color: 'from-blue-500 to-indigo-500' },
    { type: 'REMOTE', icon: Monitor, label: 'Remote Services', desc: 'Live sessions', color: 'from-purple-500 to-pink-500' },
  ];

  return (
    <div className="space-y-5 pb-6">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-zinc-500 text-sm">Welcome back</p>
          <h2 className="text-xl font-bold text-white">{username}</h2>
        </div>
        <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-full">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs text-emerald-400 font-medium">Live</span>
        </div>
      </div>

      {/* Balance Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 via-emerald-500 to-teal-600 p-5 shadow-xl shadow-emerald-500/20">
        <div className="absolute -right-8 -top-8 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
        <div className="absolute -right-12 -bottom-12 w-32 h-32 bg-emerald-300/20 rounded-full blur-2xl" />
        <div className="relative">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4 text-emerald-100" />
              <span className="text-emerald-100 text-sm font-medium">Available Balance</span>
            </div>
            <button onClick={() => onNavigate('balance')} className="text-xs bg-white/20 hover:bg-white/30 backdrop-blur text-white font-semibold px-3 py-1 rounded-full transition">
              Top Up
            </button>
          </div>
          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-emerald-100 text-2xl font-light">$</span>
            <span className="font-mono text-5xl font-bold text-white tracking-tight">{balance.toFixed(2)}</span>
            <span className="text-emerald-100 text-sm font-medium ml-1">USD</span>
          </div>
          <div className="flex gap-2 pt-3 border-t border-white/20">
            <div className="flex-1">
              <p className="text-emerald-100 text-[10px] uppercase tracking-wider">Total spent</p>
              <p className="text-white font-mono font-semibold">${totalSpent.toFixed(2)}</p>
            </div>
            <div className="flex-1">
              <p className="text-emerald-100 text-[10px] uppercase tracking-wider">Orders</p>
              <p className="text-white font-mono font-semibold">{orders.length}</p>
            </div>
            <div className="flex-1">
              <p className="text-emerald-100 text-[10px] uppercase tracking-wider">Success</p>
              <p className="text-white font-mono font-semibold">{successRate}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3">
          <div className="flex items-center gap-1.5 mb-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-[10px] uppercase tracking-wider text-zinc-500">Completed</span>
          </div>
          <p className="font-mono text-xl font-bold text-white">{successCount}</p>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3">
          <div className="flex items-center gap-1.5 mb-1">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-[10px] uppercase tracking-wider text-zinc-500">Pending</span>
          </div>
          <p className="font-mono text-xl font-bold text-white">{pendingCount}</p>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3">
          <div className="flex items-center gap-1.5 mb-1">
            <TrendingUp className="w-3.5 h-3.5 text-blue-400" />
            <span className="text-[10px] uppercase tracking-wider text-zinc-500">Today</span>
          </div>
          <p className="font-mono text-xl font-bold text-white">+12</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-white flex items-center gap-2">
            <Zap className="w-4 h-4 text-emerald-400" /> Quick Order
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {quickActions.map(action => {
            const Icon = action.icon;
            return (
              <button
                key={action.type}
                onClick={() => onNavigate('services', action.type)}
                className="group relative overflow-hidden bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-xl p-4 text-left transition-all active:scale-[0.98]"
              >
                <div className={`absolute -right-6 -top-6 w-20 h-20 bg-gradient-to-br ${action.color} opacity-10 group-hover:opacity-20 rounded-full blur-xl transition`} />
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${action.color} flex items-center justify-center mb-3 shadow-lg`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <h4 className="font-semibold text-white mb-0.5">{action.label}</h4>
                <p className="text-xs text-zinc-500">{action.desc}</p>
                <ArrowUpRight className="absolute top-4 right-4 w-4 h-4 text-zinc-600 group-hover:text-zinc-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Promo / Tip */}
      <div className="bg-gradient-to-r from-emerald-500/10 via-zinc-900 to-zinc-900 border border-emerald-500/20 rounded-xl p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
          <Sparkles className="w-5 h-5 text-emerald-400" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white">Bulk Order Discount</p>
          <p className="text-xs text-zinc-400">Place 10+ orders this week for 5% credit-back bonus.</p>
        </div>
      </div>

      {/* Recent Orders */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-white">Recent Orders</h3>
          <button onClick={() => onNavigate('orders')} className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold">
            View all →
          </button>
        </div>
        <div className="space-y-2">
          {orders.slice(0, 4).map(o => {
            const status = o.STATUS.toLowerCase();
            const statusColor =
              status === 'success' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' :
              status === 'rejected' || status === 'failed' ? 'text-red-400 bg-red-500/10 border-red-500/30' :
              'text-amber-400 bg-amber-500/10 border-amber-500/30';
            return (
              <button
                key={o.REFERENCEID}
                onClick={() => onNavigate('orders')}
                className="w-full bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-800 rounded-xl p-3 flex items-center gap-3 text-left transition"
              >
                <div className="w-9 h-9 rounded-lg bg-zinc-800 flex items-center justify-center flex-shrink-0">
                  <Smartphone className="w-4 h-4 text-zinc-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{o.SERVICENAME}</p>
                  <p className="text-xs text-zinc-500 font-mono">{o.REFERENCEID} • {o.IMEI?.slice(-6)}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border font-semibold ${statusColor}`}>
                    {o.STATUS}
                  </span>
                  <span className="font-mono text-xs text-zinc-400">${o.CREDIT}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
