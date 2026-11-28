export type AppTab = 'money' | 'card' | 'pay' | 'investing' | 'activity';

export type CardFinish = 'matte-black' | 'glow' | 'iridescent' | 'cash-green' | 'clean-white';

export type TransactionType =
  | 'sent'
  | 'received'
  | 'request_received'
  | 'request_sent'
  | 'card_purchase'
  | 'add_cash'
  | 'cash_out'
  | 'stock_buy'
  | 'stock_sell'
  | 'btc_buy'
  | 'btc_sell'
  | 'savings_transfer';

export type TransactionStatus = 'completed' | 'pending' | 'declined';

export interface Contact {
  id: string;
  name: string;
  cashtag: string;
  initials: string;
  avatarBg: string;
  avatarText: string;
  verified?: boolean;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  status: TransactionStatus;
  title: string;
  subtitle: string;
  cashtag?: string;
  note?: string;
  amount: number; // positive for incoming/credits, negative for outgoing/debits
  timestamp: string;
  group: 'Today' | 'Yesterday' | 'This Week' | 'Earlier';
  paymentSource: string;
  avatarInitials: string;
  avatarBg: string;
  avatarText: string;
  boostApplied?: string;
}

export interface BoostOffer {
  id: string;
  merchant: string;
  offer: string;
  detail: string;
  category: string;
  accentBg: string;
  accentText: string;
  monogram: string;
}

export type Timeframe = '1D' | '1W' | '1M' | '1Y' | 'ALL';

export interface StockAsset {
  symbol: string;
  name: string;
  price: number;
  changePct: Record<Timeframe, number>;
  sharesOwned: number;
  accentBg: string;
  accentText: string;
  series: Record<Timeframe, number[]>;
}
