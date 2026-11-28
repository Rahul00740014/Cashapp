import React, { useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  Lock,
  Pencil,
  Smartphone,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { BOOST_OFFERS, CARD_FINISHES, USER_PROFILE } from '../data/mockCashData';
import { CardFinish } from '../types/cashapp';
import { CashAppIcon } from './CashAppLogo';

interface CardViewProps {
  cardFinish: CardFinish;
  onChangeCardFinish: (finish: CardFinish) => void;
  cardLocked: boolean;
  onToggleCardLock: () => void;
  activeBoostId: string | null;
  onSelectBoost: (boostId: string) => void;
  showSignature: boolean;
  onToggleSignature: () => void;
}

export function CardView({
  cardFinish,
  onChangeCardFinish,
  cardLocked,
  onToggleCardLock,
  activeBoostId,
  onSelectBoost,
  showSignature,
  onToggleSignature,
}: CardViewProps) {
  const [revealDetails, setRevealDetails] = useState(false);
  const [copiedCard, setCopiedCard] = useState(false);
  const [addedToWallet, setAddedToWallet] = useState(false);

  const activeBoost = BOOST_OFFERS.find((b) => b.id === activeBoostId) || null;

  const copyCardNumber = () => {
    navigator.clipboard?.writeText(USER_PROFILE.cardFull.replace(/\s+/g, '')).catch(() => {});
    setCopiedCard(true);
    setTimeout(() => setCopiedCard(false), 1600);
  };

  const handleAddToWallet = () => {
    setAddedToWallet(true);
    setTimeout(() => setAddedToWallet(false), 2400);
  };

  const getCardSurfaceStyle = (): string => {
    switch (cardFinish) {
      case 'glow':
        return 'bg-gradient-to-br from-[#00E639] via-[#00D632] to-[#009E24] text-[#052E10] shadow-[0_18px_40px_rgba(0,214,50,0.28)]';
      case 'iridescent':
        return 'bg-gradient-to-br from-[#E2E8F0] via-[#F1F5F9] to-[#A7F3D0] text-[#0F172A] shadow-[0_18px_40px_rgba(15,23,42,0.12)] border border-white/80';
      case 'cash-green':
        return 'bg-[#00D632] text-white shadow-[0_18px_40px_rgba(0,214,50,0.22)]';
      case 'clean-white':
        return 'bg-white text-[#0A0A0A] border border-black/[0.08] shadow-[0_18px_40px_rgba(0,0,0,0.08)]';
      case 'matte-black':
      default:
        return 'bg-gradient-to-br from-[#1C1C1E] via-[#111111] to-[#080808] text-white shadow-[0_20px_42px_rgba(0,0,0,0.22)]';
    }
  };

  const isDarkCard = cardFinish === 'matte-black';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Cash Card Showcase & Controls */}
        <div className="lg:col-span-6 space-y-6">
          <section className="bg-white rounded-[28px] p-6 sm:p-8 border border-black/[0.04] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-[24px] font-extrabold text-[#0A0A0A] tracking-tight">
                  Cash Card
                </h1>
                <p className="text-[13px] text-[#6B7280] mt-0.5">
                  Customizable Visa debit card · Zero monthly fees
                </p>
              </div>
              <span className="text-[13px] font-bold text-[#0A0A0A]">
                {cardLocked ? 'Locked' : 'Active'}
              </span>
            </div>

            {/* Physical Cash Card Visual */}
            <div className="relative max-w-[400px] mx-auto">
              <div
                className={`relative aspect-[1.586/1] rounded-[22px] p-6 flex flex-col justify-between transition-all duration-200 select-none overflow-hidden ${getCardSurfaceStyle()} ${
                  cardLocked ? 'opacity-65 grayscale-[35%]' : ''
                }`}
              >
                {/* Top Row: Cash App $ + VISA */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CashAppIcon className="w-7 h-7" />
                    <span className="text-[14px] font-bold tracking-tight opacity-90">
                      {USER_PROFILE.cashtag}
                    </span>
                  </div>
                  <span className="text-[15px] font-extrabold italic tracking-wider opacity-85">
                    VISA
                  </span>
                </div>

                {/* Middle: EMV Chip + Custom Engraved Signature */}
                <div className="flex items-center justify-between my-auto">
                  {/* Metallic EMV Chip */}
                  <div
                    className={`w-11 h-8 rounded-md border ${
                      isDarkCard
                        ? 'bg-gradient-to-br from-[#D4D4D8] to-[#71717A] border-white/20'
                        : 'bg-gradient-to-br from-[#E5E7EB] to-[#9CA3AF] border-black/15'
                    }`}
                  />

                  {/* Custom laser-etched Cash Card doodle/signature */}
                  {showSignature && (
                    <svg
                      viewBox="0 0 180 48"
                      className="w-36 h-10 opacity-80"
                      fill="none"
                      aria-label="Custom card signature"
                    >
                      <path
                        d="M12 34 C 24 12, 34 10, 38 30 C 42 42, 54 14, 66 26 C 74 34, 86 12, 98 28 C 110 40, 128 16, 146 24 C 156 28, 164 22, 170 18"
                        stroke="currentColor"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                      />
                    </svg>
                  )}
                </div>

                {/* Bottom Row: Card number / Exp / CVV */}
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <p className="font-mono text-[14px] sm:text-[15px] font-semibold tracking-wider tabular-nums">
                      {revealDetails
                        ? USER_PROFILE.cardFull
                        : `••••  ••••  ••••  ${USER_PROFILE.cardLast4}`}
                    </p>
                    <div className="mt-1 flex items-center gap-4 text-[11px] font-mono opacity-80 tabular-nums">
                      <span>EXP {revealDetails ? USER_PROFILE.cardExp : '••/••'}</span>
                      <span>CVV {revealDetails ? USER_PROFILE.cardCvv : '•••'}</span>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider opacity-75">
                    Debit
                  </span>
                </div>

                {/* Locked State Overlay */}
                {cardLocked && (
                  <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px] flex flex-col items-center justify-center text-white">
                    <Lock className="w-7 h-7 mb-1.5" />
                    <span className="text-[14px] font-bold">Card Locked</span>
                  </div>
                )}
              </div>
            </div>

            {/* Card Design Picker */}
            <div className="mt-7">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[13px] font-bold text-[#0A0A0A]">Card finish</span>
                <span className="text-[12px] text-[#6B7280]">
                  {CARD_FINISHES.find((f) => f.id === cardFinish)?.name}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {CARD_FINISHES.map((finish) => {
                  const selected = cardFinish === finish.id;
                  return (
                    <button
                      key={finish.id}
                      type="button"
                      onClick={() => onChangeCardFinish(finish.id)}
                      aria-label={`Select ${finish.name} finish`}
                      className={`h-10 px-3.5 rounded-full flex items-center gap-2 text-[13px] font-semibold transition-all cursor-pointer border ${
                        selected
                          ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white'
                          : 'border-black/10 bg-[#F5F6F7] text-[#0A0A0A] hover:bg-[#EBEDF0]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                        style={{ background: finish.swatch }}
                      />
                      <span className="whitespace-nowrap">{finish.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Card Quick Controls */}
            <div className="mt-6 pt-5 border-t border-black/[0.06] grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button
                type="button"
                onClick={() => setRevealDetails((v) => !v)}
                className="min-h-[44px] px-3 rounded-2xl bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[#0A0A0A] text-[12px] font-bold flex flex-col items-center justify-center gap-1 py-2.5 transition-colors cursor-pointer"
              >
                {revealDetails ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                <span>{revealDetails ? 'Hide Info' : 'Show Info'}</span>
              </button>

              <button
                type="button"
                onClick={copyCardNumber}
                className="min-h-[44px] px-3 rounded-2xl bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[#0A0A0A] text-[12px] font-bold flex flex-col items-center justify-center gap-1 py-2.5 transition-colors cursor-pointer"
              >
                {copiedCard ? (
                  <Check className="w-4 h-4 text-[#00A826]" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                <span>{copiedCard ? 'Copied' : 'Copy Card'}</span>
              </button>

              <button
                type="button"
                onClick={onToggleSignature}
                className="min-h-[44px] px-3 rounded-2xl bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[#0A0A0A] text-[12px] font-bold flex flex-col items-center justify-center gap-1 py-2.5 transition-colors cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
                <span>{showSignature ? 'Hide Sign' : 'Add Sign'}</span>
              </button>

              <button
                type="button"
                onClick={onToggleCardLock}
                className={`min-h-[44px] px-3 rounded-2xl text-[12px] font-bold flex flex-col items-center justify-center gap-1 py-2.5 transition-colors cursor-pointer ${
                  cardLocked
                    ? 'bg-[#FEF2F2] text-[#DC2626] hover:bg-[#FEE2E2]'
                    : 'bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[#0A0A0A]'
                }`}
              >
                {cardLocked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                <span>{cardLocked ? 'Unlock Card' : 'Lock Card'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToWallet}
              className="mt-4 w-full h-12 rounded-full bg-[#0A0A0A] hover:bg-[#222222] active:scale-[0.99] text-white font-bold text-[14px] flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              {addedToWallet ? (
                <>
                  <Check className="w-4 h-4 text-[#00D632]" />
                  <span>Added to Digital Wallet</span>
                </>
              ) : (
                <>
                  <Smartphone className="w-4 h-4" />
                  <span>Add to Apple Pay / Google Wallet</span>
                </>
              )}
            </button>
          </section>
        </div>

        {/* Right Column: Cash Card Boosts */}
        <div className="lg:col-span-6 space-y-5">
          <section className="bg-white rounded-[28px] p-6 sm:p-8 border border-black/[0.04] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-[20px] font-extrabold text-[#0A0A0A] tracking-tight">
                  Boosts
                </h2>
                <p className="text-[13px] text-[#6B7280] mt-1">
                  Instant discounts when you pay with your Cash Card. Select one active Boost.
                </p>
              </div>
              <Sparkles className="w-5 h-5 text-[#00D632] shrink-0 mt-1" />
            </div>

            {/* Active Boost Slot */}
            <div className="mt-5 p-4 rounded-2xl bg-[#F4FBF6] border border-[#00D632]/25">
              <p className="text-[12px] font-bold text-[#00A826]">Active Boost slot</p>
              {activeBoost ? (
                <div className="mt-2 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-10 h-10 rounded-full flex items-center justify-center text-[14px] font-bold shrink-0"
                      style={{
                        backgroundColor: activeBoost.accentBg,
                        color: activeBoost.accentText,
                      }}
                    >
                      {activeBoost.monogram}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[15px] font-bold text-[#0A0A0A] truncate">
                        {activeBoost.offer} at {activeBoost.merchant}
                      </p>
                      <p className="text-[12px] text-[#4B5563] truncate">{activeBoost.detail}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectBoost(activeBoost.id)}
                    className="text-[12px] font-bold text-[#6B7280] hover:text-[#0A0A0A] shrink-0 px-2 py-1 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <p className="mt-1 text-[13px] text-[#6B7280]">
                  No Boost selected. Tap any offer below to activate it instantly.
                </p>
              )}
            </div>

            {/* Available Boosts List */}
            <div className="mt-5 divide-y divide-black/[0.05]">
              {BOOST_OFFERS.map((boost) => {
                const isSelected = boost.id === activeBoostId;
                return (
                  <div
                    key={boost.id}
                    className="py-4 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className="w-11 h-11 rounded-full flex items-center justify-center text-[14px] font-bold shrink-0"
                        style={{ backgroundColor: boost.accentBg, color: boost.accentText }}
                      >
                        {boost.monogram}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[15px] font-bold text-[#0A0A0A]">
                          {boost.offer} · {boost.merchant}
                        </p>
                        <p className="text-[12px] text-[#6B7280] mt-0.5">{boost.detail}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectBoost(boost.id)}
                      className={`h-9 px-4 rounded-full text-[13px] font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#00D632] text-white'
                          : 'bg-[#F2F3F5] hover:bg-[#E5E7EB] text-[#0A0A0A]'
                      }`}
                    >
                      {isSelected ? 'Active' : 'Add'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
