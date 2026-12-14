import { formatDateFull, formatCurrency, formatBalance } from "../../../../shared/utils/format.helper";
import type { Transaction } from "../../types/transaction";
import ComponentTransactionItem from "./TransactionItemMobile";

type Props = {
  group: TransactionGroup;
  accountMap: Record<string, string>;
  categoryMap: Record<string, string>;
  hideBalance: boolean;
  activeSwipeId: string | null;
  setActiveSwipeId: (id: string | null) => void;
  navigate: (path: string) => void;
  setSelectedTransaction: (trx: Transaction) => void;
  setOpen: (val: boolean) => void;
};

type TransactionGroup = {
  date: string;
  totalExpense: number;
  items: Transaction[];
};

export default function TransactionGroupMobile({
  group,
  accountMap,
  categoryMap,
  hideBalance,
  activeSwipeId,
  setActiveSwipeId,
  navigate,
  setSelectedTransaction,
  setOpen,
}: Props) {
  return (
    <div className="bg-white border-b border-slate-100 last:border-b-0">
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50/90 border-y border-slate-100/80">
        <span className="text-[11px] text-slate-500 font-semibold tracking-wide">
          {formatDateFull(group.date)}
        </span>
        {group.totalExpense > 0 && (
          <span className="text-[11px] text-slate-500 font-semibold tabular-nums">
            -{formatBalance(formatCurrency(group.totalExpense), hideBalance)}
          </span>
        )}
      </div>

      <div>
        {group.items.map((row) => (
          <ComponentTransactionItem
            key={row.id}
            row={row}
            accountMap={accountMap}
            categoryMap={categoryMap}
            hideBalance={hideBalance}
            isOpen={activeSwipeId === row.id}
            onOpen={() => setActiveSwipeId(row.id)}
            onClose={() => setActiveSwipeId(null)}
            onEdit={() => navigate(`/transaction/edit/${row.id}`)}
            onDelete={() => {
              setSelectedTransaction(row);
              setOpen(true);
            }}
          />
        ))}
      </div>
    </div>
  );
}
