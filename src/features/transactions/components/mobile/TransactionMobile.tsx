import { useNavigate } from "react-router-dom";
import type { Account } from "../../../accounts/types/account";
import type { Category } from "../../../categories/types/category";
import type { Transaction } from "../../types/transaction";
import { useBalance } from "../../../../shared/context/BalanceContext";
import { useMemo, useState } from "react";
import { useTransactionActions } from "../../hooks/useTransactionActions";
import { toast } from "sonner";
import EmptyState from "../../../../shared/ui/EmptyState";
import { useGroupTransactionsByDate } from "../../hooks/useGroupTransactionsByDate";
import TransactionGroupMobile from "./TransactionGroupMobile";
import { useTransactionPeriod } from "../../hooks/useTransactionPeriod";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  Invoice01Icon,
  MoneyReceive01Icon,
  MoneySend01Icon,
  Search01Icon,
} from "hugeicons-react";
import TransactionComponentFilter from "../TransactionComponentFilter";
import { useSortedTransactions } from "../../hooks/useSortedTransactions";
import { useTransactionInfinite } from "../../hooks/useTransactionInfinite";
import TransactionDeleteSheet from "./TransactionDeleteSheet";
import { useTransactionMobileFilter } from "../../hooks/useTransactionMobileFilter";
import { createLookup } from "../../../../shared/utils/lookup.helper";
import { formatBalance, formatCurrency } from "../../../../shared/utils/format.helper";
import { formatPeriod } from "../../utils/date.helper";
import TransactionMobileSkeleton from "./TransactionMobileSkeleton";

type Props = {
  transactions: Transaction[];
  accounts: Account[];
  categories: Category[];
  loading: boolean;
  refetch: () => Promise<void>;
};

export default function TransactionMobile({
  transactions,
  accounts,
  categories,
  loading,
  refetch,
}: Props) {
  const navigate = useNavigate();
  const { hideBalance } = useBalance();
  const { start, end, prev, next, isCurrentPeriod } = useTransactionPeriod();
  const { label: periodLabel, year: periodYear } = formatPeriod(start, end);

  const [search, setSearch] = useState("");

  const {
    filteredTransactions,
    selectedType,
    setSelectedType,
    selectedAccount,
    setSelectedAccount,
    selectedCategory,
    setSelectedCategory,
  } = useTransactionMobileFilter({
    transactions,
    start,
    end,
  });

  const accountLookup = useMemo(() => createLookup(accounts), [accounts]);
  const categoryLookup = useMemo(() => createLookup(categories), [categories]);

  // Apply search filter on top of period + pill filters
  const searchedTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return filteredTransactions;

    return filteredTransactions.filter((trx) => {
      const remarkMatch = (trx.remark || "").toLowerCase().includes(q);
      const catName = (trx.categoryId && categoryLookup[trx.categoryId]) || "";
      const catMatch = catName.toLowerCase().includes(q);
      return remarkMatch || catMatch;
    });
  }, [filteredTransactions, search, categoryLookup]);

  // Period summary totals based on filtered transactions
  const periodSummary = useMemo(() => {
    let income = 0;
    let expense = 0;
    searchedTransactions.forEach((trx) => {
      if (trx.typeId === "TP001") income += trx.amount;
      if (trx.typeId === "TP002") expense += trx.amount;
    });
    return {
      income,
      expense,
      net: income - expense,
    };
  }, [searchedTransactions]);

  const sortedTransactions = useSortedTransactions(searchedTransactions);
  const { visibleTransactions, visibleCount, loadMore } =
    useTransactionInfinite(sortedTransactions);

  const grouped = useGroupTransactionsByDate(visibleTransactions);
  const isEmpty = grouped.length === 0;

  const [open, setOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);
  const [activeSwipeId, setActiveSwipeId] = useState<string | null>(null);

  const { deleteTransaction, loading: deleting } =
    useTransactionActions(refetch);

  async function handleDelete() {
    if (!selectedTransaction) return;
    try {
      const result = await deleteTransaction(selectedTransaction.id);
      toast.success("Deleted", {
        description: result.message,
      });
      setOpen(false);
      setSelectedTransaction(null);
    } catch (error: unknown) {
      let message = "Something went wrong";
      if (error instanceof Error) {
        message = error.message;
      }
      toast.error("Failed to delete", {
        description: message,
      });
    }
  }

  if (loading) {
    return <TransactionMobileSkeleton />;
  }

  return (
    <div className="min-h-screen bg-slate-50/70 pb-8">
      {/* MONOCHROME PERIOD & SUMMARY HEADER */}
      <div className="bg-black text-white px-4 pt-2 pb-6 rounded-b-3xl shadow-sm">
        <div className="flex flex-col gap-4">
          {/* Period Navigator */}
          <div className="flex items-center justify-between bg-white/10 border border-white/10 rounded-2xl px-3 py-2">
            <button
              type="button"
              onClick={prev}
              className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition cursor-pointer"
              aria-label="Periode sebelumnya"
            >
              <ArrowLeft01Icon size={16} />
            </button>

            <div className="flex flex-col items-center">
              <span className="text-[10px] text-white/60 font-medium">
                Periode {periodYear}
              </span>
              <span className="text-xs font-bold text-white tracking-wide">
                {periodLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={next}
              disabled={isCurrentPeriod}
              className={`w-8 h-8 rounded-xl flex items-center justify-center transition ${
                isCurrentPeriod
                  ? "bg-white/5 text-white/25 cursor-not-allowed"
                  : "bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              }`}
              aria-label="Periode berikutnya"
            >
              <ArrowRight01Icon size={16} />
            </button>
          </div>

          {/* 2-Column Income & Expense Summary */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white/10 border border-white/10">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <MoneyReceive01Icon size={16} />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[11px] text-white/60">Pemasukan</span>
                <span className="text-xs font-bold text-white tabular-nums truncate">
                  {formatBalance(formatCurrency(periodSummary.income), hideBalance)}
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
                  {formatBalance(formatCurrency(periodSummary.expense), hideBalance)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SEARCH & FILTER CONTROLS */}
      <div className="px-4 pt-4 flex flex-col gap-2.5">
        {/* Search Input */}
        <div className="relative flex items-center">
          <Search01Icon
            size={15}
            className="absolute left-3.5 text-slate-400 pointer-events-none"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari catatan atau kategori transaksi..."
            className="w-full ps-9 pe-9 py-2.5 text-xs rounded-xl border border-slate-200/80 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-black transition shadow-2xs"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <Cancel01Icon size={14} />
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <TransactionComponentFilter
          accounts={accounts}
          categories={categories}
          selectedType={selectedType}
          selectedAccount={selectedAccount}
          selectedCategory={selectedCategory}
          onChangeType={setSelectedType}
          onChangeAccount={setSelectedAccount}
          onChangeCategory={setSelectedCategory}
        />
      </div>

      {/* TRANSACTION LIST */}
      <div className="px-4 pt-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Daftar Transaksi ({searchedTransactions.length})
          </span>
        </div>

        {isEmpty ? (
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs">
            <EmptyState
              title="Tidak ada transaksi"
              subtitle="Belum ada data transaksi pada periode atau filter ini"
              icon={<Invoice01Icon />}
            />
          </div>
        ) : (
          <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-2xs">
            {grouped.map((group) => (
              <TransactionGroupMobile
                key={group.date}
                group={group}
                accountMap={accountLookup}
                categoryMap={categoryLookup}
                hideBalance={hideBalance}
                activeSwipeId={activeSwipeId}
                setActiveSwipeId={setActiveSwipeId}
                navigate={navigate}
                setSelectedTransaction={setSelectedTransaction}
                setOpen={setOpen}
              />
            ))}

            {visibleCount < searchedTransactions.length && (
              <div className="p-3 bg-slate-50/50 border-t border-slate-100">
                <button
                  type="button"
                  onClick={loadMore}
                  className="w-full py-2.5 rounded-xl bg-white border border-slate-200/80 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition cursor-pointer"
                >
                  Muat Lebih Banyak ({searchedTransactions.length - visibleCount} lagi)
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <TransactionDeleteSheet
        open={open}
        loading={deleting}
        transaction={selectedTransaction}
        onDelete={handleDelete}
        onClose={() => {
          setOpen(false);
          setSelectedTransaction(null);
        }}
      />
    </div>
  );
}
