import { useNavigate } from "react-router-dom";
import { formatBalance, formatCurrency } from "../../../shared/utils/format.helper";
import { getAccountsImg } from "../../../shared/utils/style.helper";

type BudgetItem = {
  id: string;
  accountId: string | null;
  accountName: string;
  remark: string;
  amount: number;
  spent: number;
  remaining: number;
  progress: number;
  isOverBudget: boolean;
};

type Props = {
  items: BudgetItem[];
  hideBalance: boolean;
};

export default function ComponentListBudgetDetail({
  items,
  hideBalance,
}: Props) {
  const navigate = useNavigate();

  return (
    <section className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Daftar Pos Anggaran ({items.length})
        </h2>
      </div>

      <div className="flex flex-col gap-3">
        {items.map((item) => {
          const pct = Math.round(item.progress);

          return (
            <div
              key={item.id}
              onClick={() => navigate(`/budget/edit/${item.id}`)}
              className="bg-white hover:bg-slate-50/70 border border-slate-200/80 rounded-2xl p-4 shadow-2xs cursor-pointer transition flex flex-col gap-3"
            >
              {/* Top Row: Account Icon, Remark, Status Badge */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center p-2 shrink-0">
                    <img
                      src={getAccountsImg(item.accountName)}
                      alt={item.accountName}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-bold text-slate-900 truncate">
                      {item.remark || "Tanpa catatan"}
                    </span>
                    <span className="text-[11px] text-slate-400 truncate">
                      {item.accountName}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold border ${
                      item.isOverBudget
                        ? "bg-rose-50 text-rose-600 border-rose-200"
                        : "bg-slate-100 text-slate-800 border-slate-200/80"
                    }`}
                  >
                    {item.isOverBudget ? `Over (${pct}%)` : `${pct}%`}
                  </span>
                </div>
              </div>

              {/* Monochrome Progress Bar */}
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    item.isOverBudget || pct >= 90 ? "bg-rose-600" : "bg-slate-900"
                  }`}
                  style={{ width: `${Math.min(100, item.progress)}%` }}
                />
              </div>

              {/* Bottom 3-Column Metrics */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-left">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400">Anggaran</span>
                  <span className="text-xs font-bold text-slate-900 tabular-nums truncate">
                    {formatBalance(formatCurrency(item.amount), hideBalance)}
                  </span>
                </div>

                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400">Terpakai</span>
                  <span className="text-xs font-bold text-rose-600 tabular-nums truncate">
                    {formatBalance(formatCurrency(item.spent), hideBalance)}
                  </span>
                </div>

                <div className="flex flex-col text-right">
                  <span className="text-[10px] text-slate-400">Sisa</span>
                  <span
                    className={`text-xs font-bold tabular-nums truncate ${
                      item.remaining < 0 ? "text-rose-600" : "text-emerald-600"
                    }`}
                  >
                    {formatBalance(formatCurrency(item.remaining), hideBalance)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
