import { useMemo, useState } from "react";
import { ArrowRight01Icon, Wallet01Icon } from "hugeicons-react";
import type { Account } from "../../accounts/types/account";
import type { Budget } from "../types/budget";
import { groupBudgetByOriginalAccount } from "../utils/groupBudgetByOriginalAccount.helper";
import {
  formatBalance,
  formatCurrency,
} from "../../../shared/utils/format.helper";
import { getAccountsImg } from "../../../shared/utils/style.helper";
import BottomSheet from "../../../shared/ui/BottomSheet";

type AllocationItem = {
  accountId: string;
  accountName: string;
  total: number;
  percent: number;
  items: Budget[];
};

type Props = {
  items: AllocationItem[];
  summary: {
    budgetAmount: number;
    totalAllocation: number;
    remainingBudget: number;
    remainingPercent: number;
    isOverBudget: boolean;
  };
  accounts: Account[];
  hideBalance: boolean;
};

export default function ComponentCardListTransfer({
  items,
  summary,
  accounts,
  hideBalance,
}: Props) {
  const [selected, setSelected] = useState<AllocationItem | null>(null);

  const breakdownAccounts = useMemo(
    () =>
      selected
        ? groupBudgetByOriginalAccount(selected.items, accounts)
        : [],
    [selected, accounts]
  );

  return (
    <>
      <section className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Wallet01Icon size={14} className="text-slate-500" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Alokasi Transfer Rekening
            </h2>
          </div>
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
              summary.isOverBudget
                ? "bg-rose-50 text-rose-600 border-rose-200"
                : "bg-emerald-50 text-emerald-700 border-emerald-200"
            }`}
          >
            {summary.isOverBudget ? "Melebihi Anggaran" : "Alokasi Aman"}
          </span>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
          {/* Account List */}
          <div className="divide-y divide-slate-100">
            {items.map((item) => (
              <div
                key={item.accountId}
                onClick={() => setSelected(item)}
                className="flex cursor-pointer items-center justify-between px-4 py-3 hover:bg-slate-50/80 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center p-1.5 shrink-0">
                    <img
                      src={getAccountsImg(item.accountName)}
                      alt={item.accountName}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-semibold text-slate-900 truncate">
                      {item.accountName}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {item.items.length} pos anggaran • {item.percent.toFixed(1)}%
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-bold text-slate-900 tabular-nums">
                    {formatBalance(formatCurrency(item.total), hideBalance)}
                  </span>
                  <ArrowRight01Icon size={14} className="text-slate-400" />
                </div>
              </div>
            ))}
          </div>

          {/* Summary Footer */}
          <div className="flex items-center justify-between bg-slate-50/80 px-4 py-3 border-t border-slate-100">
            <span className="text-xs font-semibold text-slate-600">Total Alokasi</span>
            <span className="text-xs font-bold text-slate-900 tabular-nums">
              {formatBalance(formatCurrency(summary.totalAllocation), hideBalance)}
            </span>
          </div>
        </div>
      </section>

      <BottomSheet
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? `Rincian Alokasi - ${selected.accountName}` : "Rincian Alokasi"}
      >
        {selected && (
          <div className="flex flex-col">
            <div className="divide-y divide-slate-100">
              {breakdownAccounts.map((item) => (
                <div
                  key={item.accountId}
                  className="flex items-center justify-between px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center p-1.5 shrink-0">
                      <img
                        src={getAccountsImg(item.accountName)}
                        alt={item.accountName}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <span className="text-xs font-medium text-slate-700">
                      {item.accountName}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-slate-900 tabular-nums">
                    {formatBalance(formatCurrency(item.total), hideBalance)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-between bg-slate-50 px-4 py-3.5 text-xs font-bold text-slate-900 border-t border-slate-100">
              <span>Total</span>
              <span className="tabular-nums">
                {formatBalance(formatCurrency(selected.total), hideBalance)}
              </span>
            </div>
          </div>
        )}
      </BottomSheet>
    </>
  );
}
