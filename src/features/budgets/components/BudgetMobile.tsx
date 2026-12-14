import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Add01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  MoneySavingJarIcon,
  NoteEditIcon,
  PlusSignIcon,
  ViewIcon,
  ViewOffSlashIcon,
  Wallet01Icon,
} from "hugeicons-react";
import type { Account } from "../../accounts/types/account";
import type { Budget } from "../types/budget";
import type { Transaction } from "../../transactions/types/transaction";
import { useBalance } from "../../../shared/context/BalanceContext";
import { useTransactionPeriod } from "../../transactions/hooks/useTransactionPeriod";
import { formatPeriod } from "../../transactions/utils/date.helper";
import { formatBalance, formatCurrency } from "../../../shared/utils/format.helper";
import { useBudgetSummary } from "../hooks/useBudgetSummary";
import { useBudgetEdit } from "../hooks/useBudgetEdit";
import EmptyState from "../../../shared/ui/EmptyState";
import ComponentCardListTransfer from "./ComponentCardListTransfer";
import ComponentListBudgetDetail from "./ComponentListBudgetDetail";
import BottomSheetEditBudget from "./BottomSheetEditBudget";
import BudgetMobileSkeleton from "./BudgetMobileSkeleton";

type Props = {
  budgets: Budget[];
  accounts: Account[];
  transactions: Transaction[];
  loading: boolean;
  refetch: () => Promise<void>;
};

export default function BudgetMobile(props: Props) {
  const navigate = useNavigate();
  const { hideBalance, setHideBalance } = useBalance();

  const [openEditBudget, setOpenEditBudget] = useState(false);
  const [selectedBudget, setSelectedBudget] = useState<Budget | null>(null);

  const period = useTransactionPeriod(true);
  const { label: periodLabel, year: periodYear } = formatPeriod(period.start, period.end);

  const summary = useBudgetSummary({
    ...props,
    start: period.start,
    end: period.end,
  });

  const sortedBudgetItems = [...summary.budgetItems].sort((a, b) => {
    const accountA = props.accounts.find((account) => account.id === a.accountId);
    const accountB = props.accounts.find((account) => account.id === b.accountId);
    return (accountA?.name ?? "").localeCompare(accountB?.name ?? "");
  });

  const budgetEdit = useBudgetEdit(props.refetch);

  function handleOpenEdit() {
    if (summary.primary) {
      setSelectedBudget(summary.primary);
      budgetEdit.open(summary.primary);
    } else {
      setSelectedBudget(null);
      budgetEdit.open();
    }
    setOpenEditBudget(true);
  }

  function handleCloseEdit() {
    budgetEdit.reset();
    setSelectedBudget(null);
    setOpenEditBudget(false);
  }

  if (props.loading) {
    return <BudgetMobileSkeleton />;
  }

  const hasPrimaryBudget = !!summary.primary || summary.summary.budgetAmount > 0;

  return (
    <div className="min-h-screen bg-slate-50/70 pb-8">
      {/* MONOCHROME BLACK HERO */}
      <div className="bg-black text-white px-4 pt-8 pb-6 rounded-b-3xl shadow-sm">
        <div className="flex flex-col gap-4">
          {/* Top Bar: Title & Create Button */}
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="text-sm font-bold text-white">Anggaran</h1>
              <p className="text-[11px] text-white/60">
                Kelola alokasi & batas pengeluaran
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/budget/create")}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-white text-slate-900 hover:bg-slate-100 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
            >
              <PlusSignIcon size={14} />
              <span>Tambah Pos</span>
            </button>
          </div>

          {/* Period Navigator */}
          <div className="flex items-center justify-between bg-white/10 border border-white/10 rounded-2xl px-3 py-2">
            <button
              type="button"
              onClick={period.prev}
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
              onClick={period.next}
              disabled={period.isMaxPeriod}
              className={`w-8 h-8 rounded-xl flex items-center justify-center transition ${
                period.isMaxPeriod
                  ? "bg-white/5 text-white/25 cursor-not-allowed"
                  : "bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              }`}
              aria-label="Periode berikutnya"
            >
              <ArrowRight01Icon size={16} />
            </button>
          </div>

          {/* Total Primary Budget */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex flex-col gap-1">
              <span className="text-xs text-white/60 font-medium">
                Total Anggaran Periode Ini
              </span>
              <div className="flex items-center gap-2.5">
                <span className="text-2xl font-bold tracking-tight text-white tabular-nums">
                  {hasPrimaryBudget
                    ? formatBalance(formatCurrency(summary.summary.budgetAmount), hideBalance)
                    : "Rp 0"}
                </span>

                {hideBalance !== undefined && setHideBalance && (
                  <button
                    type="button"
                    onClick={() => setHideBalance(!hideBalance)}
                    className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 hover:text-white transition cursor-pointer"
                    aria-label="Toggle visibilitas anggaran"
                  >
                    {hideBalance ? <ViewIcon size={15} /> : <ViewOffSlashIcon size={15} />}
                  </button>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleOpenEdit}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white transition cursor-pointer"
            >
              {hasPrimaryBudget ? (
                <>
                  <NoteEditIcon size={14} />
                  <span>Ubah</span>
                </>
              ) : (
                <>
                  <Add01Icon size={14} />
                  <span>Atur Target</span>
                </>
              )}
            </button>
          </div>

          {/* 2-Column Allocation & Remaining Summary */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white/10 border border-white/10">
              <div className="w-8 h-8 rounded-xl bg-white/10 text-white flex items-center justify-center shrink-0">
                <Wallet01Icon size={16} />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[11px] text-white/60">Total Alokasi</span>
                <span className="text-xs font-bold text-white tabular-nums truncate">
                  {formatBalance(formatCurrency(summary.summary.totalAllocation), hideBalance)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white/10 border border-white/10">
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  summary.summary.isOverBudget
                    ? "bg-rose-500/20 text-rose-400"
                    : "bg-emerald-500/20 text-emerald-400"
                }`}
              >
                <MoneySavingJarIcon size={16} />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[11px] text-white/60">
                  {summary.summary.isOverBudget ? "Over Alokasi" : "Sisa Anggaran"}
                </span>
                <span
                  className={`text-xs font-bold tabular-nums truncate ${
                    summary.summary.isOverBudget ? "text-rose-300" : "text-emerald-300"
                  }`}
                >
                  {formatBalance(formatCurrency(summary.summary.remainingBudget), hideBalance)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex flex-col gap-4 px-4 pt-4">
        {summary.isEmpty ? (
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs flex flex-col items-center gap-3">
            <EmptyState
              title="Belum ada pos anggaran"
              subtitle="Tambahkan pos alokasi anggaran untuk periode ini"
              icon={<MoneySavingJarIcon />}
            />
            <button
              type="button"
              onClick={() => navigate("/budget/create")}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold cursor-pointer transition"
            >
              <PlusSignIcon size={14} />
              <span>Buat Pos Anggaran</span>
            </button>
          </div>
        ) : (
          <>
            <ComponentCardListTransfer
              items={summary.allocationItems}
              summary={summary.summary}
              accounts={props.accounts}
              hideBalance={hideBalance}
            />

            <ComponentListBudgetDetail
              items={sortedBudgetItems}
              hideBalance={hideBalance}
            />
          </>
        )}
      </div>

      <BottomSheetEditBudget
        open={openEditBudget}
        budget={selectedBudget}
        periodStart={period.start}
        periodLabel={periodLabel}
        edit={budgetEdit}
        onClose={handleCloseEdit}
      />
    </div>
  );
}
