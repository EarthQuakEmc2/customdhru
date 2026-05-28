import React, { useState } from 'react';
import { Wallet, ArrowDownToLine, ArrowUpFromLine, CreditCard, Bitcoin, DollarSign, CheckCircle2, Sparkles } from 'lucide-react';
import { DhruOrder } from '@/lib/dhruApi';

interface Props {
  balance: number;
  orders: DhruOrder[];
  onTopUp: (amount: number) => void;
}

const presets = [25, 50, 100, 250, 500, 1000];

const BalanceView: React.FC<Props> = ({ balance, orders, onTopUp }) => {
  const [amount, setAmount] = useState(50);
  const [method, setMethod] = useState<'card' | 'crypto' | 'stars'>('card');
  const [success, setSuccess] = useState(false);

  const handleTopUp = () => {
    onTopUp(amount);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 2500);
  };

  // Build mock transaction history mixing deposits + orders
  const transactions = [
    { id: 't1', type: 'deposit', amount: 200, label: 'Card Deposit', date: '2026-05-26 09:00' },
    ...orders.slice(0, 6).map(o => ({
      id: o.REFERENCEID,
      type: 'order',
      amount: -parseFloat(o.CREDIT || '0'),
      label: o.SERVICENAME,
      date: o.ORDERDATE
    })),
    { id: 't2', type: 'deposit', amount: 100, label: 'Crypto Deposit', date: '2026-05-22 14:22' },
    { id: 't3', type: 'bonus', amount: 5, label: 'Loyalty Bonus', date: '2026-05-20 10:00' },
  ];

  return (
    <div className="space-y-5 pb-6">
      <div>
        <h2 className="text-xl font-bold text-white mb-1">Wallet</h2>
        <p className="text-sm text-zinc-500">Manage your credits and transactions</p>
      </div>

      {/* Balance card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-zinc-900 via-zinc-900 to-emerald-900/40 border border-zinc-800 p-6 shadow-xl">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <Wallet className="w-4 h-4 text-emerald-400" />
            <span className="text-xs uppercase tracking-wider text-zinc-400">Current Balance</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-zinc-500 text-2xl font-light">$</span>
            <span className="font-mono text-5xl font-bold text-white">{balance.toFixed(2)}</span>
            <span className="text-zinc-500 text-sm ml-2">USD</span>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs text-emerald-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>VIP tier • 5% bonus on all top-ups</span>
          </div>
        </div>
      </div>

      {/* Top-up */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
        <h3 className="font-bold text-white mb-3 flex items-center gap-2">
          <ArrowDownToLine className="w-4 h-4 text-emerald-400" /> Add Credits
        </h3>

        {/* Amount presets */}
        <div className="grid grid-cols-3 gap-2 mb-3">
          {presets.map(p => (
            <button
              key={p}
              onClick={() => setAmount(p)}
              className={`py-3 rounded-lg font-mono font-bold transition ${
                amount === p
                  ? 'bg-emerald-500 text-zinc-950 shadow-lg shadow-emerald-500/20'
                  : 'bg-zinc-950 border border-zinc-800 text-zinc-300 hover:border-zinc-700'
              }`}
            >
              ${p}
            </button>
          ))}
        </div>

        {/* Custom amount */}
        <div className="relative mb-4">
          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(Math.max(0, parseFloat(e.target.value) || 0))}
            min={1}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-10 pr-3 py-3 font-mono text-white focus:border-emerald-500 focus:outline-none"
          />
        </div>

        {/* Payment method */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            { k: 'card', label: 'Card', icon: CreditCard },
            { k: 'crypto', label: 'Crypto', icon: Bitcoin },
            { k: 'stars', label: 'TG Stars', icon: Sparkles },
          ].map(p => {
            const Icon = p.icon;
            const active = method === p.k;
            return (
              <button
                key={p.k}
                onClick={() => setMethod(p.k as any)}
                className={`flex flex-col items-center gap-1 py-3 rounded-lg border transition ${
                  active
                    ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs font-semibold">{p.label}</span>
              </button>
            );
          })}
        </div>

        <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 mb-4 space-y-1.5 text-xs">
          <div className="flex justify-between text-zinc-400">
            <span>Amount</span>
            <span className="font-mono text-white">${amount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-zinc-400">
            <span>VIP Bonus (5%)</span>
            <span className="font-mono text-emerald-400">+${(amount * 0.05).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-zinc-400">
            <span>Fee</span>
            <span className="font-mono text-white">$0.00</span>
          </div>
          <div className="border-t border-zinc-800 pt-1.5 flex justify-between font-semibold">
            <span className="text-white">You receive</span>
            <span className="font-mono text-emerald-400">${(amount * 1.05).toFixed(2)}</span>
          </div>
        </div>

        <button
          onClick={handleTopUp}
          disabled={amount < 1}
          className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-600 text-zinc-950 font-bold py-3 rounded-lg transition active:scale-[0.98] flex items-center justify-center gap-2"
        >
          {success ? (
            <>
              <CheckCircle2 className="w-4 h-4" /> Credits Added!
            </>
          ) : (
            <>Top Up ${amount.toFixed(2)}</>
          )}
        </button>
      </div>

      {/* Transactions */}
      <div>
        <h3 className="font-bold text-white mb-3">Transaction History</h3>
        <div className="space-y-2">
          {transactions.map(t => {
            const positive = t.amount >= 0;
            return (
              <div key={t.id} className="flex items-center gap-3 bg-zinc-900 border border-zinc-800 rounded-xl p-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  positive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                }`}>
                  {positive ? <ArrowDownToLine className="w-4 h-4" /> : <ArrowUpFromLine className="w-4 h-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{t.label}</p>
                  <p className="text-[11px] text-zinc-500">{t.date}</p>
                </div>
                <span className={`font-mono text-sm font-semibold ${positive ? 'text-emerald-400' : 'text-zinc-300'}`}>
                  {positive ? '+' : ''}{t.amount.toFixed(2)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default BalanceView;
