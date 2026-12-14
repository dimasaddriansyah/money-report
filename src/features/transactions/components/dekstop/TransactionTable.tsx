import { Delete02Icon, NoteEditIcon } from "hugeicons-react";
import { formatBalance, formatDateDay, formatDateTime } from "../../../../shared/utils/format.helper";
import { getAccountsImg, getCategoriesImg } from "../../../../shared/utils/style.helper";
import type { Transaction } from "../../types/transaction";
import { getAccountDisplay, getAmountDisplay, getCategoryName, getTypeDisplay } from "../../utils/ui.helpers";

type Props = {
  transactions: Transaction[];
  page: number;
  limit: number;
  accountLookup: Record<string, string>;
  categoryLookup: Record<string, string>;
  hideBalance: boolean;
  selectedIds?: string[];
  isAllSelected?: boolean;
  onSelectAll?: () => void;
  onToggleSelect?: (id: string) => void;
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
};

export default function TransactionTable({
  transactions,
  page,
  limit,
  accountLookup,
  categoryLookup,
  hideBalance,
  selectedIds = [],
  isAllSelected = false,
  onSelectAll,
  onToggleSelect,
  onEdit,
  onDelete,
}: Props) {
  const showCheckbox = !!onToggleSelect;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm [&_th]:px-4 [&_th]:py-2.5 [&_td]:px-4 [&_td]:py-3">
        <thead className="bg-slate-50/70">
          <tr className="text-left text-xs font-semibold text-slate-500 border-b border-slate-100">
            {showCheckbox && (
              <th className="w-10 text-center">
                <input
                  type="checkbox"
                  checked={isAllSelected}
                  onChange={onSelectAll}
                  className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-black accent-slate-900 cursor-pointer"
                />
              </th>
            )}
            <th className="w-12">#</th>
            <th>Date</th>
            <th>Activity / Remark</th>
            <th>Account</th>
            <th className="w-36 text-right">Nominal</th>
            <th className="w-28 text-center">Status</th>
            <th className="w-16 text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          {transactions.map((row, index) => {
            const isSelected = selectedIds.includes(row.id);
            const typeConfig = getTypeDisplay(row.typeId);
            const amountConfig = getAmountDisplay(row);
            const categoryName = getCategoryName(row.categoryId, categoryLookup);
            const isSpecialRemark = /\[.*?\]/.test(row.remark || "");

            const badgeStyle =
              row.typeId === "TP001"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200/60"
                : row.typeId === "TP002"
                ? "bg-rose-50 text-rose-700 border-rose-200/60"
                : "bg-blue-50 text-blue-700 border-blue-200/60";

            return (
              <tr
                key={row.id}
                className={`${
                  isSelected
                    ? "bg-slate-50/90 font-medium"
                    : isSpecialRemark
                    ? "bg-red-50/50"
                    : "bg-white"
                } border-b border-slate-100 hover:bg-slate-50/80 transition`}
              >
                {showCheckbox && (
                  <td className="text-center" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onToggleSelect?.(row.id)}
                      className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-black accent-slate-900 cursor-pointer"
                    />
                  </td>
                )}
                <td className="text-slate-400 font-medium text-xs">{(page - 1) * limit + index + 1}</td>
                <td>
                  <div className="flex flex-col">
                    <span className="text-slate-900 font-medium text-xs">{formatDateDay(row.date)}</span>
                    <span className="text-[11px] text-slate-400">{formatDateTime(row.date) || "-"}</span>
                  </div>
                </td>

                <td>
                  <div className="flex items-center gap-3">
                    <img
                      src={getCategoriesImg(categoryName)}
                      alt={categoryName}
                      className="w-7 h-7 object-contain shrink-0"
                    />
                    <div className="flex flex-col min-w-0">
                      <span className="text-slate-900 font-medium text-xs truncate">
                        {row.remark || "-"}
                      </span>
                      <span className="text-[11px] text-slate-400 truncate">{categoryName}</span>
                    </div>
                  </div>
                </td>

                <td>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {getAccountDisplay(row, accountLookup).map((name, idx, arr) => (
                      <span key={idx} className="flex items-center gap-1.5 text-xs text-slate-700">
                        <img
                          src={getAccountsImg(name)}
                          alt={name}
                          className="w-6 h-6 object-contain"
                        />
                        <span className="font-medium text-xs">{name}</span>
                        {idx < arr.length - 1 && (
                          <span className="text-slate-400 text-xs">→</span>
                        )}
                      </span>
                    ))}
                  </div>
                </td>

                <td className={`text-right ${amountConfig.className}`}>
                  <span className="font-semibold text-xs tabular-nums">
                    {formatBalance(amountConfig.label, hideBalance)}
                  </span>
                </td>

                <td className="text-center">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border ${badgeStyle}`}
                  >
                    {typeConfig.label}
                  </span>
                </td>

                <td>
                  <div className="flex items-center justify-center gap-1.5">
                    <button
                      onClick={() => onEdit(row)}
                      className="p-1.5 hover:bg-amber-50 text-slate-400 hover:text-amber-600 rounded-lg transition cursor-pointer"
                      title="Edit transaction"
                    >
                      <NoteEditIcon className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(row)}
                      className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition cursor-pointer"
                      title="Delete transaction"
                    >
                      <Delete02Icon className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
