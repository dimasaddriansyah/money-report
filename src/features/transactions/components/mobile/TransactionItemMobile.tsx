import { ArrowRight01Icon, Delete02Icon, NoteEditIcon } from "hugeicons-react";
import { getAccountDisplay, getAmountDisplay, getCategoryName } from "../../utils/ui.helpers";
import { formatBalance } from "../../../../shared/utils/format.helper";
import SwipeableItem from "../../../../shared/ui/SwipeableItem";
import type { Transaction } from "../../types/transaction";
import { getAccountsImg, getCategoriesImg } from "../../../../shared/utils/style.helper";

type Props = {
  row: Transaction;
  accountMap: Record<string, string>;
  categoryMap: Record<string, string>;
  hideBalance: boolean;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

export default function ComponentTransactionItem({
  row,
  accountMap,
  categoryMap,
  hideBalance,
  isOpen,
  onOpen,
  onClose,
  onEdit,
  onDelete,
}: Props) {
  const amountConfig = getAmountDisplay(row);
  const categoryName = getCategoryName(row.categoryId, categoryMap);
  const accounts = getAccountDisplay(row, accountMap);
  const isSpecialRemark = /\[.*?\]/.test(row.remark || "");

  return (
    <div className="relative overflow-hidden border-b border-slate-100/80 last:border-b-0 touch-pan-y">
      <div className="absolute inset-y-0 right-0 flex">
        <div
          onClick={onEdit}
          className="w-14 flex items-center justify-center bg-slate-800 text-white cursor-pointer active:bg-slate-900"
        >
          <NoteEditIcon size={18} />
        </div>
        <div
          onClick={onDelete}
          className="w-14 flex items-center justify-center bg-rose-600 text-white cursor-pointer active:bg-rose-700"
        >
          <Delete02Icon size={18} />
        </div>
      </div>

      <SwipeableItem isOpen={isOpen} onOpen={onOpen} onClose={onClose}>
        <div className={`px-4 py-3.5 transition-colors ${isSpecialRemark ? "bg-rose-50/40" : "bg-white hover:bg-slate-50"}`}>
          <div className="flex items-center justify-between gap-3">
            {/* Left: Category Icon & Details */}
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center p-2 shrink-0">
                <img
                  src={getCategoriesImg(categoryName)}
                  alt={categoryName}
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="flex flex-col min-w-0 flex-1 gap-1">
                <span className="text-xs font-semibold text-slate-900 truncate">
                  {row.remark || categoryName}
                </span>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] text-slate-400 truncate">
                    {categoryName}
                  </span>
                  <span className="text-[10px] text-slate-300">•</span>
                  <div className="flex items-center gap-1">
                    {accounts.map((name: string, i: number, arr: string[]) => (
                      <span key={i} className="inline-flex items-center gap-1">
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-slate-100/80 border border-slate-200/60 text-slate-600">
                          <img
                            src={getAccountsImg(name)}
                            alt={name}
                            className="w-3 h-3 object-contain shrink-0"
                          />
                          <span className="text-[10px] font-medium truncate max-w-22">
                            {name}
                          </span>
                        </span>
                        {i < arr.length - 1 && (
                          <ArrowRight01Icon size={10} className="text-slate-400" />
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Amount */}
            <div className="text-right shrink-0">
              <span className={`text-xs font-bold tabular-nums ${amountConfig.className}`}>
                {formatBalance(amountConfig.label, hideBalance)}
              </span>
            </div>
          </div>
        </div>
      </SwipeableItem>
    </div>
  );
}
