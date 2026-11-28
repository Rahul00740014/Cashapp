import React, { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Bitcoin, Search, TrendingDown, TrendingUp, X } from 'lucide-react';
import { BITCOIN_DATA } from '../data/mockCashData';
import { StockAsset, Timeframe } from '../types/cashapp';
import { formatCurrency } from './CashAppLogo';

interface InvestingViewProps {
  initialSection?: 'stocks' | 'bitcoin';
  cashBalance: number;
  stocks: StockAsset[];
  btcHoldings: number;
  onTradeStock: (symbol: string, side: 'buy' | 'sell', usdAmount: number) => void;
  onTradeBtc: (side: 'buy' | 'sell', usdAmount: number) => void;
}

const TIMEFRAMES: Timeframe[] = ['1D', '1W', '1M', '1Y', 'ALL'];

function SparkChart({
  points,
  color,
  height = 170,
}: {
  points: number[];
  color: string;
  height?: number;
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const width = 560;
  const pad = 12;

  const { linePath, areaPath, coords } = useMemo(() => {
    const min = Math.min(...points);
    const max = Math.max(...points);
    const span = max - min || 1;
    const pts = points.map((val, idx) => {
      const x = pad + (idx / Math.max(1, points.length - 1)) * (width - pad * 2);
      const y = pad + (1 - (val - min) / span) * (height - pad * 2);
      return { x, y, val };
    });
    const line = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
    const area = `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${height} L ${pts[0].x.toFixed(1)} ${height} Z`;
    return { linePath: line, areaPath: area, coords: pts };
  }, [points, height]);

  const activePoint = hoverIdx !== null ? coords[hoverIdx] : null;

  return (
    <div className="relative select-none">
      {activePoint && (
        <div className="absolute top-0 right-0 text-[12px] font-bold text-[#0A0A0A] tabular-nums bg-[#F4F5F6] px-2.5 py-1 rounded-lg">
          {formatCurrency(activePoint.val)}
        </div>
      )}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id={`grad-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.18" />
            <stop offset="100%" stopColor={color} stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill={`url(#grad-${color.replace('#', '')})`} />
        <path
          d={linePath}
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {coords.map((p, idx) => (
          <g key={idx}>
            <rect
              x={p.x - width / coords.length / 2}
              y={0}
              width={width / coords.length}
              height={height}
              fill="transparent"
              onMouseEnter={() => setHoverIdx(idx)}
            />
            {hoverIdx === idx && (
              <>
                <line
                  x1={p.x}
                  y1={0}
                  x2={p.x}
                  y2={height}
                  stroke={color}
                  strokeOpacity="0.3"
                  strokeDasharray="3 3"
                />
                <circle cx={p.x} cy={p.y} r="5" fill={color} stroke="white" strokeWidth="2.5" />
              </>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

export function InvestingView({
  initialSection = 'stocks',
  cashBalance,
  stocks,
  btcHoldings,
  onTradeStock,
  onTradeBtc,
}: InvestingViewProps) {
  const [section, setSection] = useState<'stocks' | 'bitcoin'>(initialSection);
  const [timeframe, setTimeframe] = useState<Timeframe>('1D');
  const [query, setQuery] = useState('');
  const [selectedSymbol, setSelectedSymbol] = useState<string>(stocks[0]?.symbol || 'AAPL');
  const [tradeModal, setTradeModal] = useState<{
    assetType: 'stock' | 'btc';
    symbol: string;
    name: string;
    price: number;
    maxSellUsd: number;
    side: 'buy' | 'sell';
  } | null>(null);
  const [tradeAmountStr, setTradeAmountStr] = useState('50');
  const [tradeError, setTradeError] = useState<string | null>(null);

  const totalStocksValue = stocks.reduce((acc, s) => acc + s.sharesOwned * s.price, 0);
  const btcValue = btcHoldings * BITCOIN_DATA.price;

  const activeStock = stocks.find((s) => s.symbol === selectedSymbol) || stocks[0];

  const filteredStocks = stocks.filter((s) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q);
  });

  const openStockTrade = (stock: StockAsset, side: 'buy' | 'sell') => {
    setTradeError(null);
    setTradeAmountStr('50');
    setTradeModal({
      assetType: 'stock',
      symbol: stock.symbol,
      name: stock.name,
      price: stock.price,
      maxSellUsd: stock.sharesOwned * stock.price,
      side,
    });
  };

  const openBtcTrade = (side: 'buy' | 'sell') => {
    setTradeError(null);
    setTradeAmountStr('50');
    setTradeModal({
      assetType: 'btc',
      symbol: 'BTC',
      name: 'Bitcoin',
      price: BITCOIN_DATA.price,
      maxSellUsd: btcValue,
      side,
    });
  };

  const submitTrade = () => {
    if (!tradeModal) return;
    const usd = parseFloat(tradeAmountStr) || 0;
    if (usd < 1) {
      setTradeError('Minimum order is $1.00');
      return;
    }
    if (tradeModal.side === 'buy' && usd > cashBalance) {
      setTradeError(`Insufficient Cash balance (${formatCurrency(cashBalance)})`);
      return;
    }
    if (tradeModal.side === 'sell' && usd > tradeModal.maxSellUsd + 0.01) {
      setTradeError(`Max sellable value is ${formatCurrency(tradeModal.maxSellUsd)}`);
      return;
    }

    if (tradeModal.assetType === 'stock') {
      onTradeStock(tradeModal.symbol, tradeModal.side, usd);
    } else {
      onTradeBtc(tradeModal.side, usd);
    }
    setTradeModal(null);
  };

  const isStocksPositive =
    section === 'stocks'
      ? activeStock.changePct[timeframe] >= 0
      : BITCOIN_DATA.changePct[timeframe] >= 0;
  const chartColor = section === 'bitcoin' ? '#0EA5E9' : isStocksPositive ? '#00D632' : '#EF4444';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      {/* Top Segmented Toggle: Stocks | Bitcoin */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="inline-flex p-1 bg-[#EAECEF] rounded-full">
          <button
            type="button"
            onClick={() => setSection('stocks')}
            className={`h-10 px-6 rounded-full text-[14px] font-bold transition-all cursor-pointer ${
              section === 'stocks'
                ? 'bg-white text-[#0A0A0A] shadow-xs'
                : 'text-[#6B7280] hover:text-[#0A0A0A]'
            }`}
          >
            Stocks
          </button>
          <button
            type="button"
            onClick={() => setSection('bitcoin')}
            className={`h-10 px-6 rounded-full text-[14px] font-bold transition-all cursor-pointer ${
              section === 'bitcoin'
                ? 'bg-white text-[#0A0A0A] shadow-xs'
                : 'text-[#6B7280] hover:text-[#0A0A0A]'
            }`}
          >
            Bitcoin
          </button>
        </div>

        <p className="text-[13px] font-semibold text-[#6B7280] tabular-nums">
          Cash available · <span className="text-[#0A0A0A] font-bold">{formatCurrency(cashBalance)}</span>
        </p>
      </div>

      {section === 'stocks' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Selected Stock / Portfolio Chart */}
          <div className="lg:col-span-7 space-y-6">
            <section className="bg-white rounded-[28px] p-6 sm:p-8 border border-black/[0.04] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[13px] font-bold text-[#6B7280]">
                    Your Stock Portfolio · {formatCurrency(totalStocksValue)}
                  </p>
                  <div className="mt-2 flex items-center gap-3">
                    <span
                      className="w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-bold"
                      style={{
                        backgroundColor: activeStock.accentBg,
                        color: activeStock.accentText,
                      }}
                    >
                      {activeStock.symbol.slice(0, 2)}
                    </span>
                    <div>
                      <h1 className="text-[22px] font-extrabold text-[#0A0A0A] leading-tight">
                        {activeStock.name} ({activeStock.symbol})
                      </h1>
                      <p className="text-[12px] text-[#6B7280] tabular-nums">
                        {activeStock.sharesOwned > 0
                          ? `You own ${activeStock.sharesOwned.toFixed(3)} shares (${formatCurrency(
                              activeStock.sharesOwned * activeStock.price
                            )})`
                          : 'Fractional shares from $1'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-[30px] font-extrabold text-[#0A0A0A] tabular-nums leading-none">
                    {formatCurrency(activeStock.price)}
                  </p>
                  <p
                    className={`mt-1 text-[13px] font-bold tabular-nums inline-flex items-center gap-1 ${
                      activeStock.changePct[timeframe] >= 0 ? 'text-[#00A826]' : 'text-[#DC2626]'
                    }`}
                  >
                    {activeStock.changePct[timeframe] >= 0 ? (
                      <TrendingUp className="w-3.5 h-3.5" />
                    ) : (
                      <TrendingDown className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {activeStock.changePct[timeframe] >= 0 ? '+' : ''}
                      {activeStock.changePct[timeframe]}% ({timeframe})
                    </span>
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <SparkChart points={activeStock.series[timeframe]} color={chartColor} />
              </div>

              {/* Timeframe Switcher */}
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-black/[0.05] pt-4">
                <div className="flex items-center gap-1.5">
                  {TIMEFRAMES.map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => setTimeframe(tf)}
                      className={`min-h-[36px] px-3 rounded-full text-[12px] font-bold transition-colors cursor-pointer ${
                        timeframe === tf
                          ? 'bg-[#0A0A0A] text-white'
                          : 'text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#0A0A0A]'
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  {activeStock.sharesOwned > 0 && (
                    <button
                      type="button"
                      onClick={() => openStockTrade(activeStock, 'sell')}
                      className="h-10 px-5 rounded-full bg-[#F2F3F5] hover:bg-[#E5E7EB] text-[#0A0A0A] text-[14px] font-bold cursor-pointer"
                    >
                      Sell
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openStockTrade(activeStock, 'buy')}
                    className="h-10 px-6 rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[14px] font-bold cursor-pointer"
                  >
                    Buy
                  </button>
                </div>
              </div>
            </section>
          </div>

          {/* Right: Search & Holdings / Discover */}
          <div className="lg:col-span-5">
            <section className="bg-white rounded-[28px] p-6 border border-black/[0.04] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <div className="relative">
                <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search companies or tickers"
                  className="w-full h-11 pl-10 pr-4 rounded-full bg-[#F4F5F6] text-[14px] font-medium text-[#0A0A0A] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
                />
              </div>

              <div className="mt-5 divide-y divide-black/[0.05]">
                {filteredStocks.map((stock) => {
                  const selected = stock.symbol === activeStock.symbol;
                  const pos = stock.changePct['1D'] >= 0;
                  return (
                    <button
                      key={stock.symbol}
                      type="button"
                      onClick={() => setSelectedSymbol(stock.symbol)}
                      className={`w-full py-3.5 px-2.5 -mx-2.5 rounded-2xl flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        selected ? 'bg-[#F5F3FF]' : 'hover:bg-[#F9FAFB]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="w-10 h-10 rounded-full flex items-center justify-center text-[12px] font-bold shrink-0"
                          style={{ backgroundColor: stock.accentBg, color: stock.accentText }}
                        >
                          {stock.symbol}
                        </span>
                        <div className="text-left min-w-0">
                          <p className="text-[14px] font-bold text-[#0A0A0A] truncate">
                            {stock.name}
                          </p>
                          <p className="text-[12px] text-[#6B7280] tabular-nums">
                            {stock.sharesOwned > 0
                              ? `${stock.sharesOwned.toFixed(2)} shares`
                              : stock.symbol}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-[14px] font-bold text-[#0A0A0A] tabular-nums">
                          {formatCurrency(stock.price)}
                        </p>
                        <p
                          className={`text-[12px] font-semibold tabular-nums ${
                            pos ? 'text-[#00A826]' : 'text-[#DC2626]'
                          }`}
                        >
                          {pos ? '+' : ''}
                          {stock.changePct['1D']}%
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      ) : (
        /* Bitcoin Investing Section */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8">
            <section className="bg-white rounded-[28px] p-6 sm:p-8 border border-black/[0.04] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <span className="w-12 h-12 rounded-full bg-[#0EA5E9] text-white flex items-center justify-center">
                    <Bitcoin className="w-6 h-6" />
                  </span>
                  <div>
                    <h1 className="text-[24px] font-extrabold text-[#0A0A0A] tracking-tight">
                      Bitcoin
                    </h1>
                    <p className="text-[13px] text-[#6B7280] tabular-nums">
                      Your balance · {btcHoldings.toFixed(5)} BTC ({formatCurrency(btcValue)})
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-[32px] font-extrabold text-[#0A0A0A] tabular-nums leading-none">
                    {formatCurrency(BITCOIN_DATA.price)}
                  </p>
                  <p className="mt-1 text-[13px] font-bold text-[#00A826] tabular-nums">
                    +{BITCOIN_DATA.changePct[timeframe]}% ({timeframe})
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <SparkChart points={BITCOIN_DATA.series[timeframe]} color="#0EA5E9" height={190} />
              </div>

              <div className="mt-4 pt-4 border-t border-black/[0.05] flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-1.5">
                  {TIMEFRAMES.map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => setTimeframe(tf)}
                      className={`min-h-[36px] px-3 rounded-full text-[12px] font-bold transition-colors cursor-pointer ${
                        timeframe === tf
                          ? 'bg-[#0A0A0A] text-white'
                          : 'text-[#6B7280] hover:bg-[#F3F4F6]'
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2.5">
                  {btcHoldings > 0 && (
                    <button
                      type="button"
                      onClick={() => openBtcTrade('sell')}
                      className="h-11 px-6 rounded-full bg-[#F2F3F5] hover:bg-[#E5E7EB] text-[#0A0A0A] font-bold text-[14px] cursor-pointer"
                    >
                      Sell
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openBtcTrade('buy')}
                    className="h-11 px-7 rounded-full bg-[#0EA5E9] hover:bg-[#0284C7] text-white font-bold text-[14px] cursor-pointer"
                  >
                    Buy Bitcoin
                  </button>
                </div>
              </div>
            </section>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <section className="bg-white rounded-[28px] p-6 border border-black/[0.04] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <h2 className="text-[16px] font-bold text-[#0A0A0A]">Your Bitcoin position</h2>
              <div className="mt-4 space-y-3 text-[14px]">
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Market value</span>
                  <span className="font-bold text-[#0A0A0A] tabular-nums">
                    {formatCurrency(btcValue)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Amount held</span>
                  <span className="font-mono font-semibold text-[#0A0A0A] tabular-nums">
                    {btcHoldings.toFixed(6)} BTC
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Lightning transfers</span>
                  <span className="font-semibold text-[#00A826]">Enabled</span>
                </div>
              </div>
              <div className="mt-5 pt-4 border-t border-black/[0.05] grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => openBtcTrade('buy')}
                  className="h-10 rounded-full bg-[#F2F3F5] hover:bg-[#E5E7EB] text-[13px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ArrowDownLeft className="w-4 h-4" />
                  <span>Buy</span>
                </button>
                <button
                  type="button"
                  onClick={() => openBtcTrade('sell')}
                  className="h-10 rounded-full bg-[#F2F3F5] hover:bg-[#E5E7EB] text-[13px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ArrowUpRight className="w-4 h-4" />
                  <span>Sell</span>
                </button>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* Buy / Sell Modal */}
      {tradeModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setTradeModal(null)}
        >
          <div
            className="bg-white w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] p-6 animate-subtle-pop shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[19px] font-extrabold text-[#0A0A0A]">
                {tradeModal.side === 'buy' ? 'Buy' : 'Sell'} {tradeModal.name}
              </h3>
              <button
                type="button"
                onClick={() => setTradeModal(null)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-black/5 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-[13px] text-[#6B7280] mt-1 tabular-nums">
              Current price · {formatCurrency(tradeModal.price)}
            </p>

            <div className="mt-5">
              <label className="block text-[12px] font-bold text-[#6B7280] mb-1.5">
                Amount (USD)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[22px] font-extrabold text-[#0A0A0A]">
                  $
                </span>
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={tradeAmountStr}
                  onChange={(e) => {
                    setTradeAmountStr(e.target.value);
                    setTradeError(null);
                  }}
                  className="w-full h-14 pl-9 pr-4 rounded-2xl bg-[#F4F5F6] text-[24px] font-extrabold text-[#0A0A0A] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#00D632]"
                />
              </div>
              <p className="mt-2 text-[12px] text-[#6B7280] tabular-nums">
                Estimated quantity:{' '}
                <span className="font-semibold text-[#0A0A0A]">
                  {((parseFloat(tradeAmountStr) || 0) / tradeModal.price).toFixed(
                    tradeModal.assetType === 'btc' ? 6 : 4
                  )}{' '}
                  {tradeModal.symbol}
                </span>
              </p>
            </div>

            <div className="mt-4 flex items-center gap-2">
              {['10', '25', '50', '100'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setTradeAmountStr(preset);
                    setTradeError(null);
                  }}
                  className="flex-1 h-9 rounded-full bg-[#F2F3F5] hover:bg-[#E5E7EB] text-[13px] font-bold tabular-nums cursor-pointer"
                >
                  ${preset}
                </button>
              ))}
            </div>

            {tradeError && (
              <p className="mt-3 text-[13px] font-semibold text-[#DC2626]">{tradeError}</p>
            )}

            <button
              type="button"
              onClick={submitTrade}
              className="mt-6 w-full h-12 rounded-full bg-[#00D632] hover:bg-[#00C22D] text-white font-extrabold text-[15px] cursor-pointer"
            >
              Confirm {tradeModal.side === 'buy' ? 'Purchase' : 'Sale'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
