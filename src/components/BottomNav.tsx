import React from 'react';
import { Clock, CreditCard, DollarSign, Landmark, TrendingUp } from 'lucide-react';
import { AppTab } from '../types/cashapp';

interface BottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  pendingCount: number;
}

export function BottomNav({ activeTab, onSelectTab, pendingCount }: BottomNavProps) {
  const isPay = activeTab === 'pay';

  const items: { id: AppTab; label: string; icon: React.ReactNode }[] = [
    { id: 'money', label: 'Money', icon: <Landmark className="w-[22px] h-[22px]" strokeWidth={2.2} /> },
    { id: 'card', label: 'Card', icon: <CreditCard className="w-[22px] h-[22px]" strokeWidth={2.2} /> },
    { id: 'pay', label: 'Pay', icon: <DollarSign className="w-[24px] h-[24px]" strokeWidth={2.6} /> },
    { id: 'investing', label: 'Investing', icon: <TrendingUp className="w-[22px] h-[22px]" strokeWidth={2.2} /> },
    { id: 'activity', label: 'Activity', icon: <Clock className="w-[22px] h-[22px]" strokeWidth={2.2} /> },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className={`md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 border-t transition-colors duration-150 ${
        isPay
          ? 'bg-[#00D632]/95 border-white/20 text-white backdrop-blur-md'
          : 'bg-white/95 border-black/[0.07] text-[#71717A] backdrop-blur-md'
      }`}
    >
      <div className="grid grid-cols-5 h-full max-w-md mx-auto">
        {items.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative flex flex-col items-center justify-center min-h-[44px] transition-colors cursor-pointer focus-visible:outline-none ${
                isPay
                  ? active
                    ? 'text-white'
                    : 'text-white/65 hover:text-white'
                  : active
                  ? 'text-[#0A0A0A]'
                  : 'text-[#8E8E93] hover:text-[#0A0A0A]'
              }`}
            >
              <span className="relative flex items-center justify-center">
                {item.icon}
                {item.id === 'activity' && pendingCount > 0 && (
                  <span
                    className={`absolute -top-1 -right-2 min-w-[16px] h-[16px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums ${
                      isPay ? 'bg-white text-[#00A826]' : 'bg-[#00D632] text-white'
                    }`}
                  >
                    {pendingCount}
                  </span>
                )}
              </span>
              <span className="text-[10px] font-semibold tracking-tight mt-0.5 leading-none">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
