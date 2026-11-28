import React, { useEffect, useState } from 'react';
import { Check, Delete, QrCode, Search, X } from 'lucide-react';
import { CONTACTS } from '../data/mockCashData';
import { Contact } from '../types/cashapp';
import { formatCurrency } from './CashAppLogo';

interface PayViewProps {
  cashBalance: number;
  btcPrice: number;
  onExecutePayment: (params: {
    mode: 'pay' | 'request';
    amountUsd: number;
    recipientName: string;
    cashtag: string;
    note: string;
    avatarInitials: string;
    avatarBg: string;
    avatarText: string;
  }) => void;
  onOpenQr: () => void;
}

const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'BACK'];

export function PayView({
  cashBalance,
  btcPrice,
  onExecutePayment,
  onOpenQr,
}: PayViewProps) {
  const [rawAmount, setRawAmount] = useState('0');
  const [currencyMode, setCurrencyMode] = useState<'USD' | 'BTC'>('USD');
  const [selectedContact, setSelectedContact] = useState<Contact | null>(CONTACTS[0]);
  const [customQuery, setCustomQuery] = useState('');
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [mobileRecipientModal, setMobileRecipientModal] = useState<'pay' | 'request' | null>(null);
  const [confirmation, setConfirmation] = useState<{
    mode: 'pay' | 'request';
    amountUsd: number;
    recipient: string;
  } | null>(null);

  const numericValue = parseFloat(rawAmount) || 0;
  const amountUsd = currencyMode === 'USD' ? numericValue : numericValue * btcPrice;

  const appendDigit = (key: string) => {
    setErrorMsg(null);
    setRawAmount((prev) => {
      if (key === 'BACK') {
        if (prev.length <= 1) return '0';
        return prev.slice(0, -1);
      }
      if (key === '.') {
        if (prev.includes('.')) return prev;
        return `${prev}.`;
      }
      if (prev === '0') {
        return key;
      }
      const [, decimals] = prev.split('.');
      const maxDecimals = currencyMode === 'USD' ? 2 : 6;
      if (decimals !== undefined && decimals.length >= maxDecimals) {
        return prev;
      }
      if (prev.replace('.', '').length >= 7) return prev;
      return `${prev}${key}`;
    });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea') return;
      if (/^[0-9]$/.test(e.key)) {
        appendDigit(e.key);
      } else if (e.key === '.') {
        appendDigit('.');
      } else if (e.key === 'Backspace') {
        appendDigit('BACK');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currencyMode]);

  const filteredContacts = CONTACTS.filter((c) => {
    const q = customQuery.trim().toLowerCase();
    if (!q) return true;
    return c.name.toLowerCase().includes(q) || c.cashtag.toLowerCase().includes(q);
  });

  const resolvedRecipient = () => {
    if (selectedContact) {
      return {
        name: selectedContact.name,
        cashtag: selectedContact.cashtag,
        initials: selectedContact.initials,
        bg: selectedContact.avatarBg,
        text: selectedContact.avatarText,
      };
    }
    const clean = customQuery.trim();
    const formattedTag = clean.startsWith('$') ? clean : `$${clean.replace(/\s+/g, '').toLowerCase()}`;
    const display = clean.replace(/^\$/, '') || 'Cash App User';
    return {
      name: display,
      cashtag: formattedTag,
      initials: display.slice(0, 2).toUpperCase(),
      bg: '#111111',
      text: '#FFFFFF',
    };
  };

  const triggerAction = (mode: 'pay' | 'request', skipMobilePrompt = false) => {
    setErrorMsg(null);
    if (amountUsd <= 0) {
      setErrorMsg('Enter an amount greater than $0.00');
      return;
    }
    if (mode === 'pay' && amountUsd > cashBalance) {
      setErrorMsg(`Insufficient Cash balance (${formatCurrency(cashBalance)} available)`);
      return;
    }

    // On narrow viewports, confirm recipient in a quick sheet if invoked from bottom buttons
    if (!skipMobilePrompt && window.innerWidth < 1024) {
      setMobileRecipientModal(mode);
      return;
    }

    const recipient = resolvedRecipient();
    if (!recipient.cashtag || recipient.cashtag === '$') {
      setErrorMsg('Select a person or enter a $cashtag');
      return;
    }

    onExecutePayment({
      mode,
      amountUsd,
      recipientName: recipient.name,
      cashtag: recipient.cashtag,
      note: note.trim(),
      avatarInitials: recipient.initials,
      avatarBg: recipient.bg,
      avatarText: recipient.text,
    });

    setConfirmation({
      mode,
      amountUsd,
      recipient: recipient.name,
    });
    setRawAmount('0');
    setNote('');
    setMobileRecipientModal(null);
  };

  const displayAmount = () => {
    if (currencyMode === 'BTC') {
      return `${rawAmount} BTC`;
    }
    const [intPart, decPart] = rawAmount.split('.');
    const formattedInt = (parseInt(intPart, 10) || 0).toLocaleString('en-US');
    return decPart !== undefined ? `$${formattedInt}.${decPart}` : `$${formattedInt}`;
  };

  return (
    <div className="bg-[#00D632] min-h-[calc(100vh-4rem)] text-white pb-24 md:pb-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Signature Cash App Green Keypad */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <div className="w-full max-w-[360px] flex items-center justify-between mb-4">
              <button
                type="button"
                onClick={onOpenQr}
                className="hidden lg:inline-flex min-h-[40px] px-3.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-[13px] font-bold items-center gap-1.5 transition-colors cursor-pointer"
              >
                <QrCode className="w-4 h-4" />
                <span>My QR</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCurrencyMode((m) => (m === 'USD' ? 'BTC' : 'USD'));
                  setRawAmount('0');
                }}
                className="mx-auto lg:mx-0 min-h-[36px] px-4 rounded-full bg-white/20 hover:bg-white/30 text-[13px] font-bold tracking-wide transition-colors cursor-pointer"
              >
                {currencyMode === 'USD' ? 'USD ▾' : 'BTC ▾'}
              </button>

              <span className="hidden lg:inline-block text-[13px] font-semibold text-white/85 tabular-nums">
                Bal {formatCurrency(cashBalance)}
              </span>
            </div>

            {/* Giant Crisp Cash Amount */}
            <div className="my-4 sm:my-6 text-center min-h-[84px] flex flex-col items-center justify-center">
              <p
                className={`font-extrabold tracking-tight tabular-nums leading-none transition-transform duration-100 ${
                  rawAmount.length > 6 ? 'text-[52px] sm:text-[60px]' : 'text-[64px] sm:text-[74px]'
                }`}
              >
                {displayAmount()}
              </p>
              {currencyMode === 'BTC' && numericValue > 0 && (
                <p className="mt-2 text-[14px] font-semibold text-white/85 tabular-nums">
                  ≈ {formatCurrency(amountUsd)} USD
                </p>
              )}
              {errorMsg && (
                <p className="mt-2.5 text-[13px] font-bold text-[#052E10] bg-white/90 px-3.5 py-1 rounded-full">
                  {errorMsg}
                </p>
              )}
            </div>

            {/* 4x3 Numeric Keypad */}
            <div className="w-full max-w-[330px] grid grid-cols-3 gap-y-2 gap-x-4 mt-2">
              {KEYPAD_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => appendDigit(key)}
                  aria-label={key === 'BACK' ? 'Backspace' : key}
                  className="h-16 rounded-2xl flex items-center justify-center text-[26px] font-bold text-white hover:bg-white/15 active:bg-white/25 active:scale-95 transition-all cursor-pointer select-none"
                >
                  {key === 'BACK' ? <Delete className="w-6 h-6" /> : key}
                </button>
              ))}
            </div>

            {/* Dual Action Buttons */}
            <div className="w-full max-w-[340px] grid grid-cols-2 gap-3.5 mt-6">
              <button
                type="button"
                onClick={() => triggerAction('request')}
                className="h-13 rounded-full bg-white/20 hover:bg-white/30 active:scale-[0.98] text-white font-extrabold text-[16px] transition-all cursor-pointer"
              >
                Request
              </button>
              <button
                type="button"
                onClick={() => triggerAction('pay')}
                className="h-13 rounded-full bg-white text-[#00A826] hover:bg-white/95 active:scale-[0.98] font-extrabold text-[16px] shadow-[0_6px_20px_rgba(0,0,0,0.12)] transition-all cursor-pointer"
              >
                Pay
              </button>
            </div>
          </div>

          {/* Right Column (Desktop): Recipient & Note Panel */}
          <div className="hidden lg:block lg:col-span-6">
            <div className="bg-white text-[#0A0A0A] rounded-[28px] p-7 shadow-[0_20px_50px_rgba(0,0,0,0.12)]">
              <h2 className="text-[18px] font-extrabold tracking-tight">Send or request</h2>
              <p className="text-[13px] text-[#6B7280] mt-0.5">
                Choose a contact or type any $cashtag, name, or phone number
              </p>

              {/* To Input */}
              <div className="mt-5">
                <label className="block text-[12px] font-bold text-[#6B7280] mb-1.5">To</label>
                <div className="relative">
                  <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={customQuery}
                    onChange={(e) => {
                      setCustomQuery(e.target.value);
                      if (e.target.value.trim()) setSelectedContact(null);
                    }}
                    placeholder="Name, $cashtag, phone, or email"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#F4F5F6] text-[14px] font-medium text-[#0A0A0A] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#00D632]"
                  />
                </div>
              </div>

              {/* Note Input */}
              <div className="mt-4">
                <label className="block text-[12px] font-bold text-[#6B7280] mb-1.5">For</label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Dinner, coffee, rent..."
                  className="w-full h-11 px-4 rounded-xl bg-[#F4F5F6] text-[14px] font-medium text-[#0A0A0A] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#00D632]"
                />
              </div>

              {/* Suggested Contacts */}
              <div className="mt-6">
                <p className="text-[12px] font-bold text-[#6B7280] mb-2.5">Suggested</p>
                <div className="space-y-1 max-h-[260px] overflow-y-auto pr-1">
                  {filteredContacts.map((contact) => {
                    const active = selectedContact?.id === contact.id;
                    return (
                      <button
                        key={contact.id}
                        type="button"
                        onClick={() => {
                          setSelectedContact(contact);
                          setCustomQuery('');
                        }}
                        className={`w-full px-3 py-2.5 rounded-2xl flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                          active ? 'bg-[#EBFDF0]' : 'hover:bg-[#F6F7F8]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-bold shrink-0"
                            style={{ backgroundColor: contact.avatarBg, color: contact.avatarText }}
                          >
                            {contact.initials}
                          </span>
                          <div className="text-left min-w-0">
                            <p className="text-[14px] font-bold text-[#0A0A0A] truncate">
                              {contact.name}
                            </p>
                            <p className="text-[12px] text-[#6B7280] truncate">{contact.cashtag}</p>
                          </div>
                        </div>
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center border transition-colors ${
                            active
                              ? 'bg-[#00D632] border-[#00D632] text-white'
                              : 'border-[#D1D5DB]'
                          }`}
                        >
                          {active && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Recipient Bottom Sheet */}
      {mobileRecipientModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end lg:hidden"
          onClick={() => setMobileRecipientModal(null)}
        >
          <div
            className="w-full bg-white text-[#0A0A0A] rounded-t-[28px] p-5 pb-8 animate-subtle-pop max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-[#E5E7EB] rounded-full mx-auto mb-4" />
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[18px] font-extrabold">
                {mobileRecipientModal === 'pay' ? 'Pay' : 'Request'}{' '}
                <span className="tabular-nums">{formatCurrency(amountUsd)}</span>
              </h3>
              <button
                type="button"
                onClick={() => setMobileRecipientModal(null)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-black/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <input
                type="text"
                value={customQuery}
                onChange={(e) => {
                  setCustomQuery(e.target.value);
                  if (e.target.value.trim()) setSelectedContact(null);
                }}
                placeholder="To: Name or $cashtag"
                className="w-full h-11 px-4 rounded-xl bg-[#F4F5F6] text-[14px] font-medium focus:outline-none focus:ring-2 focus:ring-[#00D632]"
              />
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="For: Dinner, rideshare, coffee..."
                className="w-full h-11 px-4 rounded-xl bg-[#F4F5F6] text-[14px] font-medium focus:outline-none focus:ring-2 focus:ring-[#00D632]"
              />
            </div>

            <div className="mt-4 space-y-1 max-h-52 overflow-y-auto">
              {filteredContacts.map((contact) => {
                const active = selectedContact?.id === contact.id;
                return (
                  <button
                    key={contact.id}
                    type="button"
                    onClick={() => {
                      setSelectedContact(contact);
                      setCustomQuery('');
                    }}
                    className={`w-full px-3 py-2.5 rounded-2xl flex items-center justify-between ${
                      active ? 'bg-[#EBFDF0]' : 'hover:bg-[#F6F7F8]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="w-9 h-9 rounded-full flex items-center justify-center text-[12px] font-bold"
                        style={{ backgroundColor: contact.avatarBg, color: contact.avatarText }}
                      >
                        {contact.initials}
                      </span>
                      <div className="text-left">
                        <p className="text-[14px] font-bold">{contact.name}</p>
                        <p className="text-[12px] text-[#6B7280]">{contact.cashtag}</p>
                      </div>
                    </div>
                    {active && <Check className="w-4 h-4 text-[#00A826]" />}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => triggerAction(mobileRecipientModal, true)}
              className="mt-5 w-full h-12 rounded-full bg-[#00D632] text-white font-extrabold text-[15px]"
            >
              Confirm {mobileRecipientModal === 'pay' ? 'Pay' : 'Request'} {formatCurrency(amountUsd)}
            </button>
          </div>
        </div>
      )}

      {/* Instant Payment Confirmation Modal */}
      {confirmation && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setConfirmation(null)}
        >
          <div
            className="bg-white text-[#0A0A0A] w-full max-w-sm rounded-[28px] p-7 text-center animate-subtle-pop shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-14 h-14 rounded-full bg-[#00D632] text-white flex items-center justify-center mx-auto">
              <Check className="w-7 h-7 stroke-[3]" />
            </div>
            <h3 className="mt-4 text-[22px] font-extrabold tracking-tight tabular-nums">
              {confirmation.mode === 'pay' ? 'You sent' : 'You requested'}{' '}
              {formatCurrency(confirmation.amountUsd)}
            </h3>
            <p className="mt-1 text-[14px] text-[#6B7280]">
              {confirmation.mode === 'pay' ? 'to' : 'from'} {confirmation.recipient}
            </p>
            <button
              type="button"
              onClick={() => setConfirmation(null)}
              className="mt-6 w-full h-12 rounded-full bg-[#00D632] hover:bg-[#00C22D] text-white font-extrabold text-[15px] cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
