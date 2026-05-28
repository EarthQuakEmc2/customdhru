import React, { useMemo, useState } from 'react';
import { Search, Filter, ChevronRight, Copy, Check, Smartphone, Calendar, Hash, X } from 'lucide-react';
import { DhruOrder } from '@/lib/dhruApi';

interface Props {
  orders: DhruOrder[];
}

const statusStyle = (status: string) => {
  const s = status.toLowerCase();
  if (s === 'success') return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
  if (s === 'rejected' || s === 'failed') return 'text-red-400 bg-red-500/10 border-red-500/30';
  if (s === 'processing') return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
  return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
};

const OrdersView: React.FC<Props> = ({ orders }) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<string>('all');
  const [selected, setSelected] = useState<DhruOrder | null>(null);

  const filtered = useMemo(() => {
    let list = orders;
    if (filter !== 'all') {
      list = list.filter(o => o.STATUS.toLowerCase() === filter);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(o =>
        o.REFERENCEID.toLowerCase().includes(q) ||
        (o.IMEI || '').includes(q) ||
        o.SERVICENAME.toLowerCase().includes(q)
      );
    }
    return list;
  }, [orders, query, filter]);

  const counts = useMemo(() => {
    return {
      all: orders.length,
      success: orders.filter(o => o.STATUS.toLowerCase() === 'success').length,
      processing: orders.filter(o => o.STATUS.toLowerCase() === 'processing').length,
      pending: orders.filter(o => o.STATUS.toLowerCase() === 'pending').length,
      rejected: orders.filter(o => ['rejected', 'failed'].includes(o.STATUS.toLowerCase())).length,
    };
  }, [orders]);

  return (
    <div className="space-y-4 pb-6">
      <div>
        <h2 className="text-xl font-bold text-white mb-1">Orders</h2>
        <p className="text-sm text-zinc-500">{orders.length} total orders</p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by reference, IMEI, service..."
          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-10 pr-3 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-emerald-500 focus:outline-none transition"
        />
      </div>

      {/* Status filters */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-none">
        {[
          { k: 'all', label: 'All' },
          { k: 'success', label: 'Success' },
          { k: 'processing', label: 'Processing' },
          { k: 'pending', label: 'Pending' },
          { k: 'rejected', label: 'Rejected' },
        ].map(f => (
          <button
            key={f.k}
            onClick={() => setFilter(f.k)}
            className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
              filter === f.k
                ? 'bg-emerald-500 border-emerald-500 text-zinc-950'
                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
            }`}
          >
            {f.label}
            <span className={`px-1.5 rounded-full text-[10px] ${filter === f.k ? 'bg-zinc-950/20' : 'bg-zinc-800'}`}>
              {(counts as any)[f.k]}
            </span>
          </button>
        ))}
      </div>

      {/* Empty */}
      {filtered.length === 0 && (
        <div className="text-center py-12 bg-zinc-900 border border-zinc-800 rounded-xl">
          <Filter className="w-10 h-10 text-zinc-700 mx-auto mb-2" />
          <p className="text-zinc-400 font-medium">No orders found</p>
          <p className="text-zinc-600 text-sm">Try a different filter</p>
        </div>
      )}

      {/* Orders list */}
      <div className="space-y-2">
        {filtered.map(o => (
          <button
            key={o.REFERENCEID}
            onClick={() => setSelected(o)}
            className="w-full bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-800 rounded-xl p-4 text-left transition group"
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white text-sm leading-tight line-clamp-1">{o.SERVICENAME}</p>
                <div className="flex items-center gap-3 mt-1 text-[11px] text-zinc-500">
                  <span className="font-mono">{o.REFERENCEID}</span>
                  {o.IMEI && <span className="font-mono">IMEI ...{o.IMEI.slice(-6)}</span>}
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400 transition flex-shrink-0" />
            </div>
            <div className="flex items-center justify-between">
              <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border font-semibold ${statusStyle(o.STATUS)}`}>
                {o.STATUS}
              </span>
              <div className="flex items-center gap-3 text-xs">
                <span className="text-zinc-500">{o.ORDERDATE.split(' ')[0]}</span>
                <span className="font-mono text-zinc-300 font-semibold">${o.CREDIT}</span>
              </div>
            </div>
          </button>
        ))}
      </div>

      {selected && <OrderDetail order={selected} onClose={() => setSelected(null)} />}
    </div>
  );
};

const OrderDetail: React.FC<{ order: DhruOrder; onClose: () => void }> = ({ order, onClose }) => {
  const [copied, setCopied] = useState('');
  const copy = (val: string, key: string) => {
    navigator.clipboard.writeText(val);
    setCopied(key);
    setTimeout(() => setCopied(''), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200" onClick={onClose}>
      <div onClick={e => e.stopPropagation()} className="w-full max-w-lg bg-zinc-900 border-t sm:border border-zinc-800 sm:rounded-2xl rounded-t-2xl animate-in slide-in-from-bottom duration-300">
        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
          <h3 className="font-bold text-white">Order Details</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-400">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          <div className="text-center pb-3">
            <span className={`inline-block text-[10px] uppercase tracking-wider px-3 py-1 rounded-full border font-semibold ${statusStyle(order.STATUS)}`}>
              {order.STATUS}
            </span>
            <p className="font-mono text-2xl font-bold text-white mt-3">${order.CREDIT}</p>
            <p className="text-xs text-zinc-500">{order.SERVICENAME}</p>
          </div>

          <DetailRow icon={Hash} label="Reference" value={order.REFERENCEID} copyKey="ref" copied={copied} onCopy={copy} />
          {order.IMEI && <DetailRow icon={Smartphone} label="IMEI" value={order.IMEI} copyKey="imei" copied={copied} onCopy={copy} />}
          <DetailRow icon={Calendar} label="Date" value={order.ORDERDATE} />

          {order.REPLY && (
            <div>
              <p className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1.5">API Reply</p>
              <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 font-mono text-xs text-emerald-400 break-all">
                {order.REPLY}
              </div>
            </div>
          )}

          <button onClick={onClose} className="w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold py-3 rounded-lg transition">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

const DetailRow: React.FC<any> = ({ icon: Icon, label, value, copyKey, copied, onCopy }) => (
  <div className="flex items-center gap-3 bg-zinc-950 border border-zinc-800 rounded-lg p-3">
    <Icon className="w-4 h-4 text-zinc-500 flex-shrink-0" />
    <div className="flex-1 min-w-0">
      <p className="text-[10px] uppercase tracking-wider text-zinc-500">{label}</p>
      <p className="font-mono text-sm text-white truncate">{value}</p>
    </div>
    {copyKey && onCopy && (
      <button onClick={() => onCopy(value, copyKey)} className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400">
        {copied === copyKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
      </button>
    )}
  </div>
);

export default OrdersView;
