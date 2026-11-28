import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Bitcoin,
  Check,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  Landmark,
  PiggyBank,
  TrendingUp,
} from 'lucide-react';
import { AppTab, Transaction } from '../types/cashapp';
import { formatCurrency } from './CashAppLogo';

interface MoneyViewProps {
  cashBalance: number;
  savingsBalance: number;
  btcHoldings: number;
  btcPrice: number;
  stocksValue: number;
  routingNumber: string;
  accountNumber: string;
  recentTransactions: Transaction[];
  onOpenAddCash: () => void;
  onOpenCashOut: () => void;
  onOpenSavingsModal: () => void;
  onNavigateTab: (tab: AppTab, subSection?: 'stocks' | 'bitcoin') => void;
  onSelectTransaction: (tx: Transaction) => void;
}

export function MoneyView({
  cashBalance,
  savingsBalance,
  btcHoldings,
  btcPrice,
  stocksValue,
  routingNumber,
  accountNumber,
  recentTransactions,
  onOpenAddCash,
  onOpenCashOut,
  onOpenSavingsModal,
  onNavigateTab,
  onSelectTransaction,
}: MoneyViewProps) {
  const [showNumbers, setShowNumbers] = useState(false);
  const [copiedField, setCopiedField] = useState<'routing' | 'account' | null>(null);

  const btcValue = btcHoldings * btcPrice;
  const savingsGoal = 5000;
  const savingsProgress = Math.min(100, Math.round((savingsBalance / savingsGoal) * 100));

  const copyValue = (text: string, field: 'routing' | 'account') => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1600);
  };

  const maskedAccount = `•••• ${accountNumber.slice(-4)}`;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Primary Column: Cash Balance + Financial Pillars */}
        <div className="lg:col-span-7 space-y-6">
          {/* Iconic Cash Balance Card */}
          <section
            aria-label="Cash balance"
            className="bg-white rounded-[28px] p-6 sm:p-8 shadow-[0_1px_3px_rgba(0,0,0,0.04)] border border-black/[0.04]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[14px] font-semibold text-[#6B7280]">Cash balance</p>
                <h1 className="mt-1.5 text-[42px] sm:text-[52px] font-extrabold tracking-tight text-[#0A0A0A] leading-none tabular-nums">
                  {formatCurrency(cashBalance)}
                </h1>
              </div>

              <button
                type="button"
                onClick={() => setShowNumbers((prev) => !prev)}
                className="min-h-[44px] px-3.5 rounded-full bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[13px] font-semibold text-[#0A0A0A] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {showNumbers ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                <span>{showNumbers ? 'Hide' : 'Account'}</span>
              </button>
            </div>

            {/* Clean inline Account & Routing metadata */}
            <div className="mt-5 pt-4 border-t border-black/[0.05] flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[#6B7280]">
              <button
                type="button"
                onClick={() => copyValue(routingNumber, 'routing')}
                className="inline-flex items-center gap-1.5 hover:text-[#0A0A0A] transition-colors cursor-pointer py-1"
              >
                <span>Routing</span>
                <span className="font-mono font-medium text-[#0A0A0A] tabular-nums">
                  {showNumbers ? routingNumber : '•••••5663'}
                </span>
                {copiedField === 'routing' ? (
                  <Check className="w-3.5 h-3.5 text-[#00A826]" />
                ) : (
                  <Copy className="w-3.5 h-3.5 opacity-60" />
                )}
              </button>

              <span aria-hidden="true" className="text-[#D1D5DB]">
                ·
              </span>

              <button
                type="button"
                onClick={() => copyValue(accountNumber, 'account')}
                className="inline-flex items-center gap-1.5 hover:text-[#0A0A0A] transition-colors cursor-pointer py-1"
              >
                <span>Account</span>
                <span className="font-mono font-medium text-[#0A0A0A] tabular-nums">
                  {showNumbers ? accountNumber : maskedAccount}
                </span>
                {copiedField === 'account' ? (
                  <Check className="w-3.5 h-3.5 text-[#00A826]" />
                ) : (
                  <Copy className="w-3.5 h-3.5 opacity-60" />
                )}
              </button>
            </div>

            {/* Tactile Pill Action Buttons */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onOpenAddCash}
                className="h-12 rounded-full bg-[#F2F3F5] hover:bg-[#E7E9EC] active:scale-[0.98] text-[#0A0A0A] font-bold text-[15px] flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <ArrowDownLeft className="w-4 h-4 stroke-[2.5]" />
                <span>Add Cash</span>
              </button>
              <button
                type="button"
                onClick={onOpenCashOut}
                className="h-12 rounded-full bg-[#F2F3F5] hover:bg-[#E7E9EC] active:scale-[0.98] text-[#0A0A0A] font-bold text-[15px] flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
                <span>Cash Out</span>
              </button>
            </div>
          </section>

          {/* Explore Your Money Grid (2x2 Cash App signature tiles) */}
          <section aria-label="Explore money tools">
            <h2 className="text-[16px] font-bold text-[#0A0A0A] mb-3.5 px-1">
              More ways to manage money
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Savings Tile */}
              <button
                type="button"
                onClick={onOpenSavingsModal}
                className="text-left bg-white rounded-[24px] p-5 border border-black/[0.04] shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:bg-[#FAFAFA] active:scale-[0.99] transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-full bg-[#E8FCEF] text-[#00A826] flex items-center justify-center">
                    <PiggyBank className="w-5 h-5" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#9CA3AF]" />
                </div>
                <p className="mt-4 text-[15px] font-bold text-[#0A0A0A]">Savings</p>
                <p className="mt-1 text-[24px] font-extrabold text-[#0A0A0A] tabular-nums tracking-tight">
                  {formatCurrency(savingsBalance)}
                </p>
                <p className="mt-1 text-[12px] font-medium text-[#6B7280] tabular-nums">
                  4.5% APY · Emergency Fund ({savingsProgress}%)
                </p>
                <div className="mt-3 h-1.5 w-full bg-[#F1F3F5] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#00D632] rounded-full transition-all duration-300"
                    style={{ width: `${savingsProgress}%` }}
                  />
                </div>
              </button>

              {/* Bitcoin Tile */}
              <button
                type="button"
                onClick={() => onNavigateTab('investing', 'bitcoin')}
                className="text-left bg-white rounded-[24px] p-5 border border-black/[0.04] shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:bg-[#FAFAFA] active:scale-[0.99] transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-full bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center">
                    <Bitcoin className="w-5 h-5" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#9CA3AF]" />
                </div>
                <p className="mt-4 text-[15px] font-bold text-[#0A0A0A]">Bitcoin</p>
                <p className="mt-1 text-[24px] font-extrabold text-[#0A0A0A] tabular-nums tracking-tight">
                  {formatCurrency(btcValue)}
                </p>
                <p className="mt-1 text-[12px] font-medium text-[#6B7280] tabular-nums">
                  {btcHoldings.toFixed(4)} BTC ·{' '}
                  <span className="text-[#00A826] font-semibold">+2.64% today</span>
                </p>
              </button>

              {/* Stocks Tile */}
              <button
                type="button"
                onClick={() => onNavigateTab('investing', 'stocks')}
                className="text-left bg-white rounded-[24px] p-5 border border-black/[0.04] shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:bg-[#FAFAFA] active:scale-[0.99] transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-full bg-[#F3E8FF] text-[#7C3AED] flex items-center justify-center">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#9CA3AF]" />
                </div>
                <p className="mt-4 text-[15px] font-bold text-[#0A0A0A]">Stocks</p>
                <p className="mt-1 text-[24px] font-extrabold text-[#0A0A0A] tabular-nums tracking-tight">
                  {formatCurrency(stocksValue)}
                </p>
                <p className="mt-1 text-[12px] font-medium text-[#6B7280] tabular-nums">
                  4 holdings · <span className="text-[#00A826] font-semibold">+2.18% today</span>
                </p>
              </button>

              {/* Direct Deposit / Paychecks Tile */}
              <button
                type="button"
                onClick={() => setShowNumbers(true)}
                className="text-left bg-white rounded-[24px] p-5 border border-black/[0.04] shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:bg-[#FAFAFA] active:scale-[0.99] transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-full bg-[#F3F4F6] text-[#0A0A0A] flex items-center justify-center">
                    <Landmark className="w-5 h-5" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#9CA3AF]" />
                </div>
                <p className="mt-4 text-[15px] font-bold text-[#0A0A0A]">Direct Deposit</p>
                <p className="mt-1 text-[18px] font-extrabold text-[#0A0A0A] tracking-tight">
                  Get paid 2 days early
                </p>
                <p className="mt-1 text-[12px] font-medium text-[#6B7280]">
                  Zero fees · Automatic routing
                </p>
              </button>
            </div>
          </section>
        </div>

        {/* Secondary Column: Quick Pay + Recent Activity Preview */}
        <div className="lg:col-span-5 space-y-6">
          {/* Quick Send CTA Card */}
          <section className="bg-[#00D632] rounded-[28px] p-6 text-white shadow-[0_2px_10px_rgba(0,214,50,0.18)]">
            <p className="text-[13px] font-bold text-white/85">Instant P2P</p>
            <h2 className="mt-1 text-[22px] font-extrabold tracking-tight text-balance">
              Send or request money in seconds
            </h2>
            <p className="mt-1.5 text-[14px] text-white/90 leading-relaxed">
              Pay friends with a $cashtag, phone number, or email with zero transfer fees.
            </p>
            <button
              type="button"
              onClick={() => onNavigateTab('pay')}
              className="mt-5 h-11 px-6 rounded-full bg-white text-[#0A0A0A] hover:bg-white/90 active:scale-[0.98] font-bold text-[14px] transition-all cursor-pointer"
            >
              Open Pay Keypad
            </button>
          </section>

          {/* Recent Activity Feed */}
          <section className="bg-white rounded-[28px] p-6 border border-black/[0.04] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[16px] font-bold text-[#0A0A0A]">Recent activity</h2>
              <button
                type="button"
                onClick={() => onNavigateTab('activity')}
                className="text-[13px] font-bold text-[#00A826] hover:text-[#008A1E] py-1 px-2 -mr-2 rounded-lg cursor-pointer"
              >
                See all
              </button>
            </div>

            <div className="divide-y divide-black/[0.05]">
              {recentTransactions.slice(0, 5).map((tx) => {
                const isPositive = tx.amount > 0;
                const isPending = tx.status === 'pending';
                return (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => onSelectTransaction(tx)}
                    className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F9FAFB] -mx-2 px-2 rounded-xl transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-bold shrink-0"
                        style={{ backgroundColor: tx.avatarBg, color: tx.avatarText }}
                      >
                        {tx.avatarInitials}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[14px] font-bold text-[#0A0A0A] truncate">
                          {tx.title}
                        </p>
                        <p className="text-[12px] text-[#6B7280] truncate">
                          {tx.note || tx.subtitle}
                          {isPending ? ' · Pending' : ''}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[14px] font-bold tabular-nums shrink-0 ${
                        isPending
                          ? 'text-[#D97706]'
                          : isPositive
                          ? 'text-[#00A826]'
                          : 'text-[#0A0A0A]'
                      }`}
                    >
                      {formatCurrency(tx.amount, isPositive)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
