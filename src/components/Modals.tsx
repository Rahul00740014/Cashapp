import React, { useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { USER_PROFILE } from '../data/mockCashData';
import { Transaction } from '../types/cashapp';
import { CashAppIcon, formatCurrency } from './CashAppLogo';

export function TransferCashModal({
  mode,
  cashBalance,
  onClose,
  onConfirm,
}: {
  mode: 'add' | 'out';
  cashBalance: number;
  onClose: () => void;
  onConfirm: (amount: number, speed: 'standard' | 'instant') => void;
}) {
  const [amountStr, setAmountStr] = useState(mode === 'add' ? '100' : '50');
  const [speed, setSpeed] = useState<'standard' | 'instant'>('standard');
  const [error, setError] = useState<string | null>(null);

  const amount = parseFloat(amountStr) || 0;
  const instantFee = mode === 'out' && speed === 'instant' ? Math.max(0.25, amount * 0.015) : 0;

  const handleSubmit = () => {
    if (amount < 1) {
      setError('Minimum amount is $1.00');
      return;
    }
    if (mode === 'out' && amount > cashBalance) {
      setError(`Exceeds available Cash balance (${formatCurrency(cashBalance)})`);
      return;
    }
    onConfirm(amount, speed);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] p-6 animate-subtle-pop shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-[20px] font-extrabold text-[#0A0A0A]">
            {mode === 'add' ? 'Add Cash' : 'Cash Out'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-black/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-[13px] text-[#6B7280] mt-1">
          {mode === 'add'
            ? 'From Chase Checking ·· 3812'
            : `To Chase Checking ·· 3812 · Available ${formatCurrency(cashBalance)}`}
        </p>

        <div className="mt-5 relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[24px] font-extrabold text-[#0A0A0A]">
            $
          </span>
          <input
            type="number"
            min="1"
            step="any"
            value={amountStr}
            onChange={(e) => {
              setAmountStr(e.target.value);
              setError(null);
            }}
            className="w-full h-14 pl-9 pr-4 rounded-2xl bg-[#F4F5F6] text-[26px] font-extrabold text-[#0A0A0A] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#00D632]"
          />
        </div>

        <div className="mt-3 flex items-center gap-2">
          {['25', '50', '100', '250'].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setAmountStr(preset);
                setError(null);
              }}
              className="flex-1 h-9 rounded-full bg-[#F2F3F5] hover:bg-[#E5E7EB] text-[13px] font-bold tabular-nums cursor-pointer"
            >
              ${preset}
            </button>
          ))}
        </div>

        {mode === 'out' && (
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setSpeed('standard')}
              className={`p-3 rounded-2xl border text-left transition-colors cursor-pointer ${
                speed === 'standard'
                  ? 'border-[#00D632] bg-[#F4FBF6]'
                  : 'border-black/10 bg-white hover:bg-[#F9FAFB]'
              }`}
            >
              <p className="text-[13px] font-bold text-[#0A0A0A]">Standard</p>
              <p className="text-[11px] text-[#6B7280] mt-0.5">1–3 business days · Free</p>
            </button>
            <button
              type="button"
              onClick={() => setSpeed('instant')}
              className={`p-3 rounded-2xl border text-left transition-colors cursor-pointer ${
                speed === 'instant'
                  ? 'border-[#00D632] bg-[#F4FBF6]'
                  : 'border-black/10 bg-white hover:bg-[#F9FAFB]'
              }`}
            >
              <p className="text-[13px] font-bold text-[#0A0A0A]">Instant</p>
              <p className="text-[11px] text-[#6B7280] mt-0.5 tabular-nums">
                Seconds · {formatCurrency(instantFee)} fee
              </p>
            </button>
          </div>
        )}

        {error && <p className="mt-3 text-[13px] font-semibold text-[#DC2626]">{error}</p>}

        <button
          type="button"
          onClick={handleSubmit}
          className="mt-6 w-full h-12 rounded-full bg-[#00D632] hover:bg-[#00C22D] text-white font-extrabold text-[15px] cursor-pointer"
        >
          {mode === 'add' ? 'Add' : 'Cash Out'} {formatCurrency(amount)}
        </button>
      </div>
    </div>
  );
}

export function SavingsModal({
  cashBalance,
  savingsBalance,
  onClose,
  onTransfer,
}: {
  cashBalance: number;
  savingsBalance: number;
  onClose: () => void;
  onTransfer: (direction: 'to_savings' | 'to_cash', amount: number) => void;
}) {
  const [direction, setDirection] = useState<'to_savings' | 'to_cash'>('to_savings');
  const [amountStr, setAmountStr] = useState('100');
  const [error, setError] = useState<string | null>(null);

  const amount = parseFloat(amountStr) || 0;

  const submit = () => {
    if (amount < 1) {
      setError('Minimum transfer is $1.00');
      return;
    }
    if (direction === 'to_savings' && amount > cashBalance) {
      setError(`Exceeds Cash balance (${formatCurrency(cashBalance)})`);
      return;
    }
    if (direction === 'to_cash' && amount > savingsBalance) {
      setError(`Exceeds Savings balance (${formatCurrency(savingsBalance)})`);
      return;
    }
    onTransfer(direction, amount);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] p-6 animate-subtle-pop shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-[20px] font-extrabold text-[#0A0A0A]">Savings</h3>
            <p className="text-[13px] text-[#6B7280] tabular-nums">
              Current balance: {formatCurrency(savingsBalance)} · 4.5% APY
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-black/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 p-1 bg-[#F2F3F5] rounded-full">
          <button
            type="button"
            onClick={() => {
              setDirection('to_savings');
              setError(null);
            }}
            className={`h-9 rounded-full text-[13px] font-bold cursor-pointer ${
              direction === 'to_savings' ? 'bg-white text-[#0A0A0A] shadow-xs' : 'text-[#6B7280]'
            }`}
          >
            Transfer In
          </button>
          <button
            type="button"
            onClick={() => {
              setDirection('to_cash');
              setError(null);
            }}
            className={`h-9 rounded-full text-[13px] font-bold cursor-pointer ${
              direction === 'to_cash' ? 'bg-white text-[#0A0A0A] shadow-xs' : 'text-[#6B7280]'
            }`}
          >
            Withdraw
          </button>
        </div>

        <div className="mt-5 relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[24px] font-extrabold text-[#0A0A0A]">
            $
          </span>
          <input
            type="number"
            min="1"
            step="any"
            value={amountStr}
            onChange={(e) => {
              setAmountStr(e.target.value);
              setError(null);
            }}
            className="w-full h-14 pl-9 pr-4 rounded-2xl bg-[#F4F5F6] text-[26px] font-extrabold text-[#0A0A0A] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#00D632]"
          />
        </div>

        {error && <p className="mt-3 text-[13px] font-semibold text-[#DC2626]">{error}</p>}

        <button
          type="button"
          onClick={submit}
          className="mt-6 w-full h-12 rounded-full bg-[#00D632] hover:bg-[#00C22D] text-white font-extrabold text-[15px] cursor-pointer"
        >
          {direction === 'to_savings' ? 'Move to Savings' : 'Move to Cash Balance'}
        </button>
      </div>
    </div>
  );
}

export function ProfileQrModal({ onClose }: { onClose: () => void }) {
  const [copied, setCopied] = useState(false);

  const copyTag = () => {
    navigator.clipboard?.writeText(USER_PROFILE.cashtag).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full sm:max-w-sm rounded-t-[28px] sm:rounded-[28px] p-6 animate-subtle-pop shadow-2xl text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-[13px] font-bold text-[#6B7280]">Scan to Pay</span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-full hover:bg-black/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Crisp Cash App Green QR Code Frame */}
        <div className="mx-auto w-56 h-56 rounded-[28px] bg-[#00D632] p-5 flex items-center justify-center shadow-[0_12px_30px_rgba(0,214,50,0.22)]">
          <div className="w-full h-full bg-white rounded-2xl p-3 relative flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="Cash App QR code">
              {/* Finder corners */}
              <rect x="4" y="4" width="24" height="24" rx="5" fill="none" stroke="#0A0A0A" strokeWidth="5" />
              <rect x="11" y="11" width="10" height="10" rx="2" fill="#0A0A0A" />
              <rect x="72" y="4" width="24" height="24" rx="5" fill="none" stroke="#0A0A0A" strokeWidth="5" />
              <rect x="79" y="11" width="10" height="10" rx="2" fill="#0A0A0A" />
              <rect x="4" y="72" width="24" height="24" rx="5" fill="none" stroke="#0A0A0A" strokeWidth="5" />
              <rect x="11" y="79" width="10" height="10" rx="2" fill="#0A0A0A" />
              {/* Deterministic QR pattern dots */}
              {[
                [36, 8], [46, 8], [56, 8], [36, 18], [56, 18], [40, 28], [62, 28],
                [8, 38], [18, 38], [28, 42], [72, 38], [86, 40], [78, 52], [90, 56],
                [8, 52], [18, 58], [38, 72], [50, 72], [62, 72], [44, 84], [58, 86],
                [74, 74], [86, 74], [74, 86], [88, 88], [68, 62], [32, 62],
              ].map(([x, y], i) => (
                <rect key={i} x={x} y={y} width="7" height="7" rx="2" fill="#0A0A0A" />
              ))}
            </svg>
            <CashAppIcon className="w-9 h-9 absolute shadow-sm ring-4 ring-white rounded-[10px]" />
          </div>
        </div>

        <h3 className="mt-5 text-[20px] font-extrabold text-[#0A0A0A]">{USER_PROFILE.name}</h3>
        <button
          type="button"
          onClick={copyTag}
          className="mt-1 inline-flex items-center gap-1.5 text-[15px] font-bold text-[#00A826] hover:text-[#008A1E] cursor-pointer py-1 px-3 rounded-full"
        >
          <span>{USER_PROFILE.cashtag}</span>
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-3.5 h-3.5" />}
        </button>

        <div className="mt-5 pt-4 border-t border-black/[0.06] text-left space-y-2 text-[13px]">
          <div className="flex justify-between">
            <span className="text-[#6B7280]">Linked Bank</span>
            <span className="font-semibold text-[#0A0A0A]">Chase Checking ·· 3812</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6B7280]">Phone</span>
            <span className="font-semibold text-[#0A0A0A] tabular-nums">{USER_PROFILE.phone}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TransactionReceiptModal({
  tx,
  onClose,
  onFulfillRequest,
  onDeclineRequest,
}: {
  tx: Transaction;
  onClose: () => void;
  onFulfillRequest: (id: string) => void;
  onDeclineRequest: (id: string) => void;
}) {
  const isPositive = tx.amount > 0;
  const isPendingRequest = tx.type === 'request_received' && tx.status === 'pending';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] p-6 animate-subtle-pop shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-mono text-[#6B7280]">{tx.id}</span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-full hover:bg-black/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="text-center mt-2">
          <span
            className="w-14 h-14 rounded-full flex items-center justify-center text-[17px] font-bold mx-auto"
            style={{ backgroundColor: tx.avatarBg, color: tx.avatarText }}
          >
            {tx.avatarInitials}
          </span>
          <h3 className="mt-3 text-[20px] font-extrabold text-[#0A0A0A]">{tx.title}</h3>
          <p className="text-[13px] text-[#6B7280]">
            {tx.cashtag ? `${tx.cashtag} · ` : ''}
            {tx.timestamp}
          </p>

          <p
            className={`mt-4 text-[40px] font-extrabold tracking-tight tabular-nums leading-none ${
              tx.status === 'declined'
                ? 'text-[#9CA3AF] line-through'
                : isPositive
                ? 'text-[#00A826]'
                : 'text-[#0A0A0A]'
            }`}
          >
            {formatCurrency(tx.amount, isPositive)}
          </p>
          {tx.note && (
            <p className="mt-2 text-[14px] font-medium text-[#374151]">“{tx.note}”</p>
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-black/[0.06] space-y-2.5 text-[13px]">
          <div className="flex justify-between">
            <span className="text-[#6B7280]">Status</span>
            <span className="font-bold capitalize text-[#0A0A0A]">{tx.status}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6B7280]">Payment source</span>
            <span className="font-semibold text-[#0A0A0A]">{tx.paymentSource}</span>
          </div>
          {tx.boostApplied && (
            <div className="flex justify-between">
              <span className="text-[#6B7280]">Boost</span>
              <span className="font-bold text-[#00A826]">{tx.boostApplied}</span>
            </div>
          )}
        </div>

        {isPendingRequest ? (
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                onDeclineRequest(tx.id);
                onClose();
              }}
              className="h-12 rounded-full bg-[#F2F3F5] hover:bg-[#E5E7EB] text-[#0A0A0A] font-bold text-[14px] cursor-pointer"
            >
              Decline
            </button>
            <button
              type="button"
              onClick={() => {
                onFulfillRequest(tx.id);
                onClose();
              }}
              className="h-12 rounded-full bg-[#00D632] hover:bg-[#00C22D] text-white font-bold text-[14px] cursor-pointer"
            >
              Pay {formatCurrency(Math.abs(tx.amount))}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className="mt-6 w-full h-12 rounded-full bg-[#0A0A0A] hover:bg-[#222222] text-white font-bold text-[14px] cursor-pointer"
          >
            Close
          </button>
        )}
      </div>
    </div>
  );
}
