import type { Account } from "../../accounts/types/account";
import { useTransactionPeriod } from "../../transactions/hooks/useTransactionPeriod";
import type { Transaction } from "../../transactions/types/transaction";
import { useBalance } from "../../../shared/context/BalanceContext";
import TransactionComponentFilterDate from "../../transactions/components/TransactionComponentFilterDate";
import { getBudgetByPeriod } from "../utils/getBudgetByPeriod.helper";
import { toast } from "sonner";
import { useMemo, useState } from "react";
import { useBudgetActions } from "../hooks/useBudgetActions";
import { type GroupedBudget, groupBudgetByAccount } from "../utils/groupBudgetByAccount.helper";
import { getAccountsImg } from "../../../shared/utils/style.helper";
import { getBudgetSpendingMap } from "../utils/getBudgetSpendingMap.helper";
import EmptyState from "../../../shared/ui/EmptyState";
import { createLookup } from "../../../shared/utils/lookup.helper";
import { formatBalance, formatCurrency, formatNumber, normalizeDate, toDate } from "../../../shared/utils/format.helper";
import ComponentBudgetTransferModal from "./ComponentBudgetTransferModal";
import ComponentBudgetEditModal from "./ComponentBudgetEditModal";
import ComponentBudgetFormModal from "./ComponentBudgetFormModal";
import type { FormData } from "../utils/budget.form.helper";
import {
  Add01Icon,
  MoneySavingJarIcon,
  NoteEditIcon,
  CreditCardIcon,
  MoneySend01Icon,
  DollarCircleIcon,
  ArrowRight01Icon,
  Search01Icon,
} from "hugeicons-react";
import type { Budget } from "../types/budget";
import { formatPeriod } from "../../transactions/utils/date.helper";

type Props = {
  budgets: Budget[];
  accounts: Account[];
  transactions: Transaction[];
  loading: boolean;
  refetch: () => Promise<void>;
};

type ModalState =
  | { type: "listTransfer"; data: GroupedBudget }
  | { type: "createBudgetPrimary" }
  | { type: "editBudget"; data: Budget }
  | { type: "createItemBudget" }
  | { type: "editItemBudget"; data: Budget }
  | null;

const COLORS = [
  "bg-blue-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-purple-500",
  "bg-pink-500",
  "bg-cyan-500",
];

export default function BudgetDesktop({
  budgets,
  accounts,
  transactions,
  refetch,
}: Props) {
  const { hideBalance } = useBalance();
  const [amount, setAmount] = useState<number>(0);
  const [amountInput, setAmountInput] = useState<string>("");
  const [modal, setModal] = useState<ModalState>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const { createBudget, updateBudget, loading } = useBudgetActions(refetch);

  const { start, end, prev, next, isCurrentPeriod, isMaxPeriod } = useTransactionPeriod(true);

  const transactionsInPeriod = useMemo(
    () =>
      transactions.filter((trx) => {
        const trxDate = toDate(trx.date);
        return (
          trxDate !== null &&
          trxDate >= start &&
          trxDate <= end
        );
      }),
    [transactions, start, end],
  );

  const {
    primary: budgetPrimary,
    details: budgetDetails,
  } = useMemo(
    () => getBudgetByPeriod(budgets, start, end),
    [budgets, start, end],
  );

  const groupedBudgets = useMemo(
    () => groupBudgetByAccount(budgetDetails, accounts),
    [budgetDetails, accounts],
  );

  const totalAllocation = useMemo(
    () =>
      groupedBudgets.reduce(
        (sum, budget) => sum + budget.total,
        0,
      ),
    [groupedBudgets],
  );

  const budgetAmount = budgetPrimary?.amount ?? 0;
  const isOverBudget = totalAllocation > budgetAmount;

  const accountLookup = useMemo(
    () => createLookup(accounts),
    [accounts],
  );

  const spendingMap = useMemo(
    () =>
      getBudgetSpendingMap(
        budgetDetails,
        transactionsInPeriod,
      ),
    [budgetDetails, transactionsInPeriod],
  );

  // Compute total actual spending across all items in period
  const totalSpent = useMemo(() => {
    return budgetDetails.reduce((sum, item) => {
      const spending = spendingMap.get(item.id) ?? 0;
      const isCappedBudget = item.accountId === "ACC005" && item.remark === "Uang Bersama";
      const displaySpending = isCappedBudget ? Math.min(spending, item.amount) : spending;
      return sum + displaySpending;
    }, 0);
  }, [budgetDetails, spendingMap]);

  const remainingBudget = Math.max(0, budgetAmount - totalAllocation);
  const remainingBudgetReal = budgetAmount - totalSpent;

  const accountAllocations = groupedBudgets.map((budget) => ({
    ...budget,
    percent:
      budgetAmount > 0
        ? (budget.total / budgetAmount) * 100
        : 0,
  }));

  const remainingPercent =
    budgetAmount > 0
      ? (remainingBudget / budgetAmount) * 100
      : 0;

  // Process details with search
  const processedBudgetDetails = useMemo(() => {
    return budgetDetails.map((item) => {
      const spending = spendingMap.get(item.id) ?? 0;
      const isCappedBudget = item.accountId === "ACC005" && item.remark === "Uang Bersama";
      const displaySpending = isCappedBudget ? Math.min(spending, item.amount) : spending;
      const saving = item.amount - displaySpending;
      const percent =
        item.amount > 0
          ? Math.round((displaySpending / item.amount) * 100)
          : 0;
      const isOver = spending > item.amount;
      const accountName = accountLookup[item.accountId ?? ""] ?? "Unknown Account";

      return {
        ...item,
        accountName,
        displaySpending,
        saving,
        percent,
        isOverBudget: isOver,
      };
    });
  }, [budgetDetails, spendingMap, accountLookup]);

  const filteredBudgetDetails = useMemo(() => {
    if (!searchQuery.trim()) return processedBudgetDetails;
    const q = searchQuery.toLowerCase();
    return processedBudgetDetails.filter(
      (item) =>
        item.remark.toLowerCase().includes(q) ||
        item.accountName.toLowerCase().includes(q),
    );
  }, [processedBudgetDetails, searchQuery]);

  const isEmpty = budgetDetails.length === 0;

  function handleAmountChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/\D/g, "");
    const numeric = Number(raw);

    setAmount(numeric);
    setAmountInput(formatNumber(numeric));
  }

  async function handleUpdateBudget() {
    if (!budgetPrimary) {
      return;
    }

    if (!amount || amount <= 0) {
      toast.error("Amount must be greater than 0");
      return;
    }

    try {
      const result = await updateBudget({
        id: budgetPrimary.id,
        date: normalizeDate(budgetPrimary.date),
        accountId: budgetPrimary.accountId,
        remark: budgetPrimary.remark,
        amount,
      });

      toast.success("Updated", {
        description: result.message,
      });

      handleCloseEditModal();
    } catch (error) {
      toast.error("Failed to update", {
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong",
      });
    }
  }

  function handleOpenCreatePrimaryModal() {
    setAmount(0);
    setAmountInput("");
    setModal({
      type: "createBudgetPrimary",
    });
  }

  async function handleCreatePrimaryBudget() {
    if (!amount || amount <= 0) {
      toast.error("Amount must be greater than 0");
      return;
    }

    try {
      const result = await createBudget({
        date: normalizeDate(start),
        accountId: null,
        remark: "Budget",
        amount,
      });

      toast.success("Created", {
        description: result.message,
      });

      handleCloseEditModal();
    } catch (error) {
      toast.error("Failed to create", {
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong",
      });
    }
  }

  function handleOpenEditModal() {
    if (!budgetPrimary?.amount) {
      toast.error("Budget not found");
      return;
    }

    setAmount(budgetPrimary.amount);
    setAmountInput(formatNumber(budgetPrimary.amount));

    setModal({
      type: "editBudget",
      data: budgetPrimary,
    });
  }

  function handleOpenTransferModal(budget: GroupedBudget) {
    setModal({
      type: "listTransfer",
      data: budget,
    });
  }

  function handleCloseEditModal() {
    setModal(null);
    setAmount(0);
    setAmountInput("");
  }

  function handleOpenCreateModal() {
    setModal({ type: "createItemBudget" });
  }

  function handleOpenItemEditModal(item: Budget) {
    setModal({
      type: "editItemBudget",
      data: item,
    });
  }

  async function handleItemFormSubmit(formData: FormData) {
    try {
      if (modal?.type === "editItemBudget") {
        const result = await updateBudget(formData);
        toast.success("Updated", { description: result.message });
      } else {
        const result = await createBudget(formData);
        toast.success("Success", { description: result.message });
      }
      setModal(null);
    } catch (error: unknown) {
      let message = "Failed to save budget";
      if (error instanceof Error) message = error.message;
      toast.error("Failed to save budget", { description: message });
    }
  }

  function handleItemDeleteSuccess() {
    setModal(null);
    refetch();
  }

  return (
    <>
      <div className="flex flex-col gap-6">
        {/* Top Bar: Date Filter */}
        <div className="w-full bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
          <TransactionComponentFilterDate
            period={{ start, end, prev, next, isCurrentPeriod, isMaxPeriod }}
            allowFuture
          />
        </div>

        {/* 4 Summary KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total Budget */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Total Budget Bulan Ini</span>
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center">
                <MoneySavingJarIcon size={20} />
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900 tabular-nums">
                {formatBalance(
                  budgetPrimary ? formatCurrency(budgetAmount) : "-",
                  hideBalance,
                )}
              </div>
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100">
                <span className="text-xs text-slate-400">Target Anggaran</span>
                {budgetPrimary ? (
                  <button
                    onClick={handleOpenEditModal}
                    className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-amber-600 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition cursor-pointer">
                    <NoteEditIcon size={14} />
                    <span>Edit</span>
                  </button>
                ) : (
                  <button
                    onClick={handleOpenCreatePrimaryModal}
                    className="flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-white bg-black hover:bg-slate-800 rounded-lg transition cursor-pointer shadow-xs">
                    <Add01Icon size={14} />
                    <span>Set Budget</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Card 2: Total Allocation */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Alokasi Rekening</span>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center">
                <CreditCardIcon size={20} />
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900 tabular-nums">
                {formatBalance(formatCurrency(totalAllocation), hideBalance)}
              </div>
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100">
                <span className="text-xs text-slate-400">
                  {budgetAmount > 0
                    ? `${Math.round((totalAllocation / budgetAmount) * 100)}% dari budget`
                    : "Belum diset"}
                </span>
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${isOverBudget
                      ? "bg-rose-50 text-rose-600 border-rose-200"
                      : "bg-emerald-50 text-emerald-600 border-emerald-200"
                    }`}>
                  {isOverBudget ? "Over Budget" : "Safe Budget"}
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: Total Spent */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Total Pengeluaran</span>
              <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 flex items-center justify-center">
                <MoneySend01Icon size={20} />
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900 tabular-nums">
                {formatBalance(formatCurrency(totalSpent), hideBalance)}
              </div>
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100">
                <span className="text-xs text-slate-400">Realisasi Pos</span>
                <span className="text-xs font-medium text-slate-600">
                  {totalAllocation > 0
                    ? `${Math.round((totalSpent / totalAllocation) * 100)}% terpakai`
                    : "0% terpakai"}
                </span>
              </div>
            </div>
          </div>

          {/* Card 4: Remaining Real */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Sisa Anggaran</span>
              <div className="w-9 h-9 rounded-xl bg-cyan-50 text-cyan-600 border border-cyan-100 flex items-center justify-center">
                <DollarCircleIcon size={20} />
              </div>
            </div>
            <div>
              <div
                className={`text-2xl font-bold tabular-nums ${remainingBudgetReal < 0 ? "text-rose-600" : "text-slate-900"
                  }`}>
                {formatBalance(formatCurrency(remainingBudgetReal), hideBalance)}
              </div>
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100">
                <span className="text-xs text-slate-400">Sisa Alokasi</span>
                <span
                  className={`text-xs font-medium tabular-nums ${isOverBudget ? "text-rose-600" : "text-slate-600"
                    }`}>
                  {formatBalance(formatCurrency(remainingBudget), hideBalance)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Section: Allocation Breakdown & Account Tiles (Eyecatching & Zero Whitespace) */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col gap-5">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex flex-col">
              <div className="flex items-center gap-2.5">
                <h2 className="text-base font-semibold text-slate-900">Alokasi & Distribusi Rekening</h2>
                <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-slate-100 text-slate-700">
                  {groupedBudgets.length} Rekening
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Proporsi alokasi budget dan distribusi dana per rekening. Klik akun untuk melihat rincian transfer.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span
                className={`text-xs font-semibold px-3 py-1 rounded-full border ${isOverBudget
                    ? "bg-rose-50 text-rose-600 border-rose-200"
                    : "bg-emerald-50 text-emerald-600 border-emerald-200"
                  }`}>
                {isOverBudget ? "Alokasi Melebihi Budget!" : "Alokasi Sesuai Target"}
              </span>
              <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-50 border border-slate-200/80 rounded-full text-xs font-medium text-slate-600">
                <span>Total Alokasi:</span>
                <span className="font-bold text-slate-900 tabular-nums">
                  {formatBalance(formatCurrency(totalAllocation), hideBalance)}
                </span>
              </div>
            </div>
          </div>

          {/* Progress Bar & Distribution Ratio */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600">Distribusi Proporsi Rekening</span>
              <span className="text-slate-400 tabular-nums">
                {budgetAmount > 0
                  ? `${Math.min(100, Math.round((totalAllocation / budgetAmount) * 100))}% dari target budget`
                  : "0%"}
              </span>
            </div>

            {/* Multi-color Stacked Progress Bar */}
            <div className="flex h-3.5 overflow-hidden rounded-full bg-slate-100 shadow-inner">
              {accountAllocations.map((item, index) => (
                <div
                  key={item.accountId}
                  style={{ width: `${item.percent}%` }}
                  title={`${item.accountName}: ${Math.round(item.percent)}% (${formatCurrency(item.total)})`}
                  className={`flex items-center justify-center text-[10px] font-bold text-white transition-all ${COLORS[index % COLORS.length]
                    }`}>
                  {item.percent >= 6 && `${Math.round(item.percent)}%`}
                </div>
              ))}

              {remainingBudget > 0 && (
                <div
                  style={{ width: `${remainingPercent}%` }}
                  title={`Belum Dialokasi: ${Math.round(remainingPercent)}%`}
                  className="flex items-center justify-center bg-slate-200 text-[10px] font-semibold text-slate-600 transition-all">
                  {remainingPercent >= 6 && `${Math.round(remainingPercent)}%`}
                </div>
              )}
            </div>
          </div>

          {/* Interactive Account Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 pt-1">
            {groupedBudgets.map((budget, index) => {
              const allocationItem = accountAllocations.find((a) => a.accountId === budget.accountId);
              const percent = allocationItem?.percent ?? 0;
              const colorClass = COLORS[index % COLORS.length];

              return (
                <div
                  key={budget.accountId}
                  onClick={() => handleOpenTransferModal(budget)}
                  className="group relative flex flex-col justify-between p-4 bg-slate-50/70 hover:bg-white border border-slate-200/80 hover:border-slate-300 hover:shadow-md rounded-2xl transition-all duration-200 cursor-pointer">
                  {/* Top: Icon + Name + Percentage Badge */}
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-white border border-slate-200/80 p-1 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                        <img
                          src={getAccountsImg(budget.accountName)}
                          alt={budget.accountName}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <span className="text-xs font-semibold text-slate-800 group-hover:text-black truncate">
                        {budget.accountName}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white border border-slate-200/80 text-slate-700 tabular-nums shrink-0 shadow-2xs">
                      {Math.round(percent)}%
                    </span>
                  </div>

                  {/* Middle: Amount */}
                  <div className="my-1">
                    <div className="text-sm font-bold text-slate-900 tabular-nums group-hover:text-blue-600 transition-colors">
                      {formatBalance(formatCurrency(budget.total), hideBalance)}
                    </div>
                  </div>

                  {/* Mini Progress Bar for this account */}
                  <div className="w-full h-1.5 bg-slate-200/70 rounded-full overflow-hidden my-2">
                    <div
                      className={`h-full rounded-full ${colorClass}`}
                      style={{ width: `${Math.min(100, Math.round(percent))}%` }}
                    />
                  </div>

                  {/* Bottom: Pos count & Action hint */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-[11px] text-slate-400">
                    <span>{budget.items.length} pos budget</span>
                    <span className="inline-flex items-center gap-0.5 text-blue-600 font-semibold group-hover:translate-x-0.5 transition-transform">
                      Transfer
                      <ArrowRight01Icon size={12} />
                    </span>
                  </div>
                </div>
              );
            })}

            {/* If there is unallocated amount */}
            {remainingBudget > 0 && (
              <div className="relative flex flex-col justify-between p-4 bg-slate-100/50 border border-dashed border-slate-300 rounded-2xl">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-white/80 border border-slate-200 p-1 flex items-center justify-center shrink-0">
                      <div className="w-3 h-3 rounded-full bg-slate-400" />
                    </div>
                    <span className="text-xs font-semibold text-slate-600 truncate">
                      Belum Dialokasi
                    </span>
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-500 tabular-nums shrink-0">
                    {Math.round(remainingPercent)}%
                  </span>
                </div>

                <div className="my-1">
                  <div className="text-sm font-bold text-slate-600 tabular-nums">
                    {formatBalance(formatCurrency(remainingBudget), hideBalance)}
                  </div>
                </div>

                <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden my-2">
                  <div
                    className="h-full rounded-full bg-slate-400"
                    style={{ width: `${Math.min(100, Math.round(remainingPercent))}%` }}
                  />
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-[11px] text-slate-400">
                  <span>Sisa target</span>
                  <span>Tersedia</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Section: Budget Detail Cards ("Daftar Pos Budget") */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-semibold text-slate-900">Daftar Pos Budget</h2>
              <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-slate-100 text-slate-700">
                {filteredBudgetDetails.length} Pos
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleOpenCreateModal}
                className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-black text-white text-xs font-semibold rounded-xl shadow-xs hover:shadow transition-all cursor-pointer whitespace-nowrap">
                <Add01Icon size={16} />
                <span>Create Pos Budget</span>
              </button>

              {budgetDetails.length > 0 && (
                <div className="relative flex items-center w-full sm:w-64">
                  <Search01Icon
                    size={16}
                    className="absolute left-3 text-slate-400 pointer-events-none"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari pos atau akun..."
                    className="w-full ps-9 pe-3 py-2 text-xs bg-white border border-slate-200/90 rounded-xl placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 transition"
                  />
                </div>
              )}
            </div>
          </div>

          {isEmpty ? (
            <div className="w-full py-16 bg-white border border-slate-200/80 rounded-2xl flex flex-col items-center justify-center shadow-xs">
              <EmptyState
                title="No budgets yet"
                subtitle="Create your first budget to start tracking"
                icon={<MoneySavingJarIcon size={44} className="text-slate-300" />}
              />
              <button
                onClick={handleOpenCreateModal}
                className="mt-4 flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-black text-white text-sm font-semibold rounded-xl shadow-xs transition cursor-pointer">
                <Add01Icon size={18} />
                <span>Create Budget</span>
              </button>
            </div>
          ) : filteredBudgetDetails.length === 0 ? (
            <div className="w-full py-12 bg-white border border-slate-200/80 rounded-2xl text-center shadow-xs">
              <p className="text-sm text-slate-500">
                Tidak ada pos budget yang cocok dengan pencarian "{searchQuery}"
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredBudgetDetails.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleOpenItemEditModal(item)}
                  className="group bg-white border border-slate-200/90 hover:border-slate-300 hover:shadow-md rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 cursor-pointer overflow-hidden">
                  {/* Top: Account info + Remark + Status Badge */}
                  <div>
                    <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-100 p-1 flex items-center justify-center shrink-0">
                          <img
                            src={getAccountsImg(item.accountName)}
                            alt={item.accountName}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-xs font-medium text-slate-400 truncate">
                            {item.accountName}
                          </span>
                          <h3 className="text-sm font-semibold text-slate-900 truncate group-hover:text-blue-600 transition-colors">
                            {item.remark}
                          </h3>
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-full border shrink-0 ${item.isOverBudget
                            ? "bg-rose-50 text-rose-600 border-rose-200"
                            : "bg-emerald-50 text-emerald-600 border-emerald-200"
                          }`}>
                        {item.isOverBudget ? "Over Budget" : "Safe"}
                      </span>
                    </div>

                    {/* Middle: 3 Metrics in a Clean Light Box */}
                    <div className="grid grid-cols-3 gap-2 my-4 p-3 bg-slate-50/80 rounded-xl border border-slate-100">
                      <div className="flex flex-col">
                        <span className="text-[11px] text-slate-400">Budget</span>
                        <span className="text-xs font-semibold text-slate-800 tabular-nums mt-0.5 truncate">
                          {formatBalance(formatCurrency(item.amount), hideBalance)}
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[11px] text-slate-400">Terpakai</span>
                        <span
                          className={`text-xs font-semibold tabular-nums mt-0.5 truncate ${item.isOverBudget ? "text-rose-600" : "text-slate-800"
                            }`}>
                          {formatBalance(formatCurrency(item.displaySpending), hideBalance)}
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[11px] text-slate-400">Sisa</span>
                        <span
                          className={`text-xs font-semibold tabular-nums mt-0.5 truncate ${item.saving < 0 ? "text-rose-600 font-bold" : "text-emerald-600"
                            }`}>
                          {formatBalance(formatCurrency(item.saving), hideBalance)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Bottom: Progress Bar */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[11px] text-slate-400">Penggunaan Budget</span>
                      <span
                        className={`text-xs font-bold tabular-nums ${item.isOverBudget
                            ? "text-rose-600"
                            : item.percent > 85
                              ? "text-amber-600"
                              : "text-slate-700"
                          }`}>
                        {item.percent}%
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${item.isOverBudget
                            ? "bg-rose-500"
                            : item.percent > 85
                              ? "bg-amber-500"
                              : "bg-emerald-500"
                          }`}
                        style={{ width: `${Math.min(item.percent, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ComponentBudgetTransferModal
        open={modal?.type === "listTransfer"}
        budget={modal?.type === "listTransfer" ? modal.data : null}
        accounts={accounts}
        hideBalance={hideBalance}
        onClose={() => setModal(null)}
      />

      <ComponentBudgetEditModal
        open={modal?.type === "editBudget" || modal?.type === "createBudgetPrimary"}
        isCreate={modal?.type === "createBudgetPrimary"}
        periodLabel={formatPeriod(start, end).label}
        budget={budgetPrimary}
        amount={amount}
        amountInput={amountInput}
        loading={loading}
        onAmountChange={handleAmountChange}
        onSubmit={modal?.type === "createBudgetPrimary" ? handleCreatePrimaryBudget : handleUpdateBudget}
        onClose={handleCloseEditModal}
      />

      <ComponentBudgetFormModal
        open={modal?.type === "createItemBudget" || modal?.type === "editItemBudget"}
        budget={modal?.type === "editItemBudget" ? modal.data : null}
        accounts={accounts}
        loading={loading}
        onSubmit={handleItemFormSubmit}
        onDeleteSuccess={handleItemDeleteSuccess}
        onClose={() => setModal(null)}
      />
    </>
  );
}
