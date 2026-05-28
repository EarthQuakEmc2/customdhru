import React, { useMemo, useState } from 'react';
import { Search, Smartphone, Server, Monitor, ChevronDown, Clock, Zap, Filter, X } from 'lucide-react';
import { DhruService } from '@/lib/dhruApi';
import { ServiceType } from './types';

interface Props {
  services: DhruService[];
  groups: any[];
  initialFilter?: string;
  onSelect: (service: DhruService) => void;
}

const ServicesView: React.FC<Props> = ({ services, groups, initialFilter, onSelect }) => {
  const [activeType, setActiveType] = useState<ServiceType>(
    (initialFilter as ServiceType) || 'IMEI'
  );
  const [query, setQuery] = useState('');
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'name' | 'price-asc' | 'price-desc'>('name');

  // Filter groups by type
  const visibleGroups = useMemo(() => {
    return groups.filter(g => (g.TYPE || 'IMEI') === activeType);
  }, [groups, activeType]);

  // Filter services
  const filteredServices = useMemo(() => {
    const groupIds = new Set(visibleGroups.map(g => g.GROUPID));
    let list = services.filter(s => groupIds.has(s.GROUPID || ''));
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(s =>
        s.SERVICENAME.toLowerCase().includes(q) ||
        s.SERVICEID.includes(q) ||
        (s.GROUPNAME || '').toLowerCase().includes(q)
      );
    }
    list = [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return parseFloat(a.CREDIT) - parseFloat(b.CREDIT);
      if (sortBy === 'price-desc') return parseFloat(b.CREDIT) - parseFloat(a.CREDIT);
      return a.SERVICENAME.localeCompare(b.SERVICENAME);
    });
    return list;
  }, [services, visibleGroups, query, sortBy]);

  // Group services by group when no search
  const grouped = useMemo(() => {
    const map: Record<string, DhruService[]> = {};
    filteredServices.forEach(s => {
      const k = s.GROUPNAME || 'Other';
      (map[k] ||= []).push(s);
    });
    return Object.entries(map);
  }, [filteredServices]);

  const tabs = [
    { type: 'IMEI' as ServiceType, icon: Smartphone, label: 'IMEI' },
    { type: 'SERVER' as ServiceType, icon: Server, label: 'Server' },
    { type: 'REMOTE' as ServiceType, icon: Monitor, label: 'Remote' },
  ];

  return (
    <div className="space-y-4 pb-6">
      <div>
        <h2 className="text-xl font-bold text-white mb-1">Service Catalog</h2>
        <p className="text-sm text-zinc-500">{services.length} services across {groups.length} categories</p>
      </div>

      {/* Tabs */}
      <div className="flex bg-zinc-900 border border-zinc-800 rounded-xl p-1">
        {tabs.map(t => {
          const Icon = t.icon;
          const active = activeType === t.type;
          const count = groups.filter(g => (g.TYPE || 'IMEI') === t.type).reduce((sum, g) => {
            return sum + services.filter(s => s.GROUPID === g.GROUPID).length;
          }, 0);
          return (
            <button
              key={t.type}
              onClick={() => { setActiveType(t.type); setExpandedGroup(null); }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-semibold transition ${
                active ? 'bg-emerald-500 text-zinc-950 shadow-lg shadow-emerald-500/20' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
              <span className={`text-[10px] px-1.5 rounded-full ${active ? 'bg-zinc-950/20' : 'bg-zinc-800'}`}>{count}</span>
            </button>
          );
        })}
      </div>

      {/* Search + Sort */}
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search services, IDs, providers..."
            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-10 pr-9 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-emerald-500 focus:outline-none transition"
          />
          {query && (
            <button onClick={() => setQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 text-sm text-white focus:border-emerald-500 focus:outline-none cursor-pointer"
        >
          <option value="name">A-Z</option>
          <option value="price-asc">$ Low</option>
          <option value="price-desc">$ High</option>
        </select>
      </div>

      {/* Empty state */}
      {filteredServices.length === 0 && (
        <div className="text-center py-12 bg-zinc-900 border border-zinc-800 rounded-xl">
          <Filter className="w-10 h-10 text-zinc-700 mx-auto mb-2" />
          <p className="text-zinc-400 font-medium">No services match your search</p>
          <p className="text-zinc-600 text-sm">Try a different keyword or category</p>
        </div>
      )}

      {/* Service groups */}
      {query.trim() ? (
        // Flat list when searching
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredServices.map(s => (
            <ServiceCard key={s.SERVICEID} service={s} onSelect={onSelect} />
          ))}
        </div>
      ) : (
        // Grouped accordion view
        <div className="space-y-2">
          {grouped.map(([groupName, items]) => {
            const isExpanded = expandedGroup === groupName || grouped.length === 1;
            return (
              <div key={groupName} className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
                <button
                  onClick={() => setExpandedGroup(isExpanded ? null : groupName)}
                  className="w-full flex items-center justify-between p-4 hover:bg-zinc-800/50 transition"
                >
                  <div className="text-left">
                    <p className="font-semibold text-white">{groupName}</p>
                    <p className="text-xs text-zinc-500">{items.length} services</p>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-zinc-500 transition ${isExpanded ? 'rotate-180' : ''}`} />
                </button>
                {isExpanded && (
                  <div className="border-t border-zinc-800 p-3 grid grid-cols-1 md:grid-cols-2 gap-3 bg-zinc-950/40">
                    {items.map(s => (
                      <ServiceCard key={s.SERVICEID} service={s} onSelect={onSelect} />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const ServiceCard: React.FC<{ service: DhruService; onSelect: (s: DhruService) => void }> = ({ service, onSelect }) => {
  return (
    <button
      onClick={() => onSelect(service)}
      className="group bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-800 hover:border-emerald-500/50 rounded-xl p-4 text-left transition-all active:scale-[0.99]"
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-white text-sm leading-snug line-clamp-2">{service.SERVICENAME}</h4>
          <p className="text-[10px] text-zinc-500 mt-0.5 font-mono">ID: {service.SERVICEID}</p>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="font-mono text-xl font-bold text-emerald-400 leading-none">${parseFloat(service.CREDIT).toFixed(2)}</p>
        </div>
      </div>
      {service.Info && (
        <p className="text-xs text-zinc-500 line-clamp-2 mb-3">{service.Info}</p>
      )}
      <div className="flex items-center justify-between text-xs">
        <span className="flex items-center gap-1 text-zinc-500">
          <Clock className="w-3 h-3" /> {service.TIME}
        </span>
        <span className="flex items-center gap-1 text-emerald-400 group-hover:gap-1.5 transition-all font-semibold">
          Order <Zap className="w-3 h-3" />
        </span>
      </div>
    </button>
  );
};

export default ServicesView;
