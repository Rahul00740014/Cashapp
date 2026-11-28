import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { Transaction } from '../types/cashapp';
import { formatCurrency } from './CashAppLogo';

interface ActivityViewProps {
  transactions: Transaction[];
  onSelectTransaction: (tx: Transaction) => void;
  onFulfillRequest: (txId: string) => void;
  onDeclineRequest: (txId: string) => void;
}

type ActivityFilter = 'all' | 'completed' | 'pending' | 'requests';

export function ActivityView({
  transactions,
  onSelectTransaction,
  onFulfillRequest,
  onDeclineRequest,
}: ActivityViewProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<ActivityFilter>('all');

  const filtered = transactions.filter((tx) => {
    if (filter === 'completed' && tx.status !== 'completed') return false;
    if (filter === 'pending' && tx.status !== 'pending') return false;
    if (
      filter === 'requests' &&
      tx.type !== 'request_received' &&
      tx.type !== 'request_sent'
    ) {
      return false;
    }
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      tx.title.toLowerCase().includes(q) ||
      (tx.cashtag && tx.cashtag.toLowerCase().includes(q)) ||
      (tx.note && tx.note.toLowerCase().includes(q)) ||
      tx.subtitle.toLowerCase().includes(q)
    );
  });

  const groups: ('Today' | 'Yesterday' | 'This Week' | 'Earlier')[] = [
    'Today',
    'Yesterday',
    'This Week',
    'Earlier',
  ];

  const pendingRequests = transactions.filter(
    (t) => t.type === 'request_received' && t.status === 'pending'
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-6">
      {/* Header & Search */}
      <div className="bg-white rounded-[28px] p-6 border border-black/[0.04] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="text-[24px] font-extrabold text-[#0A0A0A] tracking-tight">Activity</h1>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, $cashtag, or note"
              className="w-full h-10 pl-10 pr-4 rounded-full bg-[#F4F5F6] text-[14px] font-medium text-[#0A0A0A] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#00D632]"
            />
          </div>
        </div>

        {/* Interactive Filter Tabs */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'completed', label: 'Completed' },
              { id: 'pending', label: 'Pending' },
              { id: 'requests', label: 'Requests' },
            ] as { id: ActivityFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`h-9 px-4 rounded-full text-[13px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-[#0A0A0A] text-white'
                  : 'bg-[#F3F4F6] text-[#4B5563] hover:bg-[#E5E7EB] hover:text-[#0A0A0A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Pending Actionable Requests Banner */}
      {pendingRequests.length > 0 && filter !== 'completed' && (
        <section
          aria-label="Action needed requests"
          className="bg-white rounded-[28px] p-6 border border-black/[0.04] shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
        >
          <p className="text-[13px] font-bold text-[#6B7280] mb-3">
            Waiting on you · {pendingRequests.length}
          </p>
          <div className="divide-y divide-black/[0.05]">
            {pendingRequests.map((req) => (
              <div
                key={req.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className="w-11 h-11 rounded-full flex items-center justify-center text-[13px] font-bold shrink-0"
                    style={{ backgroundColor: req.avatarBg, color: req.avatarText }}
                  >
                    {req.avatarInitials}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[15px] font-bold text-[#0A0A0A]">
                      {req.title} requested {formatCurrency(Math.abs(req.amount))}
                    </p>
                    <p className="text-[13px] text-[#6B7280] truncate">
                      {req.note || req.cashtag} · {req.timestamp}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onDeclineRequest(req.id)}
                    className="h-9 px-4 rounded-full bg-[#F2F3F5] hover:bg-[#E5E7EB] text-[#0A0A0A] text-[13px] font-bold cursor-pointer"
                  >
                    Decline
                  </button>
                  <button
                    type="button"
                    onClick={() => onFulfillRequest(req.id)}
                    className="h-9 px-5 rounded-full bg-[#00D632] hover:bg-[#00C22D] text-white text-[13px] font-bold cursor-pointer"
                  >
                    Pay {formatCurrency(Math.abs(req.amount))}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Chronological Ledger */}
      <section className="bg-white rounded-[28px] p-6 border border-black/[0.04] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        {filtered.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-[15px] font-bold text-[#0A0A0A]">No matching activity</p>
            <p className="text-[13px] text-[#6B7280] mt-1">
              Try a different search term or clear your filter.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {groups.map((group) => {
              const items = filtered.filter((t) => t.group === group);
              if (items.length === 0) return null;
              return (
                <div key={group}>
                  <h2 className="text-[13px] font-bold text-[#6B7280] mb-2">{group}</h2>
                  <div className="divide-y divide-black/[0.05]">
                    {items.map((tx) => {
                      const isPositive = tx.amount > 0;
                      const isPending = tx.status === 'pending';
                      const isDeclined = tx.status === 'declined';
                      return (
                        <button
                          key={tx.id}
                          type="button"
                          onClick={() => onSelectTransaction(tx)}
                          className="w-full py-3.5 px-2.5 -mx-2.5 rounded-2xl flex items-center justify-between gap-4 hover:bg-[#F9FAFB] transition-colors text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span
                              className="w-11 h-11 rounded-full flex items-center justify-center text-[13px] font-bold shrink-0"
                              style={{ backgroundColor: tx.avatarBg, color: tx.avatarText }}
                            >
                              {tx.avatarInitials}
                            </span>
                            <div className="min-w-0">
                              <p className="text-[15px] font-bold text-[#0A0A0A] truncate">
                                {tx.title}
                              </p>
                              <p className="text-[13px] text-[#6B7280] truncate">
                                {tx.note ? `${tx.note} · ` : ''}
                                {tx.subtitle}
                                {isPending ? ' · Pending' : ''}
                                {isDeclined ? ' · Declined' : ''}
                              </p>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <p
                              className={`text-[15px] font-bold tabular-nums ${
                                isDeclined
                                  ? 'text-[#9CA3AF] line-through'
                                  : isPending
                                  ? 'text-[#D97706]'
                                  : isPositive
                                  ? 'text-[#00A826]'
                                  : 'text-[#0A0A0A]'
                              }`}
                            >
                              {formatCurrency(tx.amount, isPositive)}
                            </p>
                            <p className="text-[11px] text-[#9CA3AF] mt-0.5">{tx.timestamp}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
