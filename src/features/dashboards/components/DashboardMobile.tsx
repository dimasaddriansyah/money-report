import { useEffect, useMemo, useRef, useState } from "react";
import EmptyState from "../../../shared/ui/EmptyState";
import { useGroupTransactionsByDate } from "../../transactions/hooks/useGroupTransactionsByDate";
import TransactionGroupMobile from "../../transactions/components/mobile/TransactionGroupMobile";
import { useBalance } from "../../../shared/context/BalanceContext";
import type { Transaction } from "../../transactions/types/transaction";
import type { Account } from "../../accounts/types/account";
import type { Category } from "../../categories/types/category";
import type { Budget } from "../../budgets/types/budget";
import { useNavigate } from "react-router-dom";
import { formatBalance, formatCurrency, toDate } from "../../../shared/utils/format.helper";
import { getGreeting } from "../../../shared/utils/style.helper";
import {
  ArrowDown01Icon,
  ArrowRight01Icon,
  Calendar03Icon,
  Delete02Icon,
  MoneyReceive01Icon,
  MoneySend01Icon,
  TradeUpIcon,
  ViewIcon,
  ViewOffSlashIcon,
  Wallet01Icon,
} from "hugeicons-react";
import DashboardSectionAccountBalanceSummary from "./DashboardSectionAccountBalanceSummary";
import DashboardSectionLayoutCategoryExpense from "./DashboardSectionLayoutCategoryExpense";
import DashboardSectionTopExpenses from "./DashboardSectionTopExpenses";
import { useDashboardData } from "../hooks/useDashboardData";
import { useDashboardFilter } from "../hooks/useDashboardFilter";
import { getBudgetByPeriod } from "../../budgets/utils/getBudgetByPeriod.helper";
import { useTransactionPeriod } from "../../transactions/hooks/useTransactionPeriod";
import type { Period } from "../utils/period.helper";
import DashboardMobileSkeleton from "./DashboardMobileSkeleton";
import { useAuth } from "../../auth/hooks/useAuth";
import { getPeriod } from "../../transactions/utils/date.helper";
import { toast } from "sonner";
import { useTransactionActions } from "../../transactions/hooks/useTransactionActions";
import BottomSheet from "../../../shared/ui/BottomSheet";

type Props = {
  transactions: Transaction[];
  accounts: Account[];
  categories: Category[];
  budgets?: Budget[];
  loading: boolean;
  refetch: () => Promise<void>;
};

export default function DashboardMobile({
  transactions,
  accounts,
  categories,
  budgets = [],
  loading,
  refetch,
}: Props) {
  const navigate = useNavigate();
  const { hideBalance, setHideBalance } = useBalance();
  const { user, periodStartDay } = useAuth();

  const { period, setPeriod, filteredTransactions } = useDashboardFilter({ transactions });
  const [expenseTab, setExpenseTab] = useState<"category" | "top">("category");

  const latestTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => b.id.localeCompare(a.id))
      .slice(0, 10);
  }, [transactions]);

  const grouped = useGroupTransactionsByDate(latestTransactions);
  const isEmpty = grouped.length === 0;

  const accountMap = useMemo(
    () => Object.fromEntries(accounts.map((row) => [row.id, row.name])),
    [accounts]
  );

  const categoryMap = useMemo(
    () => Object.fromEntries(categories.map((row) => [row.id, row.name])),
    [categories]
  );

  const [open, setOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [activeSwipeId, setActiveSwipeId] = useState<string | null>(null);

  // All data for total balance & accounts
  const { summary: summaryAll, accountsWithBalance } = useDashboardData({
    transactions,
    accounts,
    categories,
    refetch,
  });

  // Filtered data for active period income & expense
  const { summary: summaryFiltered } = useDashboardData({
    transactions: filteredTransactions,
    accounts,
    categories,
    refetch,
    period,
  });

  // Budget calculation synced with Budgets feature
  const { start: budgetPeriodStart, end: budgetPeriodEnd } = useTransactionPeriod(true);
  const { budgetTarget, spentThisMonth, budgetPercent } = useMemo(() => {
    const budgetData = getBudgetByPeriod(budgets, budgetPeriodStart, budgetPeriodEnd);
    const primaryAmount = budgetData.primary?.amount ?? 0;
    const detailsTotal = budgetData.details.reduce((sum, b) => sum + b.amount, 0);
    let target = primaryAmount > 0 ? primaryAmount : detailsTotal;

    if (target === 0 && budgets.length > 0) {
      const primary = budgets.find((b) => !b.accountId && b.remark === "Budget");
      if (primary?.amount && primary.amount > 0) {
        target = primary.amount;
      } else {
        target = budgets
          .filter((b) => !!b.accountId)
          .reduce((sum, b) => sum + b.amount, 0);
      }
    }

    const transactionsInBudgetPeriod = transactions.filter((trx) => {
      if (trx.typeId !== "TP002") return false;
      const d = toDate(trx.date);
      return d && d >= budgetPeriodStart && d <= budgetPeriodEnd;
    });

    const spentInPeriod = transactionsInBudgetPeriod.reduce(
      (sum, trx) => sum + trx.amount,
      0
    );
    const spent = spentInPeriod > 0 ? spentInPeriod : summaryFiltered.totalExpense;
    const percent = target > 0 ? Math.min(100, Math.round((spent / target) * 100)) : 0;

    return {
      budgetTarget: target,
      spentThisMonth: spent,
      budgetPercent: percent,
    };
  }, [budgets, budgetPeriodStart, budgetPeriodEnd, transactions, summaryFiltered.totalExpense]);

  const periodComparison = useMemo(() => {
    const now = new Date();
    const currentPeriod = getPeriod(now, periodStartDay);
    const currentPeriodStart = currentPeriod.start;
    const currentPeriodEnd = currentPeriod.end;

    const previousPeriod = getPeriod(
      new Date(currentPeriod.start.getTime() - 2 * 24 * 60 * 60 * 1000),
      periodStartDay
    );
    const previousPeriodStart = previousPeriod.start;
    const previousPeriodEnd = previousPeriod.end;

    const calculateNet = (start: Date, end: Date) => {
      const periodTransactions = transactions.filter((transaction) => {
        const date = transaction.date.toDate();
        return date >= start && date < end;
      });

      const income = periodTransactions
        .filter((transaction) => transaction.typeId === "TP001")
        .reduce((total, transaction) => total + transaction.amount, 0);

      const expense = periodTransactions
        .filter((transaction) => transaction.typeId === "TP002")
        .reduce((total, transaction) => total + transaction.amount, 0);

      return income - expense;
    };

    const previousNet = calculateNet(previousPeriodStart, previousPeriodEnd);
    const currentNet = calculateNet(currentPeriodStart, currentPeriodEnd);
    const difference = currentNet - previousNet;
    const percentage =
      previousNet !== 0 ? (difference / Math.abs(previousNet)) * 100 : 0;

    return {
      previousNet,
      currentNet,
      difference,
      percentage,
      previousPeriodStart,
      previousPeriodEnd: new Date(
        previousPeriodEnd.getFullYear(),
        previousPeriodEnd.getMonth(),
        previousPeriodEnd.getDate() - 1
      ),
    };
  }, [transactions, periodStartDay]);

  const previousPeriodLabel = useMemo(() => {
    const formatDate = (date: Date) =>
      date.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
      });

    return `${formatDate(periodComparison.previousPeriodStart)} - ${formatDate(
      periodComparison.previousPeriodEnd
    )}`;
  }, [periodComparison]);

  const periods: { label: string; value: Period }[] = [
    { label: "Bulan Ini", value: "month" },
    { label: "Minggu Ini", value: "week" },
    { label: "Hari Ini", value: "today" },
    { label: "Kemarin", value: "yesterday" },
    { label: "Tahun Ini", value: "year" },
  ];

  const [openFilter, setOpenFilter] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpenFilter(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const { deleteTransaction, loading: deleting } = useTransactionActions(refetch);
  async function handleDelete() {
    if (!selectedTransaction) return;
    try {
      const result = await deleteTransaction(selectedTransaction.id);
      toast.success("Deleted", { description: result.message });
      setOpen(false);
      setSelectedTransaction(null);
    } catch (error: unknown) {
      let message = "Something went wrong";
      if (error instanceof Error) message = error.message;
      toast.error("Failed to delete", { description: message });
    }
  }

  if (loading) {
    return <DashboardMobileSkeleton />;
  }

  return (
    <div className="min-h-screen bg-slate-50/70 pb-8">
      {/* MONOCHROME BLACK HERO */}
      <div className="px-4 pt-8 pb-6 bg-black text-white rounded-b-3xl shadow-sm">
        <div className="flex flex-col gap-5">
          {/* Top Bar: Greeting & Period Filter */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-col min-w-0">
              <span className="text-[11px] text-white/60 font-medium">
                {getGreeting()}
              </span>
              <h1 className="text-sm font-bold text-white truncate">
                {user?.displayName || "Dashboard"}
              </h1>
            </div>

            {/* Period Filter Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setOpenFilter((prev) => !prev)}
                className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 hover:bg-white/15 px-3 py-1.5 text-xs font-medium text-white transition cursor-pointer"
              >
                <Calendar03Icon size={13} className="text-white/70" />
                <span>{periods.find((p) => p.value === period)?.label}</span>
                <ArrowDown01Icon
                  size={14}
                  className={`text-white/70 transition-transform ${
                    openFilter ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openFilter && (
                <div className="absolute right-0 z-50 mt-2 w-40 rounded-2xl border border-slate-100 bg-white p-1 text-slate-900 shadow-xl">
                  {periods.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => {
                        setPeriod(item.value);
                        setOpenFilter(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs transition cursor-pointer ${
                        period === item.value
                          ? "bg-slate-900 text-white font-semibold"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Total Balance */}
          <div className="flex flex-col gap-2">
            <span className="text-xs text-white/60 font-medium">Total Saldo</span>
            <div className="flex items-center justify-between gap-3">
              <span className="text-2xl font-bold tracking-tight text-white tabular-nums">
                {formatBalance(formatCurrency(summaryAll.balance), hideBalance)}
              </span>

              {hideBalance !== undefined && setHideBalance && (
                <button
                  type="button"
                  onClick={() => setHideBalance(!hideBalance)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 hover:text-white transition cursor-pointer"
                  aria-label="Toggle visibilitas saldo"
                >
                  {hideBalance ? <ViewIcon size={16} /> : <ViewOffSlashIcon size={16} />}
                </button>
              )}
            </div>

            {/* Period Comparison Badge */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-white/50">
                vs periode lalu ({previousPeriodLabel})
              </span>
              <div
                className={`inline-flex items-center text-[11px] font-semibold tabular-nums px-2 py-0.5 rounded-full gap-1 ${
                  periodComparison.difference >= 0
                    ? "text-emerald-300 bg-emerald-500/15 border border-emerald-500/30"
                    : "text-rose-300 bg-rose-500/15 border border-rose-500/30"
                }`}
              >
                <TradeUpIcon
                  className={
                    periodComparison.difference >= 0
                      ? "text-emerald-400"
                      : "text-rose-400 rotate-180"
                  }
                  size={12}
                />
                <span>
                  {formatBalance(formatCurrency(Math.abs(periodComparison.difference)), hideBalance)}
                </span>
                <span className="text-[10px] opacity-80">
                  ({periodComparison.percentage.toFixed(1)}%)
                </span>
              </div>
            </div>
          </div>

          {/* 2-Column Income & Expense Summary */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white/10 border border-white/10">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <MoneyReceive01Icon size={16} />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[11px] text-white/60">Pemasukan</span>
                <span className="text-xs font-bold text-white tabular-nums truncate">
                  {formatBalance(formatCurrency(summaryFiltered.totalIncome), hideBalance)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white/10 border border-white/10">
              <div className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                <MoneySend01Icon size={16} />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[11px] text-white/60">Pengeluaran</span>
                <span className="text-xs font-bold text-white tabular-nums truncate">
                  {formatBalance(formatCurrency(summaryFiltered.totalExpense), hideBalance)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex flex-col gap-4 px-4 pt-4">
        {/* Accounts / Wallets Section */}
        <section className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Wallet01Icon size={14} className="text-slate-500" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Rekening & Dompet
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate("/accounts")}
              className="flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-black cursor-pointer"
            >
              <span>Kelola</span>
              <ArrowRight01Icon size={13} />
            </button>
          </div>
          <DashboardSectionAccountBalanceSummary accounts={accountsWithBalance} />
        </section>

        {/* Monthly Spending Limit Card */}
        {budgetTarget > 0 && (
          <section
            onClick={() => navigate("/budgets")}
            className="flex flex-col gap-2.5 p-4 bg-white border border-slate-200/80 rounded-2xl shadow-2xs cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-slate-900">
                  Batas Pengeluaran Bulanan
                </span>
                <span className="text-[11px] text-slate-400">
                  Terpakai {formatBalance(formatCurrency(spentThisMonth), hideBalance)} dari{" "}
                  {formatBalance(formatCurrency(budgetTarget), hideBalance)}
                </span>
              </div>
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded-md border ${
                  budgetPercent >= 90
                    ? "bg-rose-50 text-rose-600 border-rose-200"
                    : "bg-slate-100 text-slate-800 border-slate-200"
                }`}
              >
                {budgetPercent}%
              </span>
            </div>

            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  budgetPercent >= 90 ? "bg-rose-600" : "bg-slate-900"
                }`}
                style={{ width: `${budgetPercent}%` }}
              />
            </div>
          </section>
        )}

        {/* Expense Analytics Section (Tabbed: Category vs Top Expenses) */}
        <section className="flex flex-col p-4 bg-white border border-slate-200/80 rounded-2xl shadow-2xs gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold text-slate-900">Analisis Pengeluaran</h3>
              <p className="text-[11px] text-slate-400">
                Berdasarkan periode {periods.find((p) => p.value === period)?.label.toLowerCase()}
              </p>
            </div>

            {/* Monochrome Segmented Switcher */}
            <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200/60">
              <button
                type="button"
                onClick={() => setExpenseTab("category")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                  expenseTab === "category"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Kategori
              </button>
              <button
                type="button"
                onClick={() => setExpenseTab("top")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                  expenseTab === "top"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Top Expense
              </button>
            </div>
          </div>

          <div className="h-px bg-slate-100" />

          {expenseTab === "category" ? (
            <DashboardSectionLayoutCategoryExpense
              transactions={filteredTransactions}
              categories={categories}
            />
          ) : (
            <DashboardSectionTopExpenses
              transactions={filteredTransactions}
              categories={categories}
            />
          )}
        </section>

        {/* Recent Transactions Section */}
        <section className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Aktivitas Terbaru
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate("/transactions")}
              className="flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-black cursor-pointer"
            >
              <span>Lihat Semua</span>
              <ArrowRight01Icon size={13} />
            </button>
          </div>

          {isEmpty ? (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6">
              <EmptyState
                title="Belum ada transaksi"
                subtitle="Catat transaksi pertama Anda"
              />
            </div>
          ) : (
            <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-2xs">
              {grouped.map((group) => (
                <TransactionGroupMobile
                  key={group.date}
                  group={group}
                  accountMap={accountMap}
                  categoryMap={categoryMap}
                  hideBalance={hideBalance}
                  activeSwipeId={activeSwipeId}
                  setActiveSwipeId={setActiveSwipeId}
                  navigate={navigate}
                  setSelectedTransaction={setSelectedTransaction}
                  setOpen={setOpen}
                />
              ))}

              <div className="p-3 bg-slate-50/50 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => navigate("/transactions")}
                  className="w-full py-2.5 rounded-xl bg-white border border-slate-200/80 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition cursor-pointer"
                >
                  Lihat Semua Transaksi
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Delete Transaction BottomSheet */}
      <BottomSheet
        open={open}
        onClose={() => {
          setOpen(false);
          setSelectedTransaction(null);
        }}
        title="Hapus Transaksi"
      >
        <div className="flex flex-col p-4 gap-4">
          <p className="text-xs text-slate-600">
            Apakah Anda yakin ingin menghapus transaksi "
            <span className="text-slate-900 font-semibold">
              {selectedTransaction?.remark || "Tanpa catatan"}
            </span>
            "? Tindakan ini tidak dapat dibatalkan.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setSelectedTransaction(null);
              }}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs text-white font-semibold disabled:opacity-50 cursor-pointer"
            >
              <div className="flex items-center justify-center gap-1.5">
                <Delete02Icon size={15} />
                <span>{deleting ? "Menghapus..." : "Hapus Transaksi"}</span>
              </div>
            </button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}
