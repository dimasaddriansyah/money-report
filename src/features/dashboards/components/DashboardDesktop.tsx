import { useMemo, useState } from "react";
import DashboardLayout from "./DashboardLayout";
import type { Transaction } from "../../transactions/types/transaction";
import type { Account } from "../../accounts/types/account";
import type { Category } from "../../categories/types/category";
import type { Budget } from "../../budgets/types/budget";
import { getAccountsImg, getCategoriesImg, getGreeting } from "../../../shared/utils/style.helper";
import { useDashboardFilter } from "../hooks/useDashboardFilter";
import Dropdown from "../../../shared/ui/dropdowns";
import {
  Add01Icon,
  ArrowDown01Icon,
  ArrowRight01Icon,
  Calendar03Icon,
  CreditCardIcon,
  DollarCircleIcon,
  Exchange01Icon,
  Invoice01Icon,
  MoneyReceive01Icon,
  MoneySend01Icon,
  Note05Icon,
  Wallet01Icon,
  ArrowDataTransferHorizontalIcon,
  RepeatIcon,
  FlashIcon,
  Cancel01Icon,
} from "hugeicons-react";
import { PERIOD_OPTIONS } from "../../../shared/constants/period.constant";
import { useDashboardData } from "../hooks/useDashboardData";
import DashboardComponentChartDailyExpense from "./DashboardComponentChartDailyExpense";
import DashboardSectionRecentTransactions from "./DashboardSectionRecentTransactions";
import DashboardSectionRecurringTransactions from "./DashboardSectionRecurringTransactions";
import DashboardSectionTopExpenses from "./DashboardSectionTopExpenses";
import DashboardSectionLayoutCategoryExpense from "./DashboardSectionLayoutCategoryExpense";
import { useBalance } from "../../../shared/context/BalanceContext";
import { useAuth } from "../../auth/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { formatBalance, formatCurrency, toDate } from "../../../shared/utils/format.helper";
import { getBudgetByPeriod } from "../../budgets/utils/getBudgetByPeriod.helper";
import { useTransactionPeriod } from "../../transactions/hooks/useTransactionPeriod";
import ComponentTransactionFormModal from "../../transactions/components/ComponentTransactionFormModal";
import { useTransactionActions } from "../../transactions/hooks/useTransactionActions";
import { useRecurringTransactions } from "../../transactions/hooks/useRecurringTransactions";
import { isDueToday } from "../../transactions/utils/recurring.helper";
import type { FormData } from "../../transactions/utils/transaction.form.helper";
import { toast } from "sonner";

type Props = {
  transactions: Transaction[];
  accounts: Account[];
  categories: Category[];
  budgets?: Budget[];
  loading: boolean;
  refetch: () => Promise<void>;
};

export default function DashboardDesktop({
  transactions,
  accounts,
  categories,
  budgets = [],
  refetch,
}: Props) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { hideBalance } = useBalance();

  const { recurringTransactions } = useRecurringTransactions();
  const dueRecurringCount = useMemo(
    () => recurringTransactions.filter((r) => isDueToday(r)).length,
    [recurringTransactions]
  );

  const [trxModal, setTrxModal] = useState<
    | { type: "create"; data?: Partial<Transaction> }
    | { type: "edit"; data: Transaction }
    | null
  >(null);
  const { createTransaction, updateTransaction, loading: actionLoading } = useTransactionActions(refetch);

  async function handleTransactionSubmit(formData: FormData) {
    try {
      if (trxModal?.type === "edit") {
        const result = await updateTransaction(formData);
        toast.success("Updated", { description: result.message });
      } else {
        const result = await createTransaction(formData);
        toast.success("Success", { description: result.message });
      }
      setTrxModal(null);
    } catch (error: unknown) {
      let message = "Failed to save transaction";
      if (error instanceof Error) message = error.message;
      toast.error("Failed to save transaction", {
        description: message,
        duration: 2000,
      });
    }
  }

  const {
    period,
    setPeriod,
    selectedAccount,
    setSelectedAccount,
    selectedCategory,
    setSelectedCategory,
    filteredTransactions,
  } = useDashboardFilter({ transactions });

  const selectedAccountData = accounts.find((acc) => acc.id === selectedAccount);
  const selectedCategoryData = categories.find((cat) => cat.id === selectedCategory);

  const isFilterActive =
    period !== "month" || selectedAccount !== null || selectedCategory !== null;

  const handleResetFilters = () => {
    setPeriod("month");
    setSelectedAccount(null);
    setSelectedCategory(null);
  };

  const { start: budgetPeriodStart, end: budgetPeriodEnd } = useTransactionPeriod(true);

  const dashboardFiltered = useDashboardData({
    transactions: filteredTransactions,
    accounts,
    categories,
    refetch,
    period,
  });

  const dashboardAll = useDashboardData({
    transactions,
    accounts,
    categories,
    refetch,
    period,
  });

  // Calculate Net Cashflow
  const netCashflow =
    dashboardFiltered.summary.totalIncome - dashboardFiltered.summary.totalExpense;

  // Calculate Monthly Spending Limit synced with Budget feature
  const { budgetTarget, spentThisMonth, budgetPercent } = useMemo(() => {
    // 1. Try matching with the app's budget period (25th - 24th) as used in Budgets page
    const budgetData = getBudgetByPeriod(budgets, budgetPeriodStart, budgetPeriodEnd);
    const primaryAmount = budgetData.primary?.amount ?? 0;
    const detailsTotal = budgetData.details.reduce((sum, b) => sum + b.amount, 0);

    let target = primaryAmount > 0 ? primaryAmount : detailsTotal;

    // 2. If 0, fallback to calendar month (1st - end of month)
    if (target === 0) {
      const now = new Date();
      const startCal = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
      const endCal = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
      const calBudgets = getBudgetByPeriod(budgets, startCal, endCal);
      const calPrimary = calBudgets.primary?.amount ?? 0;
      const calDetails = calBudgets.details.reduce((sum, b) => sum + b.amount, 0);
      target = calPrimary > 0 ? calPrimary : calDetails;
    }

    // 3. If still 0 and user has budgets, check latest primary or total details
    if (target === 0 && budgets.length > 0) {
      const primary = budgets.find((b) => !b.accountId && b.remark === "Budget");
      if (primary?.amount && primary.amount > 0) {
        target = primary.amount;
      } else {
        const details = budgets.filter((b) => !!b.accountId);
        target = details.reduce((sum, b) => sum + b.amount, 0);
      }
    }

    // Actual expense in active budget period
    const transactionsInBudgetPeriod = transactions.filter((trx) => {
      if (trx.typeId !== "TP002") return false;
      const d = toDate(trx.date);
      return d && d >= budgetPeriodStart && d <= budgetPeriodEnd;
    });

    const spentInPeriod = transactionsInBudgetPeriod.reduce(
      (sum, trx) => sum + trx.amount,
      0
    );

    const spent =
      spentInPeriod > 0
        ? spentInPeriod
        : dashboardFiltered.summary.totalExpense;

    const percent =
      target > 0 ? Math.min(100, Math.round((spent / target) * 100)) : 0;

    return {
      budgetTarget: target,
      spentThisMonth: spent,
      budgetPercent: percent,
    };
  }, [
    budgets,
    budgetPeriodStart,
    budgetPeriodEnd,
    transactions,
    dashboardFiltered.summary.totalExpense,
  ]);

  const handleRefresh = async () => {
    try {
      await refetch();
    } catch (error) {
      console.error("Gagal merefresh data dashboard:", error);
    }
  };

  return (
    <DashboardLayout>
      {/* 1. Header Greeting & Quick Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {getGreeting()}, {user?.displayName || "Dimas"}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Stay on top of your cashflow, monitor spending, and track financial status.
          </p>
        </div>

        {/* Pill Dropdowns: Period, Account, Category */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Period Filter */}
          <Dropdown
            width="w-52"
            trigger={({ toggle }) => (
              <button
                onClick={toggle}
                className="flex items-center gap-2 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-medium text-slate-700 shadow-2xs transition cursor-pointer"
              >
                <Calendar03Icon size={14} className="text-slate-400" />
                <span>
                  {PERIOD_OPTIONS.find((item) => item.value === period)?.label ?? "Period"}
                </span>
                <ArrowDown01Icon size={14} className="text-slate-400 ms-auto" />
              </button>
            )}
          >
            {({ close }) => (
              <>
                {PERIOD_OPTIONS.map((item) => (
                  <div
                    key={item.value}
                    onClick={() => {
                      setPeriod(item.value);
                      close();
                    }}
                    className={`px-4 py-2.5 text-xs border-b border-slate-50 cursor-pointer transition ${period === item.value
                      ? "bg-slate-100 font-semibold text-black"
                      : "text-slate-500 hover:bg-slate-50 hover:text-black"
                      }`}
                  >
                    {item.label}
                  </div>
                ))}
              </>
            )}
          </Dropdown>

          {/* Account Filter */}
          <Dropdown
            width="w-56"
            trigger={({ toggle }) => (
              <button
                onClick={toggle}
                className="flex items-center gap-2 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-medium text-slate-700 shadow-2xs transition cursor-pointer"
              >
                <CreditCardIcon size={14} className="text-slate-400" />
                <span className="truncate max-w-28">
                  {selectedAccountData?.name ?? "All Accounts"}
                </span>
                <ArrowDown01Icon size={14} className="text-slate-400 ms-auto" />
              </button>
            )}
          >
            {({ close }) => (
              <div className="max-h-56 overflow-y-auto">
                <div
                  onClick={() => {
                    setSelectedAccount(null);
                    close();
                  }}
                  className={`px-4 py-2.5 text-xs border-b border-slate-50 cursor-pointer ${!selectedAccount ? "bg-slate-100 font-semibold" : "text-slate-500 hover:bg-slate-50"
                    }`}
                >
                  All Accounts
                </div>
                {accounts.map((acc) => (
                  <div
                    key={acc.id}
                    onClick={() => {
                      setSelectedAccount(acc.id);
                      close();
                    }}
                    className={`flex items-center gap-2.5 px-4 py-2 text-xs border-b border-slate-50 cursor-pointer ${selectedAccount === acc.id
                      ? "bg-slate-100 font-semibold"
                      : "text-slate-500 hover:bg-slate-50"
                      }`}
                  >
                    <img src={getAccountsImg(acc.name)} className="w-5 h-5 object-contain" alt="" />
                    <span>{acc.name}</span>
                  </div>
                ))}
              </div>
            )}
          </Dropdown>

          {/* Category Filter */}
          <Dropdown
            width="w-56"
            trigger={({ toggle }) => (
              <button
                onClick={toggle}
                className="flex items-center gap-2 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-medium text-slate-700 shadow-2xs transition cursor-pointer"
              >
                <Note05Icon size={14} className="text-slate-400" />
                <span className="truncate max-w-28">
                  {selectedCategoryData?.name ?? "All Categories"}
                </span>
                <ArrowDown01Icon size={14} className="text-slate-400 ms-auto" />
              </button>
            )}
          >
            {({ close }) => (
              <div className="max-h-56 overflow-y-auto">
                <div
                  onClick={() => {
                    setSelectedCategory(null);
                    close();
                  }}
                  className={`px-4 py-2.5 text-xs border-b border-slate-50 cursor-pointer ${!selectedCategory ? "bg-slate-100 font-semibold" : "text-slate-500 hover:bg-slate-50"
                    }`}
                >
                  All Categories
                </div>
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      close();
                    }}
                    className={`flex items-center gap-2.5 px-4 py-2 text-xs border-b border-slate-50 cursor-pointer ${selectedCategory === cat.id
                      ? "bg-slate-100 font-semibold"
                      : "text-slate-500 hover:bg-slate-50"
                      }`}
                  >
                    <img src={getCategoriesImg(cat.name)} className="w-5 h-5 object-contain" alt="" />
                    <span>{cat.name}</span>
                  </div>
                ))}
              </div>
            )}
          </Dropdown>

          {/* Reset Filter Button */}
          {isFilterActive && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="flex items-center gap-1.5 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/80 rounded-xl text-xs font-semibold shadow-2xs transition cursor-pointer"
              title="Reset semua filter ke awal"
            >
              <Cancel01Icon size={14} />
              <span>Reset Filter</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Main 12-Column Bento Grid Layout */}
      <div className="grid grid-cols-12 gap-6 items-start">
        {/* ================= LEFT COLUMN (Col 1-4) ================= */}
        <div className="col-span-12 xl:col-span-4 flex flex-col gap-6">
          {/* Card 1: Total Balance & Wallets */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col gap-5">
            {/* Balance Header */}
            <div>
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                <span className="font-medium text-slate-500">Total Balance</span>
                <div className="flex gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-semibold text-[10px] uppercase tracking-wider">IDR</span>
                  <span
                    onClick={handleRefresh}
                    className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-[10px] tracking-wider cursor-pointer transition">
                    <Exchange01Icon size={12} /> REFRESH</span>
                </div>
              </div>

              <div className="text-3xl font-extrabold text-slate-900 tracking-tight tabular-nums">
                {formatBalance(formatCurrency(dashboardAll.summary.balance), hideBalance)}
              </div>

              {/* Net Cashflow indicator */}
              <div className="flex items-center gap-2 mt-2">
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md ${netCashflow >= 0
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                    : "bg-rose-50 text-rose-700 border border-rose-200/60"
                    }`}
                >
                  {netCashflow >= 0 ? "↑ Surplus" : "↓ Defisit"} {formatCurrency(Math.abs(netCashflow))}
                </span>
                <span className="text-[11px] text-slate-400">periode ini</span>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="grid grid-cols-2 gap-2.5">
               <button
                onClick={() => setTrxModal({ type: "create", data: { typeId: "TP002" } })}
                className="flex items-center justify-center gap-2 px-3 py-2.5 bg-slate-900 hover:bg-black text-white text-xs font-semibold rounded-xl transition shadow-xs cursor-pointer"
              >
                <Add01Icon size={15} />
                <span>Transaksi</span>
              </button>
              <button
                onClick={() => setTrxModal({ type: "create", data: { typeId: "TP003" } })}
                className="flex items-center justify-center gap-2 px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl transition cursor-pointer"
              >
                <ArrowDataTransferHorizontalIcon size={15} />
                <span>Transfer</span>
              </button>
            </div>

            {/* Wallets / Accounts Section */}
            <div className="pt-2 border-t border-slate-100 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Wallet01Icon size={14} className="text-slate-400" />
                  Wallets & Accounts ({dashboardAll.accountsWithBalance.length})
                </span>
                <button
                  onClick={() => navigate("/accounts")}
                  className="text-[11px] font-medium text-slate-400 hover:text-black transition cursor-pointer">
                  Manage
                </button>
              </div>

              {/* Accounts list (Finexy card stack style) */}
              <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto no-scrollbar">
                {dashboardAll.accountsWithBalance.map((acc) => (
                  <div
                    key={acc.id}
                    onClick={() => setSelectedAccount(acc.id)}
                    className={`flex items-center justify-between p-2.5 rounded-xl border transition cursor-pointer ${selectedAccount === acc.id
                      ? "bg-slate-50 border-black/30 shadow-2xs"
                      : "bg-slate-50/60 hover:bg-slate-50 border-slate-100"
                      }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <img
                        src={getAccountsImg(acc.name)}
                        alt={acc.name}
                        className="w-7 h-7 object-contain shrink-0"
                      />
                      <div className="flex flex-col min-w-0 flex-1 gap-1">
                        <div className="flex justify-between">
                          <span className="text-xs text-black truncate">{acc.name}</span>
                          <span className="text-[10px] font-medium text-emerald-600">Active</span>
                        </div>
                        <div className="text-xs font-bold text-slate-900 tabular-nums">{formatBalance(formatCurrency(acc.balance), hideBalance)}</div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Card 2: Monthly Spending Limit (Budget Tracker) */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-800">Monthly Spending Limit</span>
                <p className="text-[11px] text-slate-400">Realisasi budget bulan ini</p>
              </div>
              <button
                onClick={() => navigate("/budgets")}
                className="text-[11px] font-medium text-slate-500 hover:text-black transition cursor-pointer"
              >
                Manage
              </button>
            </div>

            {budgetTarget > 0 ? (
              <div className="flex flex-col gap-2 pt-1">
                {/* Progress bar */}
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${budgetPercent >= 100
                      ? "bg-rose-500"
                      : budgetPercent >= 80
                        ? "bg-amber-500"
                        : "bg-slate-900"
                      }`}
                    style={{ width: `${Math.min(100, budgetPercent)}%` }}
                  />
                </div>
                {/* Numbers */}
                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-600 font-semibold tabular-nums">
                    {formatBalance(formatCurrency(spentThisMonth), hideBalance)}
                    <span className="text-slate-400 font-normal"> spent out of </span>
                    {formatBalance(formatCurrency(budgetTarget), hideBalance)}
                  </span>
                  <span
                    className={`font-bold text-[11px] px-1.5 py-0.5 rounded ${budgetPercent >= 100
                      ? "bg-rose-50 text-rose-600"
                      : "bg-slate-100 text-slate-700"
                      }`}
                  >
                    {budgetPercent}%
                  </span>
                </div>
              </div>
            ) : (
              <div className="py-2 flex items-center justify-between text-xs text-slate-500">
                <span>Belum ada target budget bulan ini.</span>
                <button
                  onClick={() => navigate("/budgets")}
                  className="text-xs font-semibold text-black hover:underline cursor-pointer"
                >
                  + Atur Budget
                </button>
              </div>
            )}
          </div>

          {/* Card 3: Category Expense Breakdown */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-800">Category Expenses</span>
                <p className="text-[11px] text-slate-400">Proporsi pengeluaran per kategori</p>
              </div>
            </div>
            <div className="pt-1">
              <DashboardSectionLayoutCategoryExpense
                transactions={filteredTransactions}
                categories={categories}
              />
            </div>
          </div>

          {/* Card 4: Top Expenses */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col gap-3">
            <DashboardSectionTopExpenses
              transactions={filteredTransactions}
              categories={categories}
              accounts={accounts}
              onEdit={(trx) => setTrxModal({ type: "edit", data: trx })}
            />
          </div>
        </div>

        {/* ================= RIGHT COLUMN (Col 5-12) ================= */}
        <div className="col-span-12 xl:col-span-8 flex flex-col gap-6">
          {/* Row 1: 4 Bento KPI Metric Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* KPI 1: Total Income (Featured Card) */}
            <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-xs flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-300 font-medium">Total Income</span>
                <div className="w-8 h-8 rounded-xl bg-slate-800 text-emerald-400 flex items-center justify-center">
                  <MoneyReceive01Icon size={18} />
                </div>
              </div>
              <div>
                <div className="text-xl font-bold tracking-tight tabular-nums">
                  {formatBalance(
                    formatCurrency(dashboardFiltered.summary.totalIncome),
                    hideBalance
                  )}
                </div>
                <div className="text-[11px] text-emerald-400 font-medium mt-1 flex items-center gap-1">
                  <span>↑ Pemasukan</span>
                </div>
              </div>
            </div>

            {/* KPI 2: Total Spending */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 font-medium">Total Spending</span>
                <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                  <MoneySend01Icon size={18} />
                </div>
              </div>
              <div>
                <div className="text-xl font-bold text-slate-900 tracking-tight tabular-nums">
                  {formatBalance(
                    formatCurrency(dashboardFiltered.summary.totalExpense),
                    hideBalance
                  )}
                </div>
                <div className="text-[11px] text-rose-600 font-medium mt-1 flex items-center gap-1">
                  <span>↓ Pengeluaran</span>
                </div>
              </div>
            </div>

            {/* KPI 3: Net Cashflow */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 font-medium">Net Cashflow</span>
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <DollarCircleIcon size={18} />
                </div>
              </div>
              <div>
                <div className="text-xl font-bold text-slate-900 tracking-tight tabular-nums">
                  {formatBalance(formatCurrency(netCashflow), hideBalance)}
                </div>
                <div className="text-[11px] text-slate-500 font-medium mt-1 flex items-center gap-1">
                  <span>Arus kas bersih</span>
                </div>
              </div>
            </div>

            {/* KPI 4: Total Transactions */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 font-medium">Transactions</span>
                <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                  <Invoice01Icon size={18} />
                </div>
              </div>
              <div>
                <div className="text-xl font-bold text-slate-900 tracking-tight tabular-nums">
                  {dashboardFiltered.summary.totalTransactions}
                </div>
                <div className="text-[11px] text-slate-400 font-medium mt-1">Aktivitas tercatat</div>
              </div>
            </div>
          </div>

          {/* Row 2: Daily Expense Trend Chart */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-xs font-semibold text-slate-900">Daily Expense Trend</h2>
                <p className="text-[11px] text-slate-400">Tren pengeluaran harian periode ini</p>
              </div>
              <span className="text-[11px] font-medium text-slate-400 px-2 py-0.5 rounded bg-slate-50 border border-slate-100">
                Daily
              </span>
            </div>
            <div className="w-full">
              <DashboardComponentChartDailyExpense
                data={dashboardFiltered.dailyExpense}
                height={220}
              />
            </div>
          </div>

          {/* Row 2: Transaksi Berulang (Full Width in Right Column) */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between pb-1">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
                  <RepeatIcon size={18} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-slate-900">Transaksi Berulang</h2>
                    {dueRecurringCount > 0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                        <FlashIcon size={10} /> {dueRecurringCount} Jatuh Tempo
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">Jadwal transaksi rutin dan tagihan mendatang</p>
                </div>
              </div>
              <button
                onClick={() => navigate("/transactions?tab=recurring")}
                className="text-xs font-semibold text-slate-700 hover:text-black flex items-center gap-1 cursor-pointer transition"
              >
                <span>Kelola Jadwal</span>
                <ArrowRight01Icon size={14} />
              </button>
            </div>

            <DashboardSectionRecurringTransactions
              accounts={accounts}
              categories={categories}
              onRefetchTransactions={refetch}
            />
          </div>

          {/* Row 3: Recent Activities (Full Width in Right Column) */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between pb-1">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Recent Activities</h2>
                <p className="text-xs text-slate-400">Daftar transaksi dan aktivitas terkini</p>
              </div>
              <button
                onClick={() => navigate("/transactions")}
                className="text-xs font-semibold text-slate-700 hover:text-black flex items-center gap-1 cursor-pointer transition"
              >
                <span>View all</span>
                <ArrowRight01Icon size={14} />
              </button>
            </div>

            <DashboardSectionRecentTransactions
              transactions={filteredTransactions}
              accounts={accounts}
              categories={categories}
              refetch={refetch}
              onEdit={(trx) => setTrxModal({ type: "edit", data: trx })}
            />
          </div>
        </div>
      </div>

      <ComponentTransactionFormModal
        open={trxModal !== null}
        transaction={trxModal?.data}
        accounts={accounts}
        categories={categories}
        loading={actionLoading}
        onSubmit={handleTransactionSubmit}
        onClose={() => setTrxModal(null)}
      />
    </DashboardLayout>
  );
}
