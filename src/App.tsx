import React, { useState } from 'react';
import { ActivityView } from './components/ActivityView';
import { BottomNav } from './components/BottomNav';
import { CardView } from './components/CardView';
import { InvestingView } from './components/InvestingView';
import {
  ProfileQrModal,
  SavingsModal,
  TransactionReceiptModal,
  TransferCashModal,
} from './components/Modals';
import { MoneyView } from './components/MoneyView';
import { PayView } from './components/PayView';
import { TopBar } from './components/TopBar';
import {
  BITCOIN_DATA,
  INITIAL_STOCKS,
  INITIAL_TRANSACTIONS,
  USER_PROFILE,
} from './data/mockCashData';
import { AppTab, CardFinish, StockAsset, Transaction } from './types/cashapp';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('money');
  const [investingInitialSection, setInvestingInitialSection] = useState<'stocks' | 'bitcoin'>(
    'stocks'
  );

  // Core Cash App financial state
  const [cashBalance, setCashBalance] = useState<number>(4285.5);
  const [savingsBalance, setSavingsBalance] = useState<number>(1850.0);
  const [btcHoldings, setBtcHoldings] = useState<number>(0.0131);
  const [stocks, setStocks] = useState<StockAsset[]>(INITIAL_STOCKS);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);

  // Cash Card state
  const [cardFinish, setCardFinish] = useState<CardFinish>('matte-black');
  const [cardLocked, setCardLocked] = useState<boolean>(false);
  const [activeBoostId, setActiveBoostId] = useState<string | null>('b-coffee');
  const [showSignature, setShowSignature] = useState<boolean>(true);

  // Modals
  const [transferModal, setTransferModal] = useState<'add' | 'out' | null>(null);
  const [savingsModalOpen, setSavingsModalOpen] = useState<boolean>(false);
  const [profileQrOpen, setProfileQrOpen] = useState<boolean>(false);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  const stocksValue = stocks.reduce((acc, s) => acc + s.sharesOwned * s.price, 0);
  const pendingCount = transactions.filter(
    (t) => t.type === 'request_received' && t.status === 'pending'
  ).length;

  const nextId = () => `TXN-${Math.floor(894200 + Math.random() * 90000)}`;

  const handleNavigateTab = (tab: AppTab, subSection?: 'stocks' | 'bitcoin') => {
    if (subSection) setInvestingInitialSection(subSection);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleExecutePayment = (params: {
    mode: 'pay' | 'request';
    amountUsd: number;
    recipientName: string;
    cashtag: string;
    note: string;
    avatarInitials: string;
    avatarBg: string;
    avatarText: string;
  }) => {
    if (params.mode === 'pay') {
      setCashBalance((b) => Math.max(0, b - params.amountUsd));
    }
    const newTx: Transaction = {
      id: nextId(),
      type: params.mode === 'pay' ? 'sent' : 'request_sent',
      status: params.mode === 'pay' ? 'completed' : 'pending',
      title: params.recipientName,
      subtitle: params.mode === 'pay' ? 'Payment sent' : 'Request sent',
      cashtag: params.cashtag,
      note: params.note || undefined,
      amount: params.mode === 'pay' ? -params.amountUsd : params.amountUsd,
      timestamp: 'Today · Just now',
      group: 'Today',
      paymentSource: params.mode === 'pay' ? 'Cash Balance' : 'Pending Request',
      avatarInitials: params.avatarInitials,
      avatarBg: params.avatarBg,
      avatarText: params.avatarText,
    };
    setTransactions((prev) => [newTx, ...prev]);
  };

  const handleTransferCash = (amount: number, speed: 'standard' | 'instant') => {
    if (transferModal === 'add') {
      setCashBalance((b) => b + amount);
      setTransactions((prev) => [
        {
          id: nextId(),
          type: 'add_cash',
          status: 'completed',
          title: 'Add Cash',
          subtitle: 'Chase Checking ·· 3812',
          amount,
          timestamp: 'Today · Just now',
          group: 'Today',
          paymentSource: 'Linked Bank ·· 3812',
          avatarInitials: 'AC',
          avatarBg: '#00D632',
          avatarText: '#FFFFFF',
        },
        ...prev,
      ]);
    } else if (transferModal === 'out') {
      setCashBalance((b) => Math.max(0, b - amount));
      setTransactions((prev) => [
        {
          id: nextId(),
          type: 'cash_out',
          status: 'completed',
          title: 'Cash Out',
          subtitle:
            speed === 'instant'
              ? 'Instant to Chase ·· 3812'
              : 'Standard to Chase ·· 3812',
          amount: -amount,
          timestamp: 'Today · Just now',
          group: 'Today',
          paymentSource: 'Cash Balance',
          avatarInitials: 'CO',
          avatarBg: '#111111',
          avatarText: '#FFFFFF',
        },
        ...prev,
      ]);
    }
  };

  const handleSavingsTransfer = (direction: 'to_savings' | 'to_cash', amount: number) => {
    if (direction === 'to_savings') {
      setCashBalance((b) => Math.max(0, b - amount));
      setSavingsBalance((s) => s + amount);
    } else {
      setSavingsBalance((s) => Math.max(0, s - amount));
      setCashBalance((b) => b + amount);
    }
    setTransactions((prev) => [
      {
        id: nextId(),
        type: 'savings_transfer',
        status: 'completed',
        title: 'Savings',
        subtitle:
          direction === 'to_savings' ? 'Moved to Savings' : 'Withdrawn from Savings',
        amount: direction === 'to_savings' ? -amount : amount,
        timestamp: 'Today · Just now',
        group: 'Today',
        paymentSource: 'Cash Balance',
        avatarInitials: 'SV',
        avatarBg: '#16A34A',
        avatarText: '#FFFFFF',
      },
      ...prev,
    ]);
  };

  const handleTradeStock = (symbol: string, side: 'buy' | 'sell', usdAmount: number) => {
    const target = stocks.find((s) => s.symbol === symbol);
    if (!target) return;
    const deltaShares = usdAmount / target.price;

    setStocks((prev) =>
      prev.map((s) =>
        s.symbol === symbol
          ? {
              ...s,
              sharesOwned:
                side === 'buy'
                  ? s.sharesOwned + deltaShares
                  : Math.max(0, s.sharesOwned - deltaShares),
            }
          : s
      )
    );
    setCashBalance((b) => (side === 'buy' ? Math.max(0, b - usdAmount) : b + usdAmount));
    setTransactions((prev) => [
      {
        id: nextId(),
        type: side === 'buy' ? 'stock_buy' : 'stock_sell',
        status: 'completed',
        title: target.name,
        subtitle: `${side === 'buy' ? 'Bought' : 'Sold'} ${deltaShares.toFixed(3)} ${symbol}`,
        amount: side === 'buy' ? -usdAmount : usdAmount,
        timestamp: 'Today · Just now',
        group: 'Today',
        paymentSource: 'Cash Balance',
        avatarInitials: symbol.slice(0, 2),
        avatarBg: target.accentBg,
        avatarText: target.accentText,
      },
      ...prev,
    ]);
  };

  const handleTradeBtc = (side: 'buy' | 'sell', usdAmount: number) => {
    const deltaBtc = usdAmount / BITCOIN_DATA.price;
    setBtcHoldings((h) =>
      side === 'buy' ? h + deltaBtc : Math.max(0, h - deltaBtc)
    );
    setCashBalance((b) => (side === 'buy' ? Math.max(0, b - usdAmount) : b + usdAmount));
    setTransactions((prev) => [
      {
        id: nextId(),
        type: side === 'buy' ? 'btc_buy' : 'btc_sell',
        status: 'completed',
        title: 'Bitcoin',
        subtitle: `${side === 'buy' ? 'Purchased' : 'Sold'} ${deltaBtc.toFixed(5)} BTC`,
        amount: side === 'buy' ? -usdAmount : usdAmount,
        timestamp: 'Today · Just now',
        group: 'Today',
        paymentSource: 'Cash Balance',
        avatarInitials: '₿',
        avatarBg: '#0EA5E9',
        avatarText: '#FFFFFF',
      },
      ...prev,
    ]);
  };

  const handleFulfillRequest = (txId: string) => {
    const req = transactions.find((t) => t.id === txId);
    if (!req || req.status !== 'pending') return;
    const cost = Math.abs(req.amount);
    if (cost > cashBalance) return;
    setCashBalance((b) => Math.max(0, b - cost));
    setTransactions((prev) =>
      prev.map((t) =>
        t.id === txId
          ? {
              ...t,
              status: 'completed',
              subtitle: 'Request paid',
              paymentSource: 'Cash Balance',
            }
          : t
      )
    );
  };

  const handleDeclineRequest = (txId: string) => {
    setTransactions((prev) =>
      prev.map((t) =>
        t.id === txId
          ? {
              ...t,
              status: 'declined',
              subtitle: 'Request declined',
            }
          : t
      )
    );
  };

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-150 ${
        activeTab === 'pay' ? 'bg-[#00D632]' : 'bg-[#F6F7F8]'
      }`}
    >
      <TopBar
        activeTab={activeTab}
        onSelectTab={(tab) => handleNavigateTab(tab)}
        cashtag={USER_PROFILE.cashtag}
        onOpenProfile={() => setProfileQrOpen(true)}
        onOpenQr={() => setProfileQrOpen(true)}
      />

      <main className="flex-1 pb-20 md:pb-10">
        {activeTab === 'money' && (
          <MoneyView
            cashBalance={cashBalance}
            savingsBalance={savingsBalance}
            btcHoldings={btcHoldings}
            btcPrice={BITCOIN_DATA.price}
            stocksValue={stocksValue}
            routingNumber={USER_PROFILE.routingNumber}
            accountNumber={USER_PROFILE.accountNumber}
            recentTransactions={transactions}
            onOpenAddCash={() => setTransferModal('add')}
            onOpenCashOut={() => setTransferModal('out')}
            onOpenSavingsModal={() => setSavingsModalOpen(true)}
            onNavigateTab={handleNavigateTab}
            onSelectTransaction={(tx) => setSelectedTx(tx)}
          />
        )}

        {activeTab === 'card' && (
          <CardView
            cardFinish={cardFinish}
            onChangeCardFinish={setCardFinish}
            cardLocked={cardLocked}
            onToggleCardLock={() => setCardLocked((l) => !l)}
            activeBoostId={activeBoostId}
            onSelectBoost={(id) =>
              setActiveBoostId((prev) => (prev === id ? null : id))
            }
            showSignature={showSignature}
            onToggleSignature={() => setShowSignature((s) => !s)}
          />
        )}

        {activeTab === 'pay' && (
          <PayView
            cashBalance={cashBalance}
            btcPrice={BITCOIN_DATA.price}
            onExecutePayment={handleExecutePayment}
            onOpenQr={() => setProfileQrOpen(true)}
          />
        )}

        {activeTab === 'investing' && (
          <InvestingView
            key={investingInitialSection}
            initialSection={investingInitialSection}
            cashBalance={cashBalance}
            stocks={stocks}
            btcHoldings={btcHoldings}
            onTradeStock={handleTradeStock}
            onTradeBtc={handleTradeBtc}
          />
        )}

        {activeTab === 'activity' && (
          <ActivityView
            transactions={transactions}
            onSelectTransaction={(tx) => setSelectedTx(tx)}
            onFulfillRequest={handleFulfillRequest}
            onDeclineRequest={handleDeclineRequest}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={(tab) => handleNavigateTab(tab)}
        pendingCount={pendingCount}
      />

      {transferModal && (
        <TransferCashModal
          mode={transferModal}
          cashBalance={cashBalance}
          onClose={() => setTransferModal(null)}
          onConfirm={handleTransferCash}
        />
      )}

      {savingsModalOpen && (
        <SavingsModal
          cashBalance={cashBalance}
          savingsBalance={savingsBalance}
          onClose={() => setSavingsModalOpen(false)}
          onTransfer={handleSavingsTransfer}
        />
      )}

      {profileQrOpen && <ProfileQrModal onClose={() => setProfileQrOpen(false)} />}

      {selectedTx && (
        <TransactionReceiptModal
          tx={selectedTx}
          onClose={() => setSelectedTx(null)}
          onFulfillRequest={handleFulfillRequest}
          onDeclineRequest={handleDeclineRequest}
        />
      )}
    </div>
  );
}
