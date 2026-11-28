import React from 'react';
import { QrCode, User } from 'lucide-react';
import { AppTab } from '../types/cashapp';
import { CashAppIcon } from './CashAppLogo';

interface TopBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  cashtag: string;
  onOpenProfile: () => void;
  onOpenQr: () => void;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'money', label: 'Money' },
  { id: 'card', label: 'Card' },
  { id: 'pay', label: 'Pay' },
  { id: 'investing', label: 'Investing' },
  { id: 'activity', label: 'Activity' },
];

const MOBILE_TITLES: Record<AppTab, string> = {
  money: 'Money',
  card: 'Cash Card',
  pay: 'Pay',
  investing: 'Investing',
  activity: 'Activity',
};

export function TopBar({
  activeTab,
  onSelectTab,
  cashtag,
  onOpenProfile,
  onOpenQr,
}: TopBarProps) {
  const isPay = activeTab === 'pay';

  return (
    <>
      {/* Desktop Top Bar — Strict 3-zone contract */}
      <header
        className={`hidden md:flex items-center justify-between gap-8 px-8 h-16 border-b transition-colors duration-150 sticky top-0 z-30 ${
          isPay
            ? 'bg-[#00D632] border-white/15 text-white'
            : 'bg-white/95 backdrop-blur-md border-black/[0.06] text-[#0A0A0A]'
        }`}
      >
        {/* Zone 1: Single-line Brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('money')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D632] rounded-lg"
        >
          <CashAppIcon className={`w-7 h-7 ${isPay ? 'ring-2 ring-white/40 rounded-[9px]' : ''}`} />
          <span className="text-[17px] font-extrabold tracking-tight">Cash App</span>
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-2 text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D632] rounded ${
                  isPay
                    ? active
                      ? 'text-white'
                      : 'text-white/75 hover:text-white'
                    : active
                    ? 'text-[#0A0A0A]'
                    : 'text-[#6B7280] hover:text-[#0A0A0A]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    className={`absolute left-0 right-0 -bottom-[1px] h-[2.5px] rounded-full ${
                      isPay ? 'bg-white' : 'bg-[#00D632]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary profile action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenProfile}
            className={`flex items-center gap-2.5 pl-2 pr-3.5 py-1.5 rounded-full text-[13px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D632] ${
              isPay
                ? 'bg-white/20 hover:bg-white/30 text-white'
                : 'bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[#0A0A0A]'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold ${
                isPay ? 'bg-white text-[#00A826]' : 'bg-[#0A0A0A] text-white'
              }`}
            >
              AM
            </span>
            <span>{cashtag}</span>
          </button>
        </div>
      </header>

      {/* Mobile Compact Sticky Header (52px height — well within 15% cap) */}
      <header
        className={`flex md:hidden items-center justify-between px-4 h-[52px] sticky top-0 z-30 transition-colors duration-150 ${
          isPay
            ? 'bg-[#00D632] text-white'
            : 'bg-white/95 backdrop-blur-md border-b border-black/[0.06] text-[#0A0A0A]'
        }`}
      >
        <button
          type="button"
          onClick={onOpenQr}
          aria-label="Show Cash App QR code"
          className={`min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full transition-colors ${
            isPay ? 'hover:bg-white/15 text-white' : 'hover:bg-black/5 text-[#0A0A0A]'
          }`}
        >
          <QrCode className="w-5 h-5" />
        </button>

        <span className="text-[16px] font-bold tracking-tight truncate">
          {MOBILE_TITLES[activeTab]}
        </span>

        <button
          type="button"
          onClick={onOpenProfile}
          aria-label="Open profile and account details"
          className={`min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-full transition-colors ${
            isPay ? 'hover:bg-white/15' : 'hover:bg-black/5'
          }`}
        >
          <span
            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
              isPay ? 'bg-white text-[#00A826]' : 'bg-[#0A0A0A] text-white'
            }`}
          >
            <User className="w-4 h-4" />
          </span>
        </button>
      </header>
    </>
  );
}
