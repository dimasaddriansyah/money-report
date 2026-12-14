import { useMemo } from "react";
import type { Category } from "../../categories/types/category";
import type { Transaction } from "../../transactions/types/transaction";
import { formatBalance, formatCurrency } from "../../../shared/utils/format.helper";
import { useBalance } from "../../../shared/context/BalanceContext";
import { FireIcon } from "hugeicons-react";

type Props = {
  transactions: Transaction[];
  categories: Category[];
  accounts?: any[];
  onEdit?: (transaction: Transaction) => void;
};

export default function DashboardSectionTopExpenses({
  transactions,
  categories,
}: Props) {
  const { hideBalance } = useBalance();

  const categoryMap = useMemo(
    () => Object.fromEntries(categories.map((row) => [row.id, row.name])),
    [categories]
  );

  // Akumulasi total pengeluaran berdasarkan Remark/Aktivitas pada periode aktif
  const { list: topExpenses, totalExpense } = useMemo(() => {
    const remarkTotals: Record<
      string,
      { key: string; displayName: string; total: number; count: number; categoryName: string }
    > = {};
    let grandTotal = 0;

    transactions.forEach((trx) => {
      if (trx.typeId !== "TP002") return;
      grandTotal += trx.amount;

      const catName = (trx.categoryId && categoryMap[trx.categoryId]) || "Pengeluaran";
      const cleanRemark = trx.remark?.trim();
      const rawName = cleanRemark || catName;
      // Normalisasi key (case-insensitive & trim) agar "nasi padang" dan "Nasi Padang" terakumulasi jadi satu
      const key = rawName.toLowerCase();

      if (!remarkTotals[key]) {
        remarkTotals[key] = {
          key,
          displayName: rawName,
          total: 0,
          count: 0,
          categoryName: catName,
        };
      }

      remarkTotals[key].total += trx.amount;
      remarkTotals[key].count += 1;
    });

    const sortedList = Object.values(remarkTotals).sort((a, b) => b.total - a.total);

    return {
      list: sortedList.slice(0, 5),
      totalExpense: grandTotal,
    };
  }, [transactions, categoryMap]);

  const maxExpenseAmount = useMemo(() => {
    return topExpenses[0]?.total || 1;
  }, [topExpenses]);

  // Gradasi warna merah berdasarkan tingkatan (nomor 1 paling gelap)
  const rankBarStyle = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-gradient-to-r from-rose-800 to-rose-700";
      case 2:
        return "bg-gradient-to-r from-rose-700 to-rose-600";
      case 3:
        return "bg-gradient-to-r from-rose-600 to-rose-500";
      case 4:
        return "bg-gradient-to-r from-rose-500 to-rose-400";
      default:
        return "bg-gradient-to-r from-rose-400 to-rose-300";
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
            <FireIcon size={14} />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-slate-800">Top Expenses</h3>
            <p className="text-[11px] text-slate-400">Akumulasi pengeluaran per aktivitas periode ini</p>
          </div>
        </div>
        {topExpenses.length > 0 && (
          <span className="text-[10px] font-semibold text-slate-500 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-100">
            Top {topExpenses.length}
          </span>
        )}
      </div>

      {/* Horizontal Bar Chart List */}
      {topExpenses.length === 0 ? (
        <div className="py-6 text-center text-xs text-slate-400 bg-slate-50/50 rounded-xl border border-dashed border-slate-100">
          Belum ada data pengeluaran pada periode ini.
        </div>
      ) : (
        <div className="space-y-2.5">
          {topExpenses.map((item, index) => {
            const rank = index + 1;
            const percent = totalExpense > 0 ? (item.total / totalExpense) * 100 : 0;
            const barWidthPercent = Math.max(6, Math.round((item.total / maxExpenseAmount) * 100));

            return (
              <div
                key={item.key}
                className="p-2.5 rounded-xl border border-slate-100 bg-white hover:bg-slate-50/80 transition flex flex-col gap-2"
              >
                {/* Top Info Row: Rata Kiri & Rata Kanan */}
                <div className="flex items-center justify-between gap-2 text-left">
                  {/* Left-aligned title & transaction count */}
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-4 h-4 rounded text-[10px] flex items-center justify-center font-bold shrink-0 bg-slate-100 text-slate-500 border border-slate-200/80">
                      #{rank}
                    </span>

                    <div className="min-w-0 flex flex-col">
                      <span className="text-xs font-semibold text-slate-800 truncate text-left" title={item.displayName}>
                        {item.displayName}
                      </span>
                      <span className="text-[10px] text-slate-400 text-left">
                        {item.displayName.toLowerCase() !== item.categoryName.toLowerCase()
                          ? `${item.categoryName} • ${item.count} transaksi`
                          : `${item.count} transaksi`}
                      </span>
                    </div>
                  </div>

                  {/* Right-aligned Amount & Percent */}
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-rose-600 tabular-nums">
                      -{formatBalance(formatCurrency(item.total), hideBalance)}
                    </p>
                    <p className="text-[10px] font-medium text-slate-400">
                      {percent.toFixed(1)}%
                    </p>
                  </div>
                </div>

                {/* Horizontal Bar Track & Red Gradient Fill */}
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${rankBarStyle(
                      rank
                    )}`}
                    style={{ width: `${barWidthPercent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
