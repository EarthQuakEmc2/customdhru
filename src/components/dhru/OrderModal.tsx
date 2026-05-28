import React, { useState } from 'react';
import { X, Loader2, CheckCircle2, AlertCircle, Smartphone, Hash, FileText } from 'lucide-react';
import { dhruApi, DhruService } from '@/lib/dhruApi';

interface Props {
  service: DhruService;
  balance: number;
  onClose: () => void;
  onSuccess: (ref: string, service: DhruService) => void;
}

const OrderModal: React.FC<Props> = ({ service, balance, onClose, onSuccess }) => {
  const [imei, setImei] = useState('');
  const [notes, setNotes] = useState('');
  const [step, setStep] = useState<'form' | 'confirm' | 'processing' | 'done' | 'error'>('form');
  const [reference, setReference] = useState('');
  const [error, setError] = useState('');

  const price = parseFloat(service.CREDIT);
  const insufficientFunds = balance < price;

  const validateImei = (val: string) => /^\d{14,16}$/.test(val.trim());

  const handleSubmit = () => {
    if (!validateImei(imei)) {
      setError('IMEI must be 14-16 digits');
      return;
    }
    if (insufficientFunds) {
      setError('Insufficient balance. Please top up.');
      return;
    }
    setError('');
    setStep('confirm');
  };

  const handleConfirm = async () => {
    setStep('processing');
    const res = await dhruApi.placeOrder(service.SERVICEID, imei.trim(), { NOTES: notes });
    if (res.success) {
      setReference(res.reference || '');
      setStep('done');
      setTimeout(() => onSuccess(res.reference || '', service), 100);
    } else {
      setError('Order failed. Please try again.');
      setStep('error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-zinc-900 border-t sm:border border-zinc-800 sm:rounded-2xl rounded-t-2xl shadow-2xl shadow-emerald-500/10 animate-in slide-in-from-bottom duration-300">
        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
          <h3 className="font-bold text-white">Place Order</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 max-h-[75vh] overflow-y-auto">
          {/* Service summary */}
          <div className="bg-gradient-to-br from-emerald-500/10 to-zinc-900 border border-emerald-500/20 rounded-xl p-4 mb-5">
            <p className="text-xs uppercase tracking-wider text-emerald-400 mb-1">Service</p>
            <h4 className="font-semibold text-white mb-2">{service.SERVICENAME}</h4>
            <div className="flex items-center gap-4 text-xs text-zinc-400">
              <span>ID: {service.SERVICEID}</span>
              <span>{service.TIME}</span>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-xs text-zinc-500">Cost</span>
              <span className="font-mono text-2xl font-bold text-emerald-400">${price.toFixed(2)}</span>
            </div>
          </div>

          {step === 'form' && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                  <Smartphone className="w-3.5 h-3.5" /> IMEI Number
                </label>
                <input
                  value={imei}
                  onChange={(e) => setImei(e.target.value.replace(/\D/g, ''))}
                  placeholder="356789012345671"
                  maxLength={16}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 font-mono text-white placeholder-zinc-600 focus:border-emerald-500 focus:outline-none transition"
                />
                <p className="text-xs text-zinc-500 mt-1.5">Dial *#06# on the device to retrieve IMEI</p>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                  <FileText className="w-3.5 h-3.5" /> Notes (optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Model, PIN code, additional info..."
                  rows={2}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-emerald-500 focus:outline-none transition resize-none"
                />
              </div>

              <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 flex items-center justify-between">
                <span className="text-xs text-zinc-400">Your balance</span>
                <span className={`font-mono font-semibold ${insufficientFunds ? 'text-red-400' : 'text-white'}`}>${balance.toFixed(2)}</span>
              </div>

              {error && (
                <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                  <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-red-400">{error}</p>
                </div>
              )}

              <button
                onClick={handleSubmit}
                disabled={!imei}
                className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-600 text-zinc-950 font-bold py-3.5 rounded-lg transition-all active:scale-[0.98]"
              >
                Continue to Confirmation
              </button>
            </div>
          )}

          {step === 'confirm' && (
            <div className="space-y-4">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-zinc-400 text-sm">Service</span>
                  <span className="text-white text-sm font-medium text-right max-w-[60%]">{service.SERVICENAME}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400 text-sm">IMEI</span>
                  <span className="text-white font-mono text-sm">{imei}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400 text-sm">Delivery</span>
                  <span className="text-white text-sm">{service.TIME}</span>
                </div>
                <div className="border-t border-zinc-800 pt-3 flex justify-between items-baseline">
                  <span className="text-zinc-300 font-semibold">Total</span>
                  <span className="font-mono text-2xl font-bold text-emerald-400">${price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xs text-zinc-500">
                  <span>Remaining balance after</span>
                  <span className="font-mono">${(balance - price).toFixed(2)}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setStep('form')} className="bg-zinc-800 hover:bg-zinc-700 text-white font-medium py-3 rounded-lg transition">
                  Back
                </button>
                <button onClick={handleConfirm} className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold py-3 rounded-lg transition active:scale-[0.98]">
                  Place Order
                </button>
              </div>
            </div>
          )}

          {step === 'processing' && (
            <div className="py-10 flex flex-col items-center">
              <Loader2 className="w-12 h-12 text-emerald-500 animate-spin mb-4" />
              <p className="text-white font-semibold">Submitting order...</p>
              <p className="text-zinc-500 text-sm mt-1">Connecting to processing servers</p>
            </div>
          )}

          {step === 'done' && (
            <div className="py-8 flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-9 h-9 text-emerald-400" />
              </div>
              <p className="text-white text-xl font-bold mb-1">Order Placed!</p>
              <p className="text-zinc-400 text-sm mb-4">Track its progress in Orders</p>
              <div className="bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 mb-5 flex items-center gap-2">
                <Hash className="w-4 h-4 text-emerald-400" />
                <span className="font-mono text-emerald-400 font-semibold">{reference}</span>
              </div>
              <button onClick={onClose} className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold py-3 px-8 rounded-lg transition active:scale-[0.98]">
                Done
              </button>
            </div>
          )}

          {step === 'error' && (
            <div className="py-8 flex flex-col items-center text-center">
              <AlertCircle className="w-14 h-14 text-red-400 mb-3" />
              <p className="text-white font-bold mb-1">Order Failed</p>
              <p className="text-zinc-400 text-sm mb-5">{error}</p>
              <button onClick={() => setStep('form')} className="bg-zinc-800 hover:bg-zinc-700 text-white font-medium py-2.5 px-6 rounded-lg transition">
                Try Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderModal;
