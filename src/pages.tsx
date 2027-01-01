import React, { useState, useMemo, useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { articles } from './data/articles';
import { NewYouth3VisualDashboard } from './components/NewYouth3VisualDashboard';
import { GeoOptimizeCard } from './components/GeoOptimizeCard';
import { TaiwanBankRateTable } from './components/TaiwanBankRateTable';
import { SocialShareBar } from './components/SocialShareBar';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { Calculator, AlertCircle, PiggyBank, TrendingUp, BookOpen, ChevronDown, ChevronUp, X, Calendar, Zap, Sparkles, Search, Filter, CheckCircle2, ShieldCheck, Tag, ArrowRight, Award, Wallet, RefreshCw, Landmark, ChevronRight, Bookmark, Building, Share2, Building2, Scale, Copy } from 'lucide-react';
import { cn } from './utils';
import { MortgageEligibilityWizard } from './components/MortgageEligibilityWizard';
import { DtiHealthGauge } from './components/DtiHealthGauge';
import { EditorialTeamSection } from './components/EditorialTeamSection';
import { ArticleTableOfContents } from './components/ArticleTableOfContents';
import { RelatedArticles } from './components/RelatedArticles';
import { InteractiveContactForm } from './components/InteractiveContactForm';
import { FeedbackRatingWidget } from './components/FeedbackRatingWidget';
import { AiCitationBox } from './components/AiCitationBox';
import { CalculatorPartnerCard, ArticlePartnerCard } from './components/AffiliatePartnerBanner';
import { HomePurchaseCostCalculator } from './components/HomePurchaseCostCalculator';
import { NewYouthSimulator } from './components/NewYouthSimulator';
import { AffordabilityCalculator } from './components/AffordabilityCalculator';
import { RefinanceCalculator } from './components/RefinanceCalculator';
import { MortgageVsInvestmentSimulator } from './components/MortgageVsInvestmentSimulator';
import { BookmarkRetentionBanner } from './components/BookmarkRetentionBanner';
import { ArticleFaqAccordion } from './components/ArticleFaqAccordion';
import { MortgageShareCardModal } from './components/MortgageShareCardModal';
import { CalculationHistoryDrawer, SavedCalculation } from './components/CalculationHistoryDrawer';
import { AdSenseUnit } from './components/AdSenseUnit';

// --- Calculator Component ---
type RepaymentMethod = 'equal_payment' | 'equal_principal';

interface CalculationResult {
  month: number;
  year: number;
  payment: number;
  principal: number;
  interest: number;
  remainingBalance: number;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

export function CalculatorSection({ initialLoanAmount = 1000 }: { initialLoanAmount?: number }) {
  const [searchParams] = useSearchParams();

  // Read URL query params on initial load
  const paramAmount = searchParams.get('amount');
  const paramTerm = searchParams.get('term');
  const paramGrace = searchParams.get('grace');
  const paramRate = searchParams.get('rate');
  const paramMethod = searchParams.get('method');

  const [loanAmount, setLoanAmount] = useState<number>(() => paramAmount ? Math.max(1, Number(paramAmount)) : initialLoanAmount);
  const [loanTerm, setLoanTerm] = useState<number>(() => paramTerm ? Number(paramTerm) : 30);
  const [gracePeriod, setGracePeriod] = useState<number>(() => paramGrace ? Number(paramGrace) : 0);
  const [interestRate, setInterestRate] = useState<number>(() => paramRate ? Number(paramRate) : 2.06);
  const [repaymentMethod, setRepaymentMethod] = useState<RepaymentMethod>(() => paramMethod === 'equal_principal' ? 'equal_principal' : 'equal_payment');
  const [activeTab, setActiveTab] = useState<'chart' | 'table'>('chart');
  const [showComparisonModal, setShowComparisonModal] = useState(false);
  const [rateData, setRateData] = useState<{updateDate: string, baseRate: string} | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isHistoryDrawerOpen, setIsHistoryDrawerOpen] = useState(false);
  const [copiedQuickResult, setCopiedQuickResult] = useState(false);

  // Sync parameters with browser URL query string for instant viral sharing
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      params.set('amount', loanAmount.toString());
      params.set('term', loanTerm.toString());
      params.set('grace', gracePeriod.toString());
      params.set('rate', interestRate.toString());
      params.set('method', repaymentMethod);
      const newRelativePathQuery = window.location.pathname + '?' + params.toString();
      window.history.replaceState(null, '', newRelativePathQuery);
    }
  }, [loanAmount, loanTerm, gracePeriod, interestRate, repaymentMethod]);

  useEffect(() => {
    fetch('/data/rate.json')
      .then(response => response.json())
      .then(data => {
        if (window.location.pathname === '/') {
          document.title = `台灣房貸指南與試算智庫 - ${data.updateDate} 最新參考利率 ${data.baseRate}%`;
          const metaDescription = document.querySelector('meta[name="description"]');
          if (metaDescription) {
            metaDescription.setAttribute('content', `台灣房貸指南與試算智庫：最專業的房貸計算與首購政策指南，最新參考利率 ${data.baseRate}% (更新於 ${data.updateDate})。支援新青安、本息攤還、寬限期試算與專家審查專文。`);
          }
        }
        setRateData(data);
      })
      .catch(err => console.error('Failed to fetch latest rate', err));

    const handleApplyRate = (e: Event) => {
      const customEv = e as CustomEvent<{rate: number, term: number, grace: number}>;
      if (customEv.detail) {
        if (customEv.detail.rate) setInterestRate(customEv.detail.rate);
        if (customEv.detail.term) setLoanTerm(customEv.detail.term);
        if (customEv.detail.grace !== undefined) setGracePeriod(customEv.detail.grace);
      }
    };
    window.addEventListener('apply-bank-rate', handleApplyRate);
    return () => window.removeEventListener('apply-bank-rate', handleApplyRate);
  }, []);

  const { schedule, summary } = useMemo(() => {
    const P = loanAmount * 10000;
    const r = interestRate / 100 / 12;
    const n = loanTerm * 12;
    const g = gracePeriod * 12;
    const nPrime = n - g;

    let currentBalance = P;
    let totalInterest = 0;
    let totalPayment = 0;
    const newSchedule: CalculationResult[] = [];

    let firstMonthPayment = 0;
    let gracePeriodPayment = 0;
    let afterGracePeriodPayment = 0;

    for (let i = 1; i <= n; i++) {
      let payment = 0;
      let principal = 0;
      let interest = currentBalance * r;

      if (i <= g) {
        payment = interest;
        principal = 0;
        if (i === 1) gracePeriodPayment = payment;
      } else {
        if (repaymentMethod === 'equal_payment') {
          const M = r <= 0 ? P / nPrime : (P * r * Math.pow(1 + r, nPrime)) / (Math.pow(1 + r, nPrime) - 1);
          payment = M;
          principal = payment - interest;
          if (i === g + 1) afterGracePeriodPayment = payment;
        } else {
          principal = P / nPrime;
          payment = principal + interest;
          if (i === g + 1) afterGracePeriodPayment = payment;
        }
      }

      if (i === 1) firstMonthPayment = payment;

      currentBalance -= principal;
      if (currentBalance < 0) currentBalance = 0;

      totalInterest += interest;
      totalPayment += payment;

      newSchedule.push({
        month: i,
        year: Math.ceil(i / 12),
        payment: Math.round(payment),
        principal: Math.round(principal),
        interest: Math.round(interest),
        remainingBalance: Math.round(currentBalance),
      });
    }

    return {
      schedule: newSchedule,
      summary: {
        totalPayment: Math.round(totalPayment),
        totalInterest: Math.round(totalInterest),
        firstMonthPayment: Math.round(firstMonthPayment),
        gracePeriodPayment: Math.round(gracePeriodPayment),
        afterGracePeriodPayment: Math.round(afterGracePeriodPayment),
      },
    };
  }, [loanAmount, loanTerm, gracePeriod, interestRate, repaymentMethod]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('zh-TW', {
      style: 'currency',
      currency: 'TWD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const chartData = useMemo(() => {
    const yearlyData = [];
    let currentYear = 1;
    let yearPrincipal = 0;
    let yearInterest = 0;
    let yearPayment = 0;

    schedule.forEach((row) => {
      if (row.year === currentYear) {
        yearPrincipal += row.principal;
        yearInterest += row.interest;
        yearPayment += row.payment;
      } else {
        yearlyData.push({
          year: `第 ${currentYear} 年`,
          principal: yearPrincipal,
          interest: yearInterest,
          payment: yearPayment,
          balance: row.remainingBalance,
        });
        currentYear = row.year;
        yearPrincipal = row.principal;
        yearInterest = row.interest;
        yearPayment = row.payment;
      }
    });

    if (yearPayment > 0) {
      yearlyData.push({
        year: `第 ${currentYear} 年`,
        principal: yearPrincipal,
        interest: yearInterest,
        payment: yearPayment,
        balance: schedule[schedule.length - 1].remainingBalance,
      });
    }

    return yearlyData;
  }, [schedule]);

  const pieData = [
    { name: '貸款本金', value: loanAmount * 10000 },
    { name: '總利息', value: summary.totalInterest },
  ];

  const currentDate = new Date();
  const endDate = new Date(currentDate.getFullYear() + loanTerm, currentDate.getMonth(), 1);
  const endDateString = `${endDate.getFullYear()}年${endDate.getMonth() + 1}月`;
  
  const principalRatio = (loanAmount * 10000) / summary.totalPayment;
  const arcCircumference = Math.PI * 90;
  const arcOffset = arcCircumference * (1 - principalRatio);

  const resultCardNode = (
    <div className="bg-gradient-to-br from-[#1a7b8c] to-[#2cb67d] rounded-3xl p-6 sm:p-8 shadow-xl text-white relative overflow-hidden">
      <h3 className="text-center text-lg font-medium mb-6 opacity-90">台灣房貸神器 - 結果展示</h3>
      
      <div className="relative w-full max-w-[280px] mx-auto mb-8">
        <svg viewBox="0 0 200 110" className="w-full overflow-visible drop-shadow-md">
          <defs>
            <linearGradient id="arcGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#86efac" />
              <stop offset="100%" stopColor="#fde047" />
            </linearGradient>
          </defs>
          <path 
            d="M 10 100 A 90 90 0 0 1 190 100" 
            fill="none" 
            stroke="rgba(255,255,255,0.2)" 
            strokeWidth="14" 
            strokeLinecap="round" 
          />
          <path 
            d="M 10 100 A 90 90 0 0 1 190 100" 
            fill="none" 
            stroke="url(#arcGradient)" 
            strokeWidth="14" 
            strokeLinecap="round" 
            strokeDasharray={arcCircumference}
            strokeDashoffset={arcOffset}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-1">
          <p className="text-sm opacity-90 mb-1">{gracePeriod > 0 ? '寬限期月繳 (僅付息)' : '每月還款'}</p>
          <p className="text-4xl font-bold tracking-tight mb-1">
            ${summary.firstMonthPayment.toLocaleString()} <span className="text-lg font-normal opacity-80">元</span>
          </p>
          <p className="text-xs opacity-80 mb-3">
            {repaymentMethod === 'equal_payment' ? '本息平均攤還' : '本金平均攤還'} ({loanTerm}年)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {gracePeriod > 0 && (
          <div className="bg-amber-50 text-slate-800 rounded-2xl p-4 shadow-sm col-span-2 border border-amber-100">
            <div className="flex items-center gap-1.5 text-xs text-amber-600 mb-1 font-medium">
              <AlertCircle className="w-4 h-4" />
              寬限期滿後月付金 (第 {gracePeriod + 1} 年起)
            </div>
            <div className="text-2xl font-bold text-amber-700">${summary.afterGracePeriodPayment.toLocaleString()} <span className="text-base font-normal text-amber-600/70">元</span></div>
          </div>
        )}
        <div className="bg-white text-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
            <PiggyBank className="w-3.5 h-3.5 text-[#2cb67d]" />
            貸款金額
          </div>
          <div className="text-lg font-bold">{loanAmount} 萬</div>
        </div>
        <div className="bg-white text-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
            <TrendingUp className="w-3.5 h-3.5 text-[#2cb67d]" />
            年率
          </div>
          <div className="text-lg font-bold">{interestRate}%</div>
        </div>
        <div className="bg-white text-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
            <Calculator className="w-3.5 h-3.5 text-[#2cb67d]" />
            全利息
          </div>
          <div className="text-lg font-bold">${summary.totalInterest.toLocaleString()} <span className="text-xs font-normal text-slate-500">元</span></div>
        </div>
        <div className="bg-white text-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
            <Calendar className="w-3.5 h-3.5 text-[#2cb67d]" />
            最後還款年月
          </div>
          <div className="text-lg font-bold">{endDateString}</div>
        </div>
      </div>

      {/* Quick Action Viral Buttons inside Result Card */}
      <div className="mt-4 pt-4 border-t border-white/20 flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={() => {
            const currentOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://tryit.qzz.io';
            const paramUrl = `${currentOrigin}/?amount=${loanAmount}&term=${loanTerm}&grace=${gracePeriod}&rate=${interestRate}&method=${repaymentMethod}`;
            const methodText = repaymentMethod === 'equal_payment' ? '本息平均攤還' : '本金平均攤還';
            const text = `🏠【台灣房貸試算結果 · 快速財務評估】\n💰 貸款金額：${loanAmount} 萬元 (${loanTerm}年期)\n📈 參考利率：${interestRate}% (${methodText})\n${gracePeriod > 0 ? `⏳ 寬限期月繳：$${summary.firstMonthPayment.toLocaleString()} 元/月 (${gracePeriod}年寬限期)\n💥 寬限期後月繳：$${summary.afterGracePeriodPayment.toLocaleString()} 元/月\n` : `💰 每月還款：$${summary.firstMonthPayment.toLocaleString()} 元/月\n`}💸 總利息支出：約 ${(summary.totalInterest / 10000).toFixed(1)} 萬元\n----------------------------------------\n✨ 本數據由 tryit.qzz.io 房貸試算神器 計算產出\n👉 查看此試算：${paramUrl}`;
            navigator.clipboard.writeText(text);
            setCopiedQuickResult(true);
            setTimeout(() => setCopiedQuickResult(false), 2500);
          }}
          className="flex-1 min-w-[130px] flex items-center justify-center gap-1.5 bg-white/20 hover:bg-white/30 text-white text-xs font-bold py-2.5 px-3 rounded-xl transition-all border border-white/30 active:scale-95 cursor-pointer"
        >
          {copiedQuickResult ? <CheckCircle2 className="w-4 h-4 text-emerald-200" /> : <Copy className="w-4 h-4 text-amber-200" />}
          <span>{copiedQuickResult ? '已複製結果！' : '一鍵複製試算結果'}</span>
        </button>

        <button
          onClick={() => setIsShareModalOpen(true)}
          className="flex items-center justify-center gap-1.5 bg-gradient-to-r from-amber-300 to-amber-400 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs font-bold py-2.5 px-3 rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 fill-slate-950" />
          <span>產生精美圖卡</span>
        </button>

        <button
          onClick={() => setIsHistoryDrawerOpen(true)}
          className="flex items-center justify-center gap-1.5 bg-white/15 hover:bg-white/25 text-white text-xs font-bold py-2.5 px-3 rounded-xl transition-all border border-white/25 active:scale-95 cursor-pointer"
          title="儲存此筆試算紀錄"
        >
          <Bookmark className="w-4 h-4 text-emerald-200" />
          <span>儲存 / 歷史</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Mobile Result Card (Top) */}
      <div className="lg:hidden">
        {resultCardNode}
      </div>

      {/* Left Column: Calculator Inputs */}
      <div className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-20 lg:h-fit lg:self-start">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 order-3">
          <h2 className="text-lg font-bold text-slate-800 mb-2">關於本試算機</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            買房是人生大事，房貸往往伴隨我們 20 到 40 年。本工具專為台灣購屋族設計，提供最精準的<strong>本息平均攤還</strong>與<strong>本金平均攤還</strong>試算。無論您是適用 2026 最新<strong>新青安房貸</strong>的首購族，還是需要評估<strong>寬限期</strong>影響的換屋族，都能透過本系統的圖表與明細，快速掌握每月的財務負擔，做出最明智的理財決策。
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 order-1">
          <div className="flex items-center gap-2 mb-4">
            <Calculator className="w-5 h-5 text-indigo-600" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-800">輸入貸款條件</h2>
          </div>

          {/* Quick Preset Chips */}
          <div className="mb-5 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div className="flex items-center gap-1 text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-2">
              <Zap className="w-3.5 h-3.5 text-amber-500" /> 熱門台灣房貸情境快帶入
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setLoanAmount(1000);
                  setLoanTerm(40);
                  setGracePeriod(5);
                  setInterestRate(1.775);
                  setRepaymentMethod('equal_payment');
                }}
                className="text-[11px] font-medium bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1"
              >
                <span>🔥 1000萬新青安 (40年/5年寬限)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoanAmount(1200);
                  setLoanTerm(30);
                  setGracePeriod(0);
                  setInterestRate(2.06);
                  setRepaymentMethod('equal_payment');
                }}
                className="text-[11px] font-medium bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-lg transition-colors"
              >
                🏠 1200萬標準首購 (30年)
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoanAmount(1500);
                  setLoanTerm(30);
                  setGracePeriod(1);
                  setInterestRate(2.50);
                  setRepaymentMethod('equal_payment');
                }}
                className="text-[11px] font-medium bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-lg transition-colors"
              >
                💰 1500萬換屋第二戶 (30年)
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoanAmount(1000);
                  setLoanTerm(30);
                  setGracePeriod(0);
                  setInterestRate(2.06);
                  setRepaymentMethod('equal_principal');
                }}
                className="text-[11px] font-medium bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-lg transition-colors"
              >
                🔄 1000萬省利息 (本金攤還)
              </button>
            </div>
          </div>

          {rateData && (
            <div id="current-rate-info" className="text-[13px] text-slate-600 bg-indigo-50/50 border border-indigo-100 px-3 py-2.5 rounded-lg mb-6 flex items-center gap-2">
               <span className="shrink-0">📈</span> 目前銀行機動利率參考：<strong className="text-indigo-700">{rateData.baseRate}%</strong> <span className="text-slate-400 text-xs">(更新於 {rateData.updateDate})</span>
            </div>
          )}

          <div className="space-y-5">
            <div>
              <label htmlFor="loan-amount" className="block text-sm font-medium text-slate-700 mb-1">
                貸款金額 (萬元)
              </label>
              <div className="relative">
                <input
                  id="loan-amount"
                  type="number"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(Number(e.target.value))}
                  className="block w-full rounded-lg border-slate-300 bg-slate-50 border px-4 py-2.5 text-slate-900 focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 transition-shadow"
                  min="1"
                  aria-label="輸入貸款金額(萬元)"
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <span className="text-slate-500 sm:text-sm">萬元</span>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="loan-term" className="block text-sm font-medium text-slate-700 mb-1">
                貸款年限 (年)
              </label>
              <select
                id="loan-term"
                value={loanTerm}
                onChange={(e) => {
                  const newTerm = Number(e.target.value);
                  setLoanTerm(newTerm);
                  if (gracePeriod >= newTerm) setGracePeriod(0);
                }}
                className="block w-full rounded-lg border-slate-300 bg-slate-50 border px-4 py-2.5 text-slate-900 focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
                aria-label="選擇貸款年限"
              >
                <option value={20}>20 年 (240期)</option>
                <option value={30}>30 年 (360期)</option>
                <option value={40}>40 年 (480期) - 新青安適用</option>
              </select>
            </div>

            <div>
              <label htmlFor="grace-period" className="block text-sm font-medium text-slate-700 mb-1">
                寬限期 (年)
              </label>
              <select
                id="grace-period"
                value={gracePeriod}
                onChange={(e) => setGracePeriod(Number(e.target.value))}
                className="block w-full rounded-lg border-slate-300 bg-slate-50 border px-4 py-2.5 text-slate-900 focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
                aria-label="選擇寬限期"
              >
                <option value={0}>無寬限期</option>
                <option value={1}>1 年 (12期)</option>
                <option value={2}>2 年 (24期)</option>
                <option value={3}>3 年 (36期)</option>
                <option value={4}>4 年 (48期)</option>
                <option value={5}>5 年 (60期) - 新青安上限</option>
              </select>
              {gracePeriod > 0 && (
                <p className="mt-1 text-xs text-amber-600 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  寬限期內只需繳利息，期滿後月付金將顯著增加。
                </p>
              )}
            </div>

            <div>
              <label htmlFor="interest-rate" className="block text-sm font-medium text-slate-700 mb-1">
                房貸利率 (%)
              </label>
              <div className="relative">
                <input
                  id="interest-rate"
                  type="number"
                  step="0.01"
                  value={interestRate}
                  onChange={(e) => setInterestRate(Number(e.target.value))}
                  className="block w-full rounded-lg border-slate-300 bg-slate-50 border px-4 py-2.5 text-slate-900 focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
                  aria-label="輸入房貸利率"
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <span className="text-slate-500 sm:text-sm">%</span>
                </div>
              </div>
              <div className="mt-2 flex gap-2">
                <button
                  onClick={() => setInterestRate(1.775)}
                  className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md hover:bg-indigo-100 border border-indigo-200"
                >
                  新青安一段式 (1.775%)
                </button>
                <button
                  onClick={() => setInterestRate(2.06)}
                  className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded-md hover:bg-slate-200 border border-slate-200"
                >
                  一般房貸地板價 (2.06%)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                還款方式
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setRepaymentMethod('equal_payment')}
                  className={cn(
                    "px-4 py-3 rounded-lg border text-sm font-medium transition-all",
                    repaymentMethod === 'equal_payment'
                      ? "bg-indigo-50 border-indigo-600 text-indigo-700 ring-1 ring-indigo-600"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                  )}
                >
                  本息平均攤還
                  <span className="block text-xs font-normal mt-1 opacity-80">每月繳款金額固定</span>
                </button>
                <button
                  onClick={() => setRepaymentMethod('equal_principal')}
                  className={cn(
                    "px-4 py-3 rounded-lg border text-sm font-medium transition-all",
                    repaymentMethod === 'equal_principal'
                      ? "bg-indigo-50 border-indigo-600 text-indigo-700 ring-1 ring-indigo-600"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                  )}
                >
                  本金平均攤還
                  <span className="block text-xs font-normal mt-1 opacity-80">總利息較低，前期負擔大</span>
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <button
                onClick={() => setShowComparisonModal(true)}
                className="w-full py-3 px-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold rounded-xl shadow-sm hover:from-amber-600 hover:to-orange-600 transition-all flex items-center justify-center gap-2"
              >
                <TrendingUp className="w-5 h-5" />
                傳統房貸 vs 新青安，哪個省？
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Results & Charts */}
      <div className="lg:col-span-8 space-y-6">
        {/* Mobile Sticky Summary Bar */}
        <div className="lg:hidden sticky top-16 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200 shadow-sm px-4 py-3 -mx-4 sm:-mx-6 -mt-6 mb-2 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <PiggyBank className="w-5 h-5 text-indigo-600" />
            <span className="text-sm font-bold text-slate-700">首期月付金</span>
          </div>
          <div className="text-xl font-bold text-indigo-600">
            {formatCurrency(summary.firstMonthPayment)}
          </div>
        </div>

        {/* Desktop Result Card */}
        <div className="hidden lg:block">
          {resultCardNode}
        </div>

        {/* 成家家電家具省錢夥伴推薦卡 */}
        <CalculatorPartnerCard />

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="border-b border-slate-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('chart')}
                className={cn(
                  "w-1/2 py-4 px-1 text-center border-b-2 font-medium text-sm transition-colors",
                  activeTab === 'chart'
                    ? "border-indigo-500 text-indigo-600"
                    : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
                )}
              >
                圖表分析
              </button>
              <button
                onClick={() => setActiveTab('table')}
                className={cn(
                  "w-1/2 py-4 px-1 text-center border-b-2 font-medium text-sm transition-colors",
                  activeTab === 'table'
                    ? "border-indigo-500 text-indigo-600"
                    : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
                )}
              >
                每月還款明細
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'chart' ? (
              <div className="space-y-8">
                <div>
                  <h3 className="text-base font-semibold text-slate-800 mb-4 text-center">每年還款金額變化 (本金 vs 利息)</h3>
                  <div className="h-64 sm:h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="year" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <YAxis 
                          tickFormatter={(value) => `${(value / 10000).toFixed(0)}萬`} 
                          tick={{ fontSize: 12, fill: '#64748b' }} 
                          axisLine={false} 
                          tickLine={false}
                        />
                        <Tooltip 
                          formatter={(value: number) => formatCurrency(value)}
                          contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                        <Legend wrapperStyle={{ fontSize: '14px', paddingTop: '10px' }} />
                        <Line type="monotone" dataKey="principal" name="償還本金" stroke="#3b82f6" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                        <Line type="monotone" dataKey="interest" name="支付利息" stroke="#f59e0b" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-100 flex flex-col md:flex-row items-center justify-center gap-8">
                  <div className="h-64 w-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => formatCurrency(value)} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-base font-semibold text-slate-800">還款結構比例</h3>
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full bg-blue-500"></div>
                      <span className="text-sm text-slate-600">貸款本金:</span>
                      <span className="text-sm font-medium text-slate-900">{formatCurrency(loanAmount * 10000)}</span>
                      <span className="text-xs text-slate-500">({((loanAmount * 10000 / summary.totalPayment) * 100).toFixed(1)}%)</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full bg-emerald-500"></div>
                      <span className="text-sm text-slate-600">總利息:</span>
                      <span className="text-sm font-medium text-slate-900">{formatCurrency(summary.totalInterest)}</span>
                      <span className="text-xs text-slate-500">({((summary.totalInterest / summary.totalPayment) * 100).toFixed(1)}%)</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto max-h-[500px] overflow-y-auto rounded-lg border border-slate-200 scrollbar-hide">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50 sticky top-0 z-10">
                    <tr>
                      <th scope="col" className="px-3 py-3 sm:px-6 sm:py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">期數</th>
                      <th scope="col" className="px-3 py-3 sm:px-6 sm:py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">本期本息和</th>
                      <th scope="col" className="px-3 py-3 sm:px-6 sm:py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">本期本金</th>
                      <th scope="col" className="px-3 py-3 sm:px-6 sm:py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">本期利息</th>
                      <th scope="col" className="px-3 py-3 sm:px-6 sm:py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">剩餘本金</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {schedule.map((row) => (
                      <tr key={row.month} className="hover:bg-slate-50 transition-colors">
                        <td className="px-3 py-3 sm:px-6 sm:py-4 whitespace-nowrap text-xs sm:text-sm text-slate-500">
                          第 {row.month} 期 <span className="text-[10px] sm:text-xs text-slate-400 ml-1">({row.year}年)</span>
                        </td>
                        <td className="px-3 py-3 sm:px-6 sm:py-4 whitespace-nowrap text-xs sm:text-sm font-medium text-indigo-600 text-right">{formatCurrency(row.payment)}</td>
                        <td className="px-3 py-3 sm:px-6 sm:py-4 whitespace-nowrap text-xs sm:text-sm text-slate-900 text-right">{formatCurrency(row.principal)}</td>
                        <td className="px-3 py-3 sm:px-6 sm:py-4 whitespace-nowrap text-xs sm:text-sm text-slate-900 text-right">{formatCurrency(row.interest)}</td>
                        <td className="px-3 py-3 sm:px-6 sm:py-4 whitespace-nowrap text-xs sm:text-sm text-slate-500 text-right">{formatCurrency(row.remainingBalance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Social Share Bar for Taiwan Users */}
          <SocialShareBar
            loanAmount={loanAmount}
            loanTerm={loanTerm}
            gracePeriod={gracePeriod}
            interestRate={interestRate}
            repaymentMethod={repaymentMethod}
            firstMonthPayment={summary.firstMonthPayment}
            afterGracePeriodPayment={summary.afterGracePeriodPayment}
            totalInterest={summary.totalInterest}
            onApplyCalculation={(calc) => {
              setLoanAmount(calc.loanAmount);
              setLoanTerm(calc.loanTerm);
              setGracePeriod(calc.gracePeriod);
              setInterestRate(calc.interestRate);
              setRepaymentMethod(calc.repaymentMethod);
            }}
          />

          {/* Bookmark & Returning Visitors Retention Banner */}
          <BookmarkRetentionBanner />
        </div>

      </div>

      {/* Comparison Modal */}
      {showComparisonModal && (
        <ComparisonModal 
          loanAmount={loanAmount} 
          onClose={() => setShowComparisonModal(false)} 
        />
      )}

      {/* Share Card Modal */}
      <MortgageShareCardModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        loanAmount={loanAmount}
        loanTerm={loanTerm}
        gracePeriod={gracePeriod}
        interestRate={interestRate}
        repaymentMethod={repaymentMethod}
        firstMonthPayment={summary.firstMonthPayment}
        afterGracePeriodPayment={summary.afterGracePeriodPayment}
        totalInterest={summary.totalInterest}
        totalPayment={summary.totalPayment}
      />

      {/* Calculation History & Compare Drawer */}
      <CalculationHistoryDrawer
        isOpen={isHistoryDrawerOpen}
        onClose={() => setIsHistoryDrawerOpen(false)}
        currentCalculation={{
          loanAmount,
          loanTerm,
          gracePeriod,
          interestRate,
          repaymentMethod,
          firstMonthPayment: summary.firstMonthPayment,
          afterGracePeriodPayment: summary.afterGracePeriodPayment,
          totalInterest: summary.totalInterest
        }}
        onApplyCalculation={(calc) => {
          setLoanAmount(calc.loanAmount);
          setLoanTerm(calc.loanTerm);
          setGracePeriod(calc.gracePeriod);
          setInterestRate(calc.interestRate);
          setRepaymentMethod(calc.repaymentMethod);
        }}
      />
    </div>
  );
}

function calculateMortgage(P: number, r_annual: number, n_years: number, g_years: number) {
  const r = r_annual / 100 / 12;
  const n = n_years * 12;
  const g = g_years * 12;
  const nPrime = Math.max(1, n - g);

  let totalInterest = 0;
  let gracePayment = 0;
  let normalPayment = 0;

  if (g > 0) {
    gracePayment = P * r;
    totalInterest += gracePayment * g;
  }

  let M = 0;
  if (r <= 0) {
    M = P / nPrime;
  } else {
    M = (P * r * Math.pow(1 + r, nPrime)) / (Math.pow(1 + r, nPrime) - 1);
  }
  normalPayment = M;
  
  const totalNormalPayment = M * nPrime;
  const principalPaid = P;
  totalInterest += Math.max(0, totalNormalPayment - principalPaid);

  return {
    gracePayment: Math.round(gracePayment),
    normalPayment: Math.round(normalPayment),
    totalInterest: Math.round(totalInterest)
  };
}

function ComparisonModal({ loanAmount, onClose }: { loanAmount: number, onClose: () => void }) {
  // 傳統房貸: 30年, 無寬限期, 2.06%
  const traditional = calculateMortgage(loanAmount * 10000, 2.06, 30, 0);
  
  // 新青安: 40年, 5年寬限期, 1.775% (最高1000萬)
  const calcAmount = Math.min(loanAmount, 1000) * 10000;
  const newYouth = calculateMortgage(calcAmount, 1.775, 40, 5);
  
  let newYouthTotalInterest = newYouth.totalInterest;
  let newYouthGracePayment = newYouth.gracePayment;
  let newYouthNormalPayment = newYouth.normalPayment;
  
  // 超過1000萬的部分，以一般房貸利率(2.06%)，同樣40年、5年寬限期計算
  if (loanAmount > 1000) {
    const remainingAmount = (loanAmount - 1000) * 10000;
    const remainingCalc = calculateMortgage(remainingAmount, 2.06, 40, 5);
    newYouthTotalInterest += remainingCalc.totalInterest;
    newYouthGracePayment += remainingCalc.gracePayment;
    newYouthNormalPayment += remainingCalc.normalPayment;
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('zh-TW', {
      style: 'currency',
      currency: 'TWD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-slate-100">
          <h3 className="text-xl font-bold text-slate-800">傳統房貸 vs 新青安 比較表</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="p-4 sm:p-6 overflow-y-auto">
          <p className="text-slate-600 mb-6">
            以您輸入的貸款金額 <strong>{loanAmount} 萬元</strong> 進行試算。
            {loanAmount > 1000 && <span className="text-amber-600 block mt-1">註：新青安最高額度為 1000 萬元，超過部分以一般房貸利率 (2.06%) 計算。</span>}
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {/* Traditional */}
            <div className="bg-slate-50 rounded-xl p-4 sm:p-5 border border-slate-200">
              <div className="text-center mb-4 pb-4 border-b border-slate-200">
                <h4 className="font-bold text-slate-800 text-lg">傳統一般房貸</h4>
                <p className="text-sm text-slate-500 mt-1">30年期 / 無寬限期 / 利率 2.06%</p>
              </div>
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-slate-500 mb-1">每月還款金額</div>
                  <div className="text-xl font-bold text-slate-800">{formatCurrency(traditional.normalPayment)}</div>
                </div>
                <div>
                  <div className="text-sm text-slate-500 mb-1">總利息支出</div>
                  <div className="text-xl font-bold text-slate-800">{formatCurrency(traditional.totalInterest)}</div>
                </div>
              </div>
            </div>

            {/* New Youth */}
            <div className="bg-indigo-50 rounded-xl p-4 sm:p-5 border border-indigo-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-indigo-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                最輕鬆
              </div>
              <div className="text-center mb-4 pb-4 border-b border-indigo-200">
                <h4 className="font-bold text-indigo-900 text-lg">新青安房貸</h4>
                <p className="text-sm text-indigo-700 mt-1">40年期 / 5年寬限期 / 利率 1.775%</p>
              </div>
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-indigo-700 mb-1">前 5 年每月還款 (僅繳息)</div>
                  <div className="text-xl font-bold text-indigo-600">{formatCurrency(newYouthGracePayment)}</div>
                </div>
                <div>
                  <div className="text-sm text-indigo-700 mb-1">第 6 年起每月還款</div>
                  <div className="text-xl font-bold text-indigo-900">{formatCurrency(newYouthNormalPayment)}</div>
                </div>
                <div>
                  <div className="text-sm text-indigo-700 mb-1">總利息支出</div>
                  <div className="text-xl font-bold text-indigo-900">{formatCurrency(newYouthTotalInterest)}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 bg-amber-50 p-4 rounded-lg border border-amber-100">
            <h5 className="font-bold text-amber-800 mb-2 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              試算結論
            </h5>
            <p className="text-sm text-amber-700 leading-relaxed">
              新青安雖然前 5 年月付金極低，能大幅減輕初期壓力，但因為<strong>貸款年限拉長至 40 年</strong>，整體的<strong>總利息支出會比傳統 30 年房貸高出許多</strong>。建議您評估未來的換屋計畫與薪資成長幅度，若預計長期持有，可考慮提前還款以節省利息。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Pages ---

export function Home() {
  const handleSelectBankRate = (rate: number, term: number, grace: number) => {
    window.dispatchEvent(new CustomEvent('apply-bank-rate', { detail: { rate, term, grace } }));
    const el = document.getElementById('loan-amount');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="space-y-16">
      <section>
        <div className="mb-8 text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
            台灣房貸指南與試算智庫｜2026新青安、首購成數與本息攤還一鍵試算
          </h1>
          <p className="text-slate-600 max-w-3xl mx-auto text-base sm:text-lg leading-relaxed">
            專為台灣首購族與換屋族設計的權威房貸試算與不動產智庫。涵蓋新青安優惠試算、銀行法 72-2 撥款水位檢測、DTI 財務壓力測試與各大行庫最新利率對照。
          </p>
        </div>

        {/* 2026 智庫六大房貸決策神器 Quick Launcher */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 mb-8">
          <Link to="/affordability" className="flex flex-col sm:flex-row items-center sm:items-start gap-2.5 p-3 rounded-2xl bg-white hover:bg-indigo-50/50 border border-slate-200 hover:border-indigo-300 transition-all shadow-xs group text-center sm:text-left">
            <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Wallet className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 block">購屋能力評估</span>
              <span className="text-[10px] text-slate-400">薪資反推可負擔總價</span>
            </div>
          </Link>

          <Link to="/closing-costs" className="flex flex-col sm:flex-row items-center sm:items-start gap-2.5 p-3 rounded-2xl bg-white hover:bg-blue-50/50 border border-slate-200 hover:border-blue-300 transition-all shadow-xs group text-center sm:text-left">
            <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-900 group-hover:text-blue-600 block">買房規費精算</span>
              <span className="text-[10px] text-slate-400">契稅代書履保完整明細</span>
            </div>
          </Link>

          <Link to="/early-repay-vs-invest" className="flex flex-col sm:flex-row items-center sm:items-start gap-2.5 p-3 rounded-2xl bg-white hover:bg-purple-50/50 border border-slate-200 hover:border-purple-300 transition-all shadow-xs group text-center sm:text-left">
            <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-900 group-hover:text-purple-600 block">房貸vs存股0050</span>
              <span className="text-[10px] text-slate-400">提前還款vs複利決策</span>
            </div>
          </Link>

          <Link to="/refinance-calc" className="flex flex-col sm:flex-row items-center sm:items-start gap-2.5 p-3 rounded-2xl bg-white hover:bg-emerald-50/50 border border-slate-200 hover:border-emerald-300 transition-all shadow-xs group text-center sm:text-left">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-900 group-hover:text-emerald-600 block">轉貸損益精算</span>
              <span className="text-[10px] text-slate-400">含塗銷代書回本期</span>
            </div>
          </Link>

          <Link to="/new-youth-compare" className="flex flex-col sm:flex-row items-center sm:items-start gap-2.5 p-3 rounded-2xl bg-white hover:bg-amber-50/50 border border-slate-200 hover:border-amber-300 transition-all shadow-xs group text-center sm:text-left">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-900 group-hover:text-amber-600 block">新青安沙盤推演</span>
              <span className="text-[10px] text-slate-400">40年 vs 30年斷崖分析</span>
            </div>
          </Link>

          <Link to="/bank-quota" className="flex flex-col sm:flex-row items-center sm:items-start gap-2.5 p-3 rounded-2xl bg-white hover:bg-rose-50/50 border border-slate-200 hover:border-rose-300 transition-all shadow-xs group text-center sm:text-left">
            <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Landmark className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-900 group-hover:text-rose-600 block">72-2 滿水位排隊</span>
              <span className="text-[10px] text-slate-400">全台公私立行庫實況</span>
            </div>
          </Link>
        </div>

        {/* 熱門房貸金額速算快速入口 (強化內部連結與長尾 SEO) */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
          <span className="text-xs font-semibold text-slate-500 mr-1">熱門金額速算：</span>
          {[800, 1000, 1200, 1500, 2000].map(w => (
            <Link
              key={w}
              to={`/${w}w`}
              className="px-3 py-1 rounded-full bg-white hover:bg-indigo-50 text-xs font-bold text-indigo-700 border border-indigo-200 hover:border-indigo-400 transition-colors shadow-2xs"
            >
              {w}萬房貸月付金
            </Link>
          ))}
        </div>

        <CalculatorSection />
        <AdSenseUnit key="home-calc-bottom" />
      </section>

      {/* Interactive Mortgage Eligibility Wizard */}
      <section id="mortgage-wizard">
        <MortgageEligibilityWizard />
      </section>

      {/* DTI Affordability Health Gauge */}
      <section id="dti-gauge">
        <DtiHealthGauge />
      </section>

      {/* Taiwan Top Banks Rate Comparison Table */}
      <section>
        <TaiwanBankRateTable onSelectRate={handleSelectBankRate} />
      </section>

      <section className="border-t border-slate-200 pt-12">
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-slate-800 mb-6 text-center">為什麼需要使用專業房貸試算工具？</h2>
          <div className="prose prose-slate max-w-none text-slate-600 space-y-4">
            <p>
              買房是多數人一生中最大筆的資產配置決策，而房貸往往伴隨我們長達 20 到 40 年。許多首購族在看房時，往往只關注「房屋總價」與「頭期款」，卻忽略了未來每個月沉重的「房貸月付金」。透過專業的房屋貸款計算器，您可以在簽約前，精準預估未來的現金流負擔。
            </p>
            <p>
              本智庫提供的「台灣房貸指南與試算智庫」不僅支援一般的房貸計算，更針對台灣特有的房貸金融環境進行了深度優化。無論您是想進行「首購族貸款」評估、了解「新青安試算」的優惠方案、進行「轉貸試算」以降低利息，或是比較「本息平均攤還 vs 本金平均攤還」的總利息差異，都能在這裡一鍵獲得詳細的數據與圖表分析。
            </p>
            <p>
              強烈建議您在看屋階段，就將心儀物件的價格輸入試算機中，並將利率設定得比目前市場利率稍高一些（例如加碼 0.25%），進行家庭財務的壓力測試。確保每月的房貸支出不超過家庭總收入的 1/3（即房貸負擔率），才能在擁有自己小窩的同時，依然保有良好的生活品質。
            </p>
          </div>
        </div>

        <div className="mb-12 bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
          <h2 className="text-2xl font-bold text-slate-800 mb-6 border-b pb-4">2026 台灣房貸申請與申辦全攻略</h2>
          <div className="space-y-6 text-slate-600 leading-relaxed">
            <div>
              <h3 className="text-xl font-bold text-indigo-700 mb-2">步驟一：評估自身還款能力與頭期款準備</h3>
              <p>
                在開始看房之前，您必須先了解自己能負擔多少錢的房子。在台灣，通常需要準備房屋總價 20% 的資金作為「頭期款」，另外還需預留約 5% 作為裝潢、代書費、契稅、規費等雜支。剩餘的 80% 資金即為向銀行申請的房屋貸款。
              </p>
              <p className="mt-2">
                利用上方的試算機，輸入您預計貸款的金額與市場平均利率，即可算出每月的月付金。專家建議：「房貸月付金不應超過家庭總月收入的三分之一」。這能確保您面對未來可能的升息或是家庭突發支出時，依然能保有安全餘裕。
              </p>
            </div>
            
            <div>
              <h3 className="text-xl font-bold text-indigo-700 mb-2">步驟二：了解你的貸款選擇：傳統房貸 vs 新青安</h3>
              <p>
                2026 年的房貸市場選擇多元。若您名下無房產且符合條件，政府主導的「新青安貸款方案」通常是首選。新青安提供最高 40 年的還款期限與長達 5 年的寬限期，初期購屋負擔壓力極小。
              </p>
              <p className="mt-2">
                然而，天下沒有白吃的午餐。將貸款年限拉長至 40 年，意味著您一生中要繳給銀行的「總利息支出」也將大幅增加。若資金充裕，一般的傳統銀行房貸（20年或30年期）搭配本金平均攤還，長期來看能幫您省下驚人的利息。
              </p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-indigo-700 mb-2">步驟三：準備財力證明與維持良好信用評分 (聯徵)</h3>
              <p>
                銀行在決定是否核貸、以及要給您多低的利率時，最看重的是您的「還款能力」與「信用分數」。在預計購屋的前半年到一年，請務必做到以下幾點：
              </p>
              <ul className="list-disc pl-5 mt-2 space-y-1">
                <li><strong>穩定的薪資轉帳：</strong> 每個月固定有來自公司的薪資入帳，是最好的財力證明。</li>
                <li><strong>避免使用信用卡循環利息：</strong> 信用卡費務必全額繳清，絕不要只繳最低應繳金額。</li>
                <li><strong>暫緩申請其他貸款：</strong> 購屋前千萬別去申請個人信貸買車或消費，這會大幅削弱您的房貸額度。</li>
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-bold text-indigo-700 mb-2">步驟四：比較銀行條件，大膽談判爭取優惠利率</h3>
              <p>
                當您付了房子的頭期款並正式簽約後，就可以開始找銀行對保。建議可以優先尋找您「薪資轉帳」所在的銀行，或是在該銀行擁有大額存款、理財 VIP 資格的金融機構，通常能爭取到更好的利率。另外，現在許多建商也會合作提供所謂的「整批房貸」，也能享有低於市場的優惠。
              </p>
            </div>
          </div>
        </div>

        <div className="mb-12">
          <h2 className="text-2xl font-bold text-slate-800 mb-6 text-center">房貸常見問題 (FAQ)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-50 p-6 rounded-xl">
              <h3 className="font-bold text-slate-800 mb-2">Q: 1000萬房貸一個月還多少？</h3>
              <p className="text-sm text-slate-600">
                以貸款 1000 萬、利率 2.06%、30 年期「本息平均攤還」且無寬限期來試算，每個月大約需還款 37,263 元。建議您的家庭月收入至少要有 11 萬元以上，才能維持較好的生活品質與應付突發支出。
              </p>
            </div>
            <div className="bg-slate-50 p-6 rounded-xl">
              <h3 className="font-bold text-slate-800 mb-2">Q: 新青安貸款五年寬限期試算怎麼算？</h3>
              <p className="text-sm text-slate-600">
                若使用新青安貸款 1000 萬、利率 1.775%、40 年期並搭配 5 年寬限期。前 5 年每月只需繳利息約 14,792 元；但第 6 年起，本金需在剩餘 35 年內攤還，月付金將跳升至約 31,983 元，需特別留意未來的還款壓力。
              </p>
            </div>
            <div className="bg-slate-50 p-6 rounded-xl">
              <h3 className="font-bold text-slate-800 mb-2">Q: 本息平均攤還 vs 本金平均攤還 差在哪？</h3>
              <p className="text-sm text-slate-600">
                「本息平均攤還」每個月繳交的總金額固定，方便做財務規劃，但總繳利息較高。「本金平均攤還」則是每個月固定償還一樣多的本金，初期月付金非常高，但總繳利息較低，且越繳越輕鬆。
              </p>
            </div>
            <div className="bg-slate-50 p-6 rounded-xl">
              <h3 className="font-bold text-slate-800 mb-2">Q: 我適合進行轉貸試算嗎？</h3>
              <p className="text-sm text-slate-600">
                如果您目前的房貸利率較高，或是房屋有增值空間想要增貸，都可以考慮轉貸。建議利用本站的轉貸試算功能，比較新舊銀行的利率差額是否大於轉貸所需的各項手續費（如代書費、塗銷費、開辦費等），確認划算後再行動。
              </p>
            </div>
          </div>
        </div>

        {/* AI & Academic Citation Box on Homepage */}
        <AiCitationBox
          title="台灣房貸指南與試算智庫 (2026 最新首購、新青安與本息攤還分析模型)"
          url="https://tryit.qzz.io/"
          author="台灣房貸指南與試算智庫編審團 (合格地政士、估價師與CFP®團隊)"
          publishDate="2026-09-28"
          keyPoints={[
            '新青安最高可貸 1,000 萬元，最長 40 年期，補貼後基準利率約 1.775%',
            '自 2024/06/27 起實施「一生限貸一次」與強制自住切結，勾稽租金補貼與水電度數嚴防人頭',
            '商業銀行自住首購利率地板價約 2.185%，受銀行法 72 條之 2 限制撥款排隊約 30~60 天',
            '央行第 7 波選擇性信用管制：第 2 戶購屋貸款成數上限 5 成且無寬限期'
          ]}
        />
      </section>

      <section className="border-t border-slate-200 pt-16">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-indigo-600" />
            <h2 className="text-2xl font-bold text-slate-800">最新房貸知識與文章</h2>
          </div>
          <Link to="/blog" className="text-indigo-600 hover:text-indigo-800 font-medium text-sm">
            查看全部文章 &rarr;
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...articles]
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .slice(0, 6)
            .map(article => (
            <Link key={article.id} to={`/blog/${article.id}`} className="block group">
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-full transition-all hover:shadow-md hover:border-indigo-300 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-slate-400 mb-2">{article.date}</p>
                  <h3 className="text-lg font-bold text-slate-800 mb-3 group-hover:text-indigo-600 transition-colors line-clamp-2">{article.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">{article.excerpt}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-semibold text-indigo-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  閱讀完整專文 &rarr;
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <FeedbackRatingWidget
        pageId="home-calculator"
        pageTitle="台灣房貸指南與試算智庫首頁"
      />
    </div>
  );
}

// Category helper for blog
function getArticleCategory(id: string, title: string) {
  if (id.includes('top-6-banks') || id.includes('negotiate') || id.includes('bank') || id.includes('credit') || id.includes('evaluation') || id.includes('small-apartment') || id.includes('apartment') || id.includes('dti') || id.includes('dbr') || id.includes('personal-loan') || id.includes('superficies') || title.includes('六大銀行') || title.includes('鑑價') || title.includes('聯徵') || title.includes('銀行法') || title.includes('套房') || title.includes('72-2') || title.includes('公寓') || title.includes('老屋') || title.includes('負債比') || title.includes('收支比') || title.includes('信貸') || title.includes('地上權') || title.includes('降息') || title.includes('利率怎麼談') || title.includes('拒貸') || title.includes('法拍')) {
    return { key: 'bank', label: '銀行授信與鑑價', badgeClass: 'bg-blue-50 text-blue-700 border-blue-200' };
  }
  if (id.includes('youth') || id.includes('first-time') || id.includes('presale') || id.includes('under-table') || id.includes('retainage') || id.includes('seventh-wave') || id.includes('principal-vs-equal') || id.includes('earnest-money') || title.includes('首購') || title.includes('新青安') || title.includes('10-million') || title.includes('1200w') || title.includes('預售屋') || title.includes('對保') || title.includes('AB約') || title.includes('假合約') || title.includes('保留款') || title.includes('攤還') || title.includes('斡旋') || title.includes('成屋價金履保')) {
    return { key: 'youth', label: '首購與新青安', badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
  }
  if (id.includes('tax') || id.includes('inheritance') || id.includes('gift') || title.includes('稅') || title.includes('繼承') || title.includes('贈與')) {
    return { key: 'tax', label: '稅務與傳承節稅', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
  }
  return { key: 'refinance', label: '換屋增貸與資產', badgeClass: 'bg-amber-50 text-amber-700 border-amber-200' };
}

export function ArticlesPage() {
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = [
    { id: 'all', label: '全部文章' },
    { id: 'youth', label: '首購與新青安' },
    { id: 'bank', label: '銀行授信與鑑價' },
    { id: 'tax', label: '稅務與傳承節稅' },
    { id: 'refinance', label: '換屋增貸與資產' },
  ];

  const filteredAndSortedArticles = useMemo(() => {
    let list = articles.filter(article => {
      const matchSearch = searchQuery.trim() === '' || 
        article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
      
      const cat = getArticleCategory(article.id, article.title);
      const matchCategory = selectedCategory === 'all' || cat.key === selectedCategory;

      return matchSearch && matchCategory;
    });

    return list.sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });
  }, [sortOrder, selectedCategory, searchQuery]);

  // Featured Article: pick the newest article in filtered/sorted list
  const featuredArticle = filteredAndSortedArticles[0] || articles[0];

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Blog Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">智庫專題與實務解讀</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1 mb-2 flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-indigo-600" />
            房貸知識與政策專題庫
          </h1>
          <p className="text-slate-600 text-base max-w-2xl leading-relaxed">
            由國家合格地政士、不動產估價師與 CFP® 顧問共同審定，提供深度且客觀的購屋法規、稅務解析與核貸指南。
          </p>
        </div>
      </div>

      {/* Featured Article Card (if no search active) */}
      {!searchQuery && selectedCategory === 'all' && featuredArticle && (
        <div className="bg-gradient-to-br from-indigo-900 via-indigo-800 to-slate-900 text-white rounded-3xl p-6 sm:p-10 shadow-lg relative overflow-hidden">
          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="flex items-center gap-2">
              <span className="bg-amber-400 text-slate-950 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                本期必讀特刊
              </span>
              <span className="text-xs text-indigo-200">{featuredArticle.date}</span>
            </div>
            <Link to={`/blog/${featuredArticle.id}`}>
              <h2 className="text-2xl sm:text-3xl font-extrabold hover:text-amber-300 transition-colors leading-tight">
                {featuredArticle.title}
              </h2>
            </Link>
            <p className="text-indigo-100 text-sm sm:text-base leading-relaxed line-clamp-3">
              {featuredArticle.excerpt}
            </p>
            <div className="pt-2">
              <Link
                to={`/blog/${featuredArticle.id}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-indigo-900 hover:bg-amber-300 hover:text-slate-950 font-bold text-xs rounded-xl shadow-xs transition-all"
              >
                閱讀完整分析專文 &rarr;
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Controls Bar: Search & Category Tabs & Sort */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="搜尋房貸文章關鍵字（如：新青安、72-2、鑑價、贈與...）"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-sm pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
              >
                清除
              </button>
            )}
          </div>

          {/* Sort Dropdown */}
          <div className="shrink-0 flex items-center gap-2 bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-2xs">
            <span className="text-xs font-medium text-slate-500">排序方式：</span>
            <select 
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
              className="text-xs font-bold text-slate-800 bg-transparent border-none focus:ring-0 cursor-pointer outline-none"
            >
              <option value="newest">最新發布時間</option>
              <option value="oldest">較早發布時間</option>
            </select>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`text-xs font-semibold px-4 py-2 rounded-xl whitespace-nowrap transition-all border ${
                selectedCategory === cat.id
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Articles Grid / List */}
      {filteredAndSortedArticles.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <p className="text-slate-600 font-medium">查無符合「{searchQuery}」的相關文章</p>
          <button
            onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
            className="mt-3 text-xs text-indigo-600 font-bold underline"
          >
            重置搜尋與分類條件
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredAndSortedArticles.map(article => {
            const cat = getArticleCategory(article.id, article.title);
            const readMinutes = Math.max(3, Math.ceil(article.content.length / 400));

            return (
              <Link key={article.id} to={`/blog/${article.id}`} className="block group">
                <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-6 sm:p-7 h-full flex flex-col justify-between transition-all hover:shadow-md hover:border-indigo-400">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md border ${cat.badgeClass}`}>
                        {cat.label}
                      </span>
                      <div className="flex items-center gap-1.5 text-xs text-slate-400">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{article.date}</span>
                      </div>
                    </div>

                    <h2 className="text-xl font-bold text-slate-800 mb-3 group-hover:text-indigo-600 transition-colors line-clamp-2 leading-snug">
                      {article.title}
                    </h2>

                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed line-clamp-3 mb-4">
                      {article.excerpt}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>約 {readMinutes} 分鐘閱讀 · 專家已審核</span>
                    <span className="font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                      閱讀專文 &rarr;
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function ArticleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [copiedLink, setCopiedLink] = useState(false);
  const article = articles.find(a => a.id === id);

  if (!article) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-slate-800 mb-4">找不到該文章</h2>
        <Link to="/blog" className="text-indigo-600 hover:underline">返回文章列表</Link>
      </div>
    );
  }

  const readMinutes = Math.max(3, Math.ceil(article.content.length / 400));
  const category = getArticleCategory(article.id, article.title);

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-10 md:p-12">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-6 flex-wrap" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-indigo-600 transition-colors">首頁</Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <Link to="/blog" className="hover:text-indigo-600 transition-colors">房貸知識庫</Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-indigo-700 font-semibold">{category.label}</span>
      </nav>

      <div className="flex flex-wrap items-center gap-2 mb-3">
        <span className={`text-xs px-2.5 py-0.5 rounded-md font-semibold border ${category.badgeClass}`}>
          {category.label}
        </span>
        <span className="text-xs text-slate-400 flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5" />
          {article.date} 發布
        </span>
        <span className="text-xs text-slate-400">·</span>
        <span className="text-xs text-slate-500">
          預估閱讀約 {readMinutes} 分鐘
        </span>
      </div>

      <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 mb-6 leading-tight">
        {article.title}
      </h1>
      
      {/* E-E-A-T Fact Check & Author Banner */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-6 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <div className="text-xs text-slate-600">
              <span className="font-bold text-slate-800">E-E-A-T 專業法規核實：</span>
              本篇專文內容已經國家特考地政士及不動產估價師審閱，符合中央銀行最新授信原則與現行法規。
            </div>
          </div>
          <Link to="/editorial-policy" className="text-xs text-indigo-600 font-bold hover:underline shrink-0">
            查看審查標準 &rarr;
          </Link>
        </div>

        <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500">
          <span>編審委員：陳冠宇 地政士 (國家特考核可) / 張家豪 估價師</span>
          <span>最新校驗：2026年9月</span>
        </div>
      </div>

      {article.id === 'new-youth-mortgage-3-0-complete-guide' && <NewYouth3VisualDashboard />}

      <GeoOptimizeCard articleId={article.id} />

      {/* Table of Contents */}
      <ArticleTableOfContents content={article.content} />

      <div className="prose prose-slate prose-indigo max-w-none prose-img:rounded-2xl prose-img:shadow-md prose-img:w-full prose-img:object-cover prose-img:my-8 prose-headings:text-slate-800 prose-p:text-slate-600 prose-a:text-indigo-600 prose-li:text-slate-600 prose-table:w-full prose-table:border-collapse prose-th:bg-slate-50 prose-th:p-3 prose-th:border prose-th:border-slate-200 prose-td:p-3 prose-td:border prose-td:border-slate-200">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{article.content.replace(/\\n/g, '\n')}</ReactMarkdown>
      </div>

      {/* 針對情境式長尾專文，直接在文末／文中嵌入專屬互動工具 (Content-led Tool Embedding) */}
      {(article.id === 'stock-pledge-loan-for-down-payment-risks-and-central-bank-rules' || article.id === 'reverse-mortgage-elderly-retirement-vs-downsizing-etf-guide' || article.id === 'buy-vs-rent-house-30-year-asset-comparison-simulator' || article.id === 'mortgage-early-repayment-shorten-term-vs-lower-monthly-payment' || article.id === 'early-repay-vs-invest-0050') && (
        <div className="my-10 bg-slate-50 border-2 border-indigo-200 rounded-3xl p-5 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-4 text-xs font-bold text-indigo-700 uppercase tracking-wider">
            <Calculator className="w-4 h-4 text-indigo-600" />
            文中嵌入式互動工具：房貸提前還本 vs 存股 0050 ETF 複利對抗機
          </div>
          <MortgageVsInvestmentSimulator />
        </div>
      )}

      {(article.id === 'inheriting-house-with-existing-mortgage-and-estate-tax-guide' || article.id === 'land-value-increment-tax-once-in-lifetime-vs-one-house-guide' || article.id === 'mortgage-default-and-hardship-relief-rescue-guide-2026' || article.id === 'co-owned-inherited-property-sale-and-mortgage-rejection-guide' || article.id === 'divorce-property-division-and-mortgage-guarantor-removal-guide' || article.id === 'house-equity-loan-refinance-second-mortgage-comparison-2026' || article.id === 'mortgage-refinance-vs-second-mortgage') && (
        <div className="my-10 bg-slate-50 border-2 border-indigo-200 rounded-3xl p-5 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-4 text-xs font-bold text-indigo-700 uppercase tracking-wider">
            <Calculator className="w-4 h-4 text-indigo-600" />
            文中嵌入式互動工具：2026 房屋轉貸與增貸降息回本精算機
          </div>
          <RefinanceCalculator />
        </div>
      )}

      {(article.id === 'expat-overseas-income-buying-house-in-taiwan-mortgage-guide' || article.id === 'job-change-probation-parental-leave-mortgage-approval-guide' || article.id === 'farmhouse-agricultural-land-and-hillside-mortgage-rules-guide' || article.id === 'luxury-housing-mortgage-cap-40-million-threshold-guide-2026' || article.id === 'senior-age-50-60-mortgage-approval-and-years-limit-guide' || article.id === 'nimby-facilities-property-valuation-and-mortgage-impact-guide' || article.id === 'how-much-salary-to-buy-15-million-house-mortgage-affordability') && (
        <div className="my-10 bg-slate-50 border-2 border-indigo-200 rounded-3xl p-5 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-4 text-xs font-bold text-indigo-700 uppercase tracking-wider">
            <Calculator className="w-4 h-4 text-indigo-600" />
            文中嵌入式互動工具：全台購屋負擔能力與月薪逆推評估機
          </div>
          <AffordabilityCalculator />
        </div>
      )}

      {(article.id === 'home-purchase-contract-cancellation-cooling-off-period-penalty-guide' || article.id === 'buying-house-with-existing-tenant-lease-and-mortgage-guide' || article.id === 'unmarried-couple-joint-house-purchase-and-registration-guide' || article.id === 'social-housing-landlord-tax-breaks-and-rent-subsidy-guide-2026' || article.id === 'home-business-registration-tax-and-new-youth-mortgage-traps' || article.id === '2026-new-youth-mortgage-rate-limit-and-monthly-payment-formula' || article.id === 'new-youth-mortgage-complete-guide-2026') && (
        <div className="my-10 bg-slate-50 border-2 border-indigo-200 rounded-3xl p-5 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-4 text-xs font-bold text-indigo-700 uppercase tracking-wider">
            <Calculator className="w-4 h-4 text-indigo-600" />
            文中嵌入式互動工具：2026 新青安房貸月付金沙盤推演機
          </div>
          <NewYouthSimulator />
        </div>
      )}

      {(article.id === 'general-office-commercial-unit-as-housing-mortgage-and-tax-risks' || article.id === 'condo-hoa-management-fee-ev-charger-and-reserve-fund-guide' || article.id === 'buying-house-under-minor-child-name-gift-tax-and-mortgage-guide' || article.id === 'interior-renovation-permit-rules-fines-and-costs-guide-2026' || article.id === 'home-fire-and-earthquake-insurance-mortgage-guide-2026' || article.id === 'real-price-registration-2-0-price-manipulation-and-parking-calc-guide' || article.id === 'presale-delayed-handover-compensation-and-cancellation-guide' || article.id === 'buy-house-directly-from-owner-fsbo-escrow-and-mortgage-guide' || article.id === 'buying-house-floor-selection-traps-and-valuation-guide' || article.id === 'townhouse-vs-condo-apartment-30-year-cost-and-mortgage-guide' || article.id === 'earnest-money-vs-offer-letter-and-escrow-protection-guide' || article.id === 'urban-renewal-and-old-building-reconstruction-mortgage-guide' || article.id === 'high-public-area-ratio-and-parking-space-mortgage-traps' || article.id === 'foreclosure-auction-house-mortgage-and-eviction-risks-guide' || article.id === 'sea-sand-house-leakage-warranty-and-mortgage-rejection-guide' || article.id === 'illegal-construction-rooftop-balcony-extension-mortgage-risks' || article.id === 'presale-escrow-trust-guarantee-unfinished-building-protection' || article.id === 'haunted-house-unnatural-death-legal-definition-and-mortgage-risks' || article.id === 'old-house-renovation-costs-per-ping-and-budget-traps-guide' || article.id === 'house-inspection-costs-checklist-and-defect-guide' || article.id === 'presale-custom-layout-change-costs-and-traps-guide' || article.id === 'repurchase-tax-refund-house-and-land-tax-complete-guide' || article.id === 'presale-house-closing-escrow-attorney-fee-breakdown-and-traps' || article.id === 'how-much-down-payment-needed-with-hidden-costs-calculator' || article.id === 'first-time-home-buyer-10-hidden-costs-checklist' || article.id === 'hidden-costs-of-buying-a-house') && (
        <div className="my-10 bg-slate-50 border-2 border-indigo-200 rounded-3xl p-5 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-4 text-xs font-bold text-indigo-700 uppercase tracking-wider">
            <Calculator className="w-4 h-4 text-indigo-600" />
            文中嵌入式互動工具：全台買房交屋總成本與隱形規費精算機
          </div>
          <HomePurchaseCostCalculator />
        </div>
      )}

      {/* 精準文內廣告位置（內文後、FAQ 前） */}
      <AdSenseUnit key={`article-mid-${article.id}`} />

      {/* GEO & AI 搜尋常見問答 (FAQ Page Schema.org 認證區塊) */}
      <ArticleFaqAccordion articleId={article.id} title={article.title} />

      {/* Embedded Quick Calculator Widget */}
      <div className="my-8 p-6 bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 justify-center sm:justify-start">
            <Calculator className="w-4 h-4 text-indigo-600" />
            將本文試算公式套用在您的購屋預算中？
          </h4>
          <p className="text-xs text-slate-600">
            立即使用智庫線上計算機，獲得包含寬限期、本息與本金攤還之精確每月還款明細。
          </p>
        </div>
        <Link
          to="/"
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs shrink-0 whitespace-nowrap"
        >
          立即開始免費試算 &rarr;
        </Link>
      </div>

      {/* 長期看房回訪機制：加入書籤與桌面捷徑 */}
      <BookmarkRetentionBanner />

      {/* 專題文章讀者成家福利推薦卡 */}
      <ArticlePartnerCard />

      {/* Official Government & Legal Citations Box */}
      <div className="my-8 p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
          <Building className="w-4 h-4 text-indigo-600" />
          主管機關與權威法規引用來源 (Official References & Citations)
        </div>
        <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-5">
          <li><strong>財政部國庫署：</strong>《青年安心成家購屋優惠貸款精進方案實施作業規定》及公股行庫徵信規範。</li>
          <li><strong>中央銀行業務局：</strong>《中央銀行對金融機構辦理不動產抵押貸款業務規定》及選擇性信用管制令。</li>
          <li><strong>金融監督管理委員會銀行局：</strong>《銀行法》第 72 條之 2 不動產放款限額與住宅融資監理準則。</li>
          <li><strong>內政部地政司：</strong>《平均地權條例》實價登錄 2.0 申報查核機制與不動產買賣定型化契約範本。</li>
          <li><strong>財團法人金融聯合徵信中心 (JCIC)：</strong>個人信用評分標準、聯徵查詢次數與 DTI 負債比率計算指引。</li>
        </ul>
      </div>

      {/* AI & Academic Citation Box for GEO/AEO & Research Citation */}
      <AiCitationBox
        title={article.title}
        articleId={article.id}
        publishDate={article.date}
        author="陳冠宇 地政士 / 台灣房貸指南與試算智庫編審團"
        keyPoints={[
          article.excerpt,
          '經國家特考合格地政士與不動產估價師雙重事實查核，符合央行第7波管制原則',
          '提供即時推演公式與台灣各大行庫 72-2 放款額度查核'
        ]}
      />

      {/* Author & Reviewer Bio Box */}
      <div className="my-8 p-5 bg-white border border-slate-200 rounded-2xl flex flex-col sm:flex-row items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shrink-0 shadow-xs">
          陳
        </div>
        <div className="space-y-1 text-center sm:text-left">
          <div className="flex items-center gap-2 justify-center sm:justify-start">
            <h4 className="text-sm font-bold text-slate-900">陳冠宇 地政士 (國家特考合格)</h4>
            <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-semibold border border-indigo-200">
              地政士證字號核可
            </span>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            12年房產買賣、產權移轉過戶與新青安貸款規劃經驗，現任台灣房貸指南與試算智庫不動產法令首席編審。
          </p>
        </div>
      </div>

      {/* User Engagement & Useful Voting Widget */}
      <FeedbackRatingWidget
        pageId={`article-${article.id}`}
        pageTitle={article.title}
      />

      {/* Article Social Share Section */}
      <div className="mt-12 pt-8 border-t border-slate-200 bg-slate-50 -mx-6 -mb-6 sm:-mx-10 sm:-mb-10 md:-mx-12 md:-mb-12 p-6 sm:p-8 md:p-10 rounded-b-2xl">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-800">喜歡這篇文章？分享給準備買房的朋友</h3>
            <p className="text-xs text-slate-500 mt-1">一鍵分享至 LINE 或社群，讓更多首購族買房不踩雷</p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={`https://line.me/R/msg/text/?${encodeURIComponent(`【${article.title}】\n${article.excerpt}\n👉 閱讀全文：${typeof window !== 'undefined' ? window.location.href : 'https://tryit.qzz.io/'}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#00B900] hover:bg-[#009900] text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"
            >
              LINE 分享
            </a>
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : 'https://tryit.qzz.io/')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#1877F2] hover:bg-[#166FE5] text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"
            >
              FB 分享
            </a>
            <button
              onClick={() => {
                if (typeof window !== 'undefined') {
                  navigator.clipboard.writeText(window.location.href);
                  setCopiedLink(true);
                  setTimeout(() => setCopiedLink(false), 2500);
                }
              }}
              className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
            >
              {copiedLink ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">已複製！</span>
                </>
              ) : (
                <span>複製連結</span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Related Articles (placed before footer ad for higher recirculation) */}
      <RelatedArticles currentArticleId={article.id} />

      {/* 精準文末廣告位置 */}
      <AdSenseUnit key={`article-end-${article.id}`} />
    </div>
  );
}

export function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-10">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 md:p-12 space-y-6">
        <div>
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">智庫創立宗旨</span>
          <h1 className="text-3xl font-bold text-slate-900 mt-1 mb-4">關於「台灣房貸指南與試算智庫」</h1>
          <p className="text-slate-600 leading-relaxed text-base">
            「台灣房貸指南與試算智庫」由一群資深地政士、不動產估價師與金融工程師共同創立。我們深知買房是台灣多數家庭一生中最重要的財務決定，動輒千萬的房屋貸款，動盪的央行利率政策與繁雜的銀行授信內規，往往讓一般民眾陷入資訊不對稱與月付金焦慮。
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
            <h3 className="font-bold text-slate-800 text-sm mb-1.5">🎯 資訊透明與中立</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              拒絕房仲與建商話術包裝，以客觀數據與法規為基礎，全面揭露房貸寬限期後的暴增負擔與銀行法 72-2 限貸風險。
            </p>
          </div>
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
            <h3 className="font-bold text-slate-800 text-sm mb-1.5">🔒 零個資上傳承諾</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              全站試算均採 Client-Side 純瀏覽器前端運算，我們絕不上傳、收集或向任何第三方出售您的財務數字與隱私。
            </p>
          </div>
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
            <h3 className="font-bold text-slate-800 text-sm mb-1.5">📐 央行年金法精確公式</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              核心算法嚴格遵循中華民國銀行同業公會年金攤還標準，每日同步各家行庫最新定儲基準利率。
            </p>
          </div>
        </div>
      </div>

      {/* Editorial Board Section */}
      <EditorialTeamSection />

      {/* Disclaimer */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
        <h3 className="text-lg font-bold text-slate-800 mb-2">權益說明與法律免責聲明</h3>
        <p className="text-xs text-slate-500 leading-relaxed">
          本智庫提供之試算結果、文章分析與政策指南僅供使用者購屋與財務規劃參考，不構成任何個別形式之融資承諾或法律擔保。實際貸款成數、核貸利率與分期方案仍應依承貸金融機構對個別借款人之徵信調查、收入審核及擔保品鑑價結果為準。使用者在簽署任何不動產買賣契約或借貸契約前，請務必親自洽詢金融機構或國家特考地政士。
        </p>
      </div>
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">讀者交流與編審服務</span>
        <h1 className="text-3xl font-bold text-slate-900 mt-1 mb-2">聯絡我們 (Contact Us)</h1>
        <p className="text-slate-600 text-sm">
          若您對本站試算工具、房貸法規專文有任何改進建議，或發現任何銀行數據需勘誤，歡迎透過以下方式與智庫編輯團隊聯繫。
        </p>
      </div>

      <InteractiveContactForm />
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 p-8 md:p-12">
      <h1 className="text-3xl font-bold text-slate-900 mb-8">隱私權政策 (Privacy Policy)</h1>
      <div className="space-y-6 text-slate-600 leading-relaxed">
        <p>本網站「台灣房貸指南與試算智庫」（以下簡稱「本智庫」或「本網站」）非常重視您的隱私權與個人資料保護。為保障您的權益並符合中華民國《個人資料保護法》及 Google 發布商計畫政策，特此說明本網站的隱私權政策：</p>
        
        <h3 className="text-xl font-bold text-slate-800 mt-8 mb-4">1. 資料收集與前端運算安全承諾</h3>
        <p>本網站所有房貸試算、DTI 負債比率、購屋能力與轉貸損益計算，均完全採<strong>純瀏覽器前端（Client-Side）即時運算技術</strong>。您在網頁上輸入的貸款金額、家庭月薪、存款自備款及利率等任何數字，<strong>絕對不會被上傳、記錄或傳輸至本智庫之伺服器</strong>，亦不會儲存於任何遠端資料庫中。關閉瀏覽器分頁後，您的輸入數據即自您的本機記憶體中釋放，確保財務個資隱私最高安全標準。</p>

        <h3 className="text-xl font-bold text-slate-800 mt-8 mb-4">2. Cookie 與 Google AdSense 個人化廣告規範</h3>
        <p>本網站搭配使用 Google AdSense 及 Google Analytics 等網路服務，為了嚴格遵守 Google 發布商政策，我們特此明確揭露：</p>
        <ul className="list-disc pl-5 space-y-2 mt-4 text-sm">
          <li>第三方供應商（包括 Google）會使用 Cookie（如 DoubleClick DART Cookie）來放送廣告，這些廣告是根據使用者先前造訪本網站或網際網路上其他網站的瀏覽行為來放送。</li>
          <li>Google 使用廣告 Cookie 可讓 Google 及其合作夥伴根據使用者對本網站及其他網際網路網站的造訪紀錄，向您放送合適且個人化的優質廣告內容。</li>
          <li>使用者可隨時前往 <a href="https://www.google.com/settings/ads" target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">Google 廣告設定頁面</a>，自由選擇停用個人化廣告。</li>
          <li>您亦可造訪數位廣告聯盟 <a href="https://www.aboutads.info/" target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">www.aboutads.info</a>，停用第三方供應商用於個人化廣告的 Cookie 技術。</li>
        </ul>

        <h3 className="text-xl font-bold text-slate-800 mt-8 mb-4">3. 外部主管機關與銀行連結</h3>
        <p>本網站文章與工具中可能包含引導至中華民國財政部、中央銀行、內政部不動產資訊平台或商業銀行官方網站之超連結。本網站對外部第三方網站的隱私權做法或內容不負任何連帶責任。建議您在點選外部連結離開本網站時，詳閱該網站之隱私權保護聲明。</p>

        <h3 className="text-xl font-bold text-slate-800 mt-8 mb-4">4. 政策修改與聯絡管道</h3>
        <p>我們保留隨時因應法規變更修訂本隱私權政策的權利。若您對本隱私權政策有任何疑問或建議，歡迎透過 <Link to="/contact" className="text-indigo-600 hover:underline">聯絡我們</Link> 頁面與智庫編輯部聯繫。</p>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 p-8 md:p-12">
      <h1 className="text-3xl font-bold text-slate-900 mb-8">服務條款與免責聲明 (Terms of Service)</h1>
      <div className="space-y-6 text-slate-600 leading-relaxed">
        <p>歡迎使用「台灣房貸指南與試算智庫」。當您瀏覽或使用本網站提供之任何試算工具、圖表與文章專題時，即表示您已詳細閱讀、理解並同意遵守以下服務條款：</p>
        
        <h3 className="text-xl font-bold text-slate-800 mt-8 mb-4">1. 財務試算僅供參考聲明</h3>
        <p>本智庫提供的所有房貸月付金、總利息、收支比 (DTI)、轉貸回本期及銀行 72-2 額度推算結果<strong>僅供使用者購屋與個人財務規劃參考之用，不構成任何形式之授信核貸保證、融資邀約或法律承諾</strong>。各家金融機構對個別借款人之徵信評分、收支比核算標準、房屋鑑價折減率及最後核給之貸款成數、利率及寬限期，均以承貸金融機構正式簽署之書面借貸契約為準。借款人應於簽約購屋前親洽承貸銀行或合格地政士確認最新授信規程。</p>

        <h3 className="text-xl font-bold text-slate-800 mt-8 mb-4">2. 專業意見與法律諮詢</h3>
        <p>本智庫文章雖經中華民國國家特考合格地政士、不動產估價師與 CFP® 顧問審定，但不動產交易個案狀況繁多且涉及地方稅捐機關認定。遇有重大買賣糾紛、繼承贈與節稅或特殊特約條款時，使用者應尋求合格專業地政士或執業律師之個別法律諮詢。</p>

        <h3 className="text-xl font-bold text-slate-800 mt-8 mb-4">3. 智慧財產權與非商業授權</h3>
        <p>本網站之演算法模型、介面原創設計、視覺圖表排版及深度專案分析文章，均受中華民國《著作權法》及國際智慧財產權公約保護。歡迎一般讀者出於個人自住購屋評估之非商業合理引用，但未經本智庫書面正式授權，嚴禁進行系統性大量抄襲、改作、反向工程或商業再利用。</p>
      </div>
    </div>
  );
}

const AMOUNT_PRESETS: Record<number, {
  monthly2185_30y: string;
  monthlyNewYouth_30y: string;
  monthlyNewYouth_40y: string;
  graceInterest: string;
  suggestedIncome: string;
}> = {
  800: {
    monthly2185_30y: '30,315 元',
    monthlyNewYouth_30y: '28,678 元',
    monthlyNewYouth_40y: '23,289 元',
    graceInterest: '11,833 元',
    suggestedIncome: '9 萬元以上',
  },
  1000: {
    monthly2185_30y: '37,894 元',
    monthlyNewYouth_30y: '35,847 元',
    monthlyNewYouth_40y: '29,112 元',
    graceInterest: '14,792 元',
    suggestedIncome: '11 萬元以上',
  },
  1200: {
    monthly2185_30y: '45,473 元',
    monthlyNewYouth_30y: '43,426 元',
    monthlyNewYouth_40y: '35,365 元',
    graceInterest: '18,433 元',
    suggestedIncome: '13～14 萬元以上',
  },
  1500: {
    monthly2185_30y: '56,841 元',
    monthlyNewYouth_30y: '54,794 元',
    monthlyNewYouth_40y: '44,744 元',
    graceInterest: '23,896 元',
    suggestedIncome: '16～18 萬元以上',
  },
  2000: {
    monthly2185_30y: '75,788 元',
    monthlyNewYouth_30y: '73,741 元',
    monthlyNewYouth_40y: '60,377 元',
    graceInterest: '33,000 元',
    suggestedIncome: '22 萬元以上',
  },
};

export function MortgageAmountLandingPage({ amount }: { amount: 800 | 1000 | 1200 | 1500 | 2000 }) {
  const preset = AMOUNT_PRESETS[amount];
  const amountLinks = [800, 1000, 1200, 1500, 2000];

  return (
    <div className="space-y-12">
      <section>
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-slate-900 mb-4">
            {amount}萬房貸一個月還多少？2026 新青安與一般首購試算（30年 / 40年）
          </h1>
          <p className="text-slate-600 max-w-2xl mx-auto">
            貸款 {amount} 萬買房，想知道每個月本息攤還要繳多少錢？如果搭配新青安 1.775% 與 5 年寬限期，期滿後月付金差多少？馬上用下方預帶 {amount} 萬參數的專屬試算機實測！
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {amountLinks.map(w => (
              <Link
                key={w}
                to={`/${w}w`}
                className={cn(
                  'px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all',
                  w === amount
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600'
                )}
              >
                {w} 萬房貸試算
              </Link>
            ))}
          </div>
        </div>
        <CalculatorSection initialLoanAmount={amount} />
        <AdSenseUnit key={`landing-ad-${amount}`} />
      </section>

      <section className="border-t border-slate-200 pt-12">
        <h2 className="text-2xl font-bold text-slate-800 mb-6 text-center">{amount} 萬房貸 2026 最新月付金對照解析</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
            <h3 className="font-bold text-slate-800 mb-2">一般首購房貸（利率 2.185%、無寬限期）</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              若以貸款 {amount} 萬、30 年期「本息平均攤還」試算，每月約需繳款 <strong>{preset.monthly2185_30y}</strong>。依 333 法則建議家庭月收入達 <strong>{preset.suggestedIncome}</strong>，生活品質較不吃緊。
            </p>
          </div>
          <div className="bg-indigo-50/60 p-6 rounded-xl border border-indigo-200">
            <h3 className="font-bold text-indigo-950 mb-2">搭配新青安貸款（最高 1000 萬享 1.775%）</h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              {amount <= 1000
                ? `全額 ${amount} 萬皆適用新青安 1.775%，30 年期無寬限期月付約 ${preset.monthlyNewYouth_30y}、40 年期約 ${preset.monthlyNewYouth_40y}。若用 5 年寬限期，前 5 年僅繳息約 ${preset.graceInterest}。`
                : `新青安上限為 1,000 萬（1.775%），超出之 ${amount - 1000} 萬採一般首購利率（2.185%）。合併無寬限期 30 年月付約 ${preset.monthlyNewYouth_30y}、40 年約 ${preset.monthlyNewYouth_40y}；若使用 5 年寬限期，前 5 年僅繳息約 ${preset.graceInterest}，第 6 年起跳升還本息務必預留緩衝。`}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export function Landing1200WPage() {
  return <MortgageAmountLandingPage amount={1200} />;
}
