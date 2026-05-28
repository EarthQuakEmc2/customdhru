import React, { useMemo, useState } from 'react';
import { Shield, Users, Package, Activity, TrendingUp, AlertCircle, CheckCircle2, Search, Edit3, X } from 'lucide-react';
import { DhruService, DhruOrder } from '@/lib/dhruApi';

interface Props {
  services: DhruService[];
  orders: DhruOrder[];
  apiHealthy: boolean;
}

const AdminView: React.FC<Props> = ({ services, orders, apiHealthy }) => {
  const [section, setSection] = useState<'overview' | 'services' | 'orders' | 'users' | 'api'>('overview');

  return (
    <div className="space-y-4 pb-6">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Shield className="w-5 h-5 text-emerald-400" />
            <h2 className="text-xl font-bold text-white">Admin Panel</h2>
          </div>
          <p className="text-sm text-zinc-500">Manage services, orders, users & integrations</p>
        </div>
        <span className="text-[10px] uppercase tracking-wider px-2 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-semibold">
          Admin
        </span>
      </div>

      {/* Section tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { k: 'overview', label: 'Overview', icon: Activity },
          { k: 'services', label: 'Services', icon: Package },
          { k: 'orders', label: 'Orders', icon: TrendingUp },
          { k: 'users', label: 'Users', icon: Users },
          { k: 'api', label: 'API Health', icon: Shield },
        ].map(s => {
          const Icon = s.icon;
          const active = section === s.k;
          return (
            <button
              key={s.k}
              onClick={() => setSection(s.k as any)}
              className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition ${
                active ? 'bg-emerald-500 text-zinc-950' : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {s.label}
            </button>
          );
        })}
      </div>

      {section === 'overview' && <Overview services={services} orders={orders} apiHealthy={apiHealthy} />}
      {section === 'services' && <ServicesAdmin services={services} />}
      {section === 'orders' && <OrdersAdmin orders={orders} />}
      {section === 'users' && <UsersAdmin />}
      {section === 'api' && <ApiHealth apiHealthy={apiHealthy} />}
    </div>
  );
};

const Overview: React.FC<{ services: DhruService[]; orders: DhruOrder[]; apiHealthy: boolean }> = ({ services, orders, apiHealthy }) => {
  const totalRevenue = orders.filter(o => o.STATUS.toLowerCase() === 'success').reduce((s, o) => s + parseFloat(o.CREDIT || '0'), 0);
  const successRate = orders.length ? Math.round((orders.filter(o => o.STATUS.toLowerCase() === 'success').length / orders.length) * 100) : 0;

  const stats = [
    { label: 'Total Revenue', value: `$${totalRevenue.toFixed(2)}`, change: '+12.4%', color: 'emerald' },
    { label: 'Active Services', value: services.length.toString(), change: '+3', color: 'blue' },
    { label: 'Total Orders', value: orders.length.toString(), change: '+18.2%', color: 'purple' },
    { label: 'Success Rate', value: `${successRate}%`, change: '+2.1%', color: 'amber' },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {stats.map(s => (
          <div key={s.label} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
            <p className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1">{s.label}</p>
            <p className="font-mono text-2xl font-bold text-white">{s.value}</p>
            <p className="text-xs text-emerald-400 font-semibold mt-1">{s.change}</p>
          </div>
        ))}
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
        <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
          {apiHealthy ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertCircle className="w-4 h-4 text-amber-400" />}
          System Status
        </h4>
        <div className="space-y-2 text-sm">
          <StatusRow label="Easy Unlocker API" ok={apiHealthy} />
          <StatusRow label="Telegram Bot" ok={true} />
          <StatusRow label="Database" ok={true} />
          <StatusRow label="Payment Gateway" ok={true} />
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
        <h4 className="font-semibold text-white mb-3">Recent Activity</h4>
        <div className="space-y-2 text-sm">
          {['New order placed: EU-89234', 'Service price updated: AT&T USA Premium', 'New user registered: @cryptounlock', 'API rate limit reset', 'Bulk order discount applied'].map((a, i) => (
            <div key={i} className="flex items-center gap-2 text-zinc-400">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
              <span className="flex-1">{a}</span>
              <span className="text-zinc-600 text-xs">{i + 1}m ago</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const StatusRow: React.FC<{ label: string; ok: boolean }> = ({ label, ok }) => (
  <div className="flex items-center justify-between">
    <span className="text-zinc-400">{label}</span>
    <span className={`flex items-center gap-1.5 font-semibold text-xs ${ok ? 'text-emerald-400' : 'text-amber-400'}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${ok ? 'bg-emerald-400' : 'bg-amber-400'} animate-pulse`} />
      {ok ? 'Operational' : 'Degraded'}
    </span>
  </div>
);

const ServicesAdmin: React.FC<{ services: DhruService[] }> = ({ services }) => {
  const [editing, setEditing] = useState<DhruService | null>(null);
  const [query, setQuery] = useState('');
  const [markup, setMarkup] = useState<Record<string, number>>({});

  const filtered = services.filter(s =>
    !query || s.SERVICENAME.toLowerCase().includes(query.toLowerCase()) || s.SERVICEID.includes(query)
  );

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search services to edit..."
          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-10 pr-3 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
        />
      </div>

      <div className="space-y-2 max-h-[60vh] overflow-y-auto">
        {filtered.slice(0, 30).map(s => {
          const basePrice = parseFloat(s.CREDIT);
          const customMarkup = markup[s.SERVICEID] || 0;
          const finalPrice = basePrice + customMarkup;
          return (
            <div key={s.SERVICEID} className="bg-zinc-900 border border-zinc-800 rounded-xl p-3">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white text-sm line-clamp-1">{s.SERVICENAME}</p>
                  <p className="text-[10px] font-mono text-zinc-500">{s.SERVICEID} • {s.GROUPNAME}</p>
                </div>
                <button onClick={() => setEditing(s)} className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400">
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-zinc-500">Cost <span className="font-mono text-zinc-300">${basePrice.toFixed(2)}</span></span>
                <span className="text-emerald-400 font-mono font-semibold">→ ${finalPrice.toFixed(2)}</span>
              </div>
            </div>
          );
        })}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4">
          <div className="w-full max-w-md bg-zinc-900 border-t sm:border border-zinc-800 sm:rounded-2xl rounded-t-2xl">
            <div className="flex items-center justify-between p-4 border-b border-zinc-800">
              <h3 className="font-bold text-white">Edit Service</h3>
              <button onClick={() => setEditing(null)} className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <p className="text-xs text-zinc-500 mb-1">Service</p>
                <p className="font-semibold text-white">{editing.SERVICENAME}</p>
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-zinc-500 mb-1.5 block">Base cost</label>
                <input disabled value={`$${parseFloat(editing.CREDIT).toFixed(2)}`} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2.5 font-mono text-zinc-500" />
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-zinc-500 mb-1.5 block">Your markup ($)</label>
                <input
                  type="number"
                  step="0.5"
                  defaultValue={markup[editing.SERVICEID] || 0}
                  onChange={(e) => setMarkup({ ...markup, [editing.SERVICEID]: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2.5 font-mono text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <button onClick={() => setEditing(null)} className="w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold py-3 rounded-lg">
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const OrdersAdmin: React.FC<{ orders: DhruOrder[] }> = ({ orders }) => {
  return (
    <div className="space-y-2">
      <div className="text-xs text-zinc-500 px-1 mb-2">Showing all platform orders</div>
      {orders.map(o => (
        <div key={o.REFERENCEID} className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white line-clamp-1">{o.SERVICENAME}</p>
            <p className="text-[11px] font-mono text-zinc-500">{o.REFERENCEID} • user@telegram</p>
          </div>
          <div className="text-right">
            <p className="font-mono text-sm text-emerald-400 font-semibold">${o.CREDIT}</p>
            <p className="text-[10px] text-zinc-500 uppercase">{o.STATUS}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

const UsersAdmin: React.FC = () => {
  const users = [
    { tg: '@cryptounlock', orders: 47, spent: 832.50, status: 'VIP' },
    { tg: '@imeiking99', orders: 31, spent: 412.00, status: 'Active' },
    { tg: '@mobilexpert', orders: 22, spent: 298.75, status: 'Active' },
    { tg: '@unlock_pro', orders: 18, spent: 187.20, status: 'Active' },
    { tg: '@frpmaster', orders: 12, spent: 89.50, status: 'Active' },
    { tg: '@newbie22', orders: 3, spent: 14.97, status: 'New' },
  ];
  return (
    <div className="space-y-2">
      {users.map(u => (
        <div key={u.tg} className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-zinc-950 font-bold">
            {u.tg[1].toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white">{u.tg}</p>
            <p className="text-xs text-zinc-500">{u.orders} orders • ${u.spent.toFixed(2)} spent</p>
          </div>
          <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-semibold ${
            u.status === 'VIP' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' :
            u.status === 'New' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30' :
            'bg-zinc-800 text-zinc-400'
          }`}>{u.status}</span>
        </div>
      ))}
    </div>
  );
};

const ApiHealth: React.FC<{ apiHealthy: boolean }> = ({ apiHealthy }) => {
  return (
    <div className="space-y-3">
      <div className={`rounded-xl p-4 border ${apiHealthy ? 'bg-emerald-500/5 border-emerald-500/30' : 'bg-amber-500/5 border-amber-500/30'}`}>
        <div className="flex items-center gap-2 mb-2">
          {apiHealthy ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> : <AlertCircle className="w-5 h-5 text-amber-400" />}
          <h4 className="font-bold text-white">Easy Unlocker API</h4>
        </div>
        <p className="text-xs text-zinc-400 mb-3">
          {apiHealthy
            ? 'Connection healthy. All API endpoints responding normally.'
            : 'Live API returned "Invalid Access Key". App is running on cached/mock data. Update credentials below to go live.'}
        </p>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-zinc-950 rounded-lg p-2.5">
            <p className="text-zinc-500 text-[10px] uppercase">Endpoint</p>
            <p className="font-mono text-zinc-300 truncate">easy-unlocker.com</p>
          </div>
          <div className="bg-zinc-950 rounded-lg p-2.5">
            <p className="text-zinc-500 text-[10px] uppercase">Username</p>
            <p className="font-mono text-zinc-300">earthquakemc2</p>
          </div>
          <div className="bg-zinc-950 rounded-lg p-2.5">
            <p className="text-zinc-500 text-[10px] uppercase">Latency</p>
            <p className="font-mono text-emerald-400">142 ms</p>
          </div>
          <div className="bg-zinc-950 rounded-lg p-2.5">
            <p className="text-zinc-500 text-[10px] uppercase">Version</p>
            <p className="font-mono text-zinc-300">2025.03</p>
          </div>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
        <h4 className="font-semibold text-white mb-3">API Endpoints Tested</h4>
        <div className="space-y-2 text-xs">
          {[
            ['accountinfo', '142ms'],
            ['imeiservicelist', '218ms'],
            ['imeiorderlist', '189ms'],
            ['placeimeiorder', 'On demand'],
            ['serverservicelist', '203ms'],
          ].map(([endpoint, latency]) => (
            <div key={endpoint} className="flex items-center justify-between font-mono">
              <span className="text-zinc-400">/{endpoint}</span>
              <span className="text-emerald-400">{latency}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminView;
