import Modal from "../../../../shared/ui/Modal";
import type { Transaction } from "../../types/transaction";
import {
  getAmountDisplay,
  getCategoryName,
  getTypeDisplay,
} from "../../utils/ui.helpers";

type Props = {
  open: boolean;
  loading: boolean;
  transaction: Transaction | null;
  accountLookup?: Record<string, string>;
  categoryLookup?: Record<string, string>;
  onDelete: () => void;
  onClose: () => void;
};

export default function TransactionDeleteModal({
  open,
  loading,
  transaction,
  categoryLookup = {},
  onDelete,
  onClose,
}: Props) {
  if (!open || !transaction) return null;

  const typeConfig = getTypeDisplay(transaction.typeId);
  const amountConfig = getAmountDisplay(transaction);
  const categoryName = getCategoryName(transaction.categoryId, categoryLookup);

  const badgeStyle =
    transaction.typeId === "TP001"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200/60"
      : transaction.typeId === "TP002"
        ? "bg-rose-50 text-rose-700 border-rose-200/60"
        : "bg-blue-50 text-blue-700 border-blue-200/60";

  return (
    <Modal
      title="Delete Transaction"
      textButton="Delete"
      loading={loading}
      onSubmit={onDelete}
      onClose={onClose}>
      <p className="px-5 pt-4 text-sm text-slate-600">
        Are you sure you want to delete this transaction? This action cannot be undone.
      </p>

      {/* Preview Card */}
      <div className="m-4 p-4 rounded-xl border border-rose-200 bg-rose-50/30 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex flex-col min-w-0">
              <span className="font-semibold text-slate-900 text-sm truncate">
                {transaction.remark || "No remark"}
              </span>
              <span className="text-xs text-slate-500 truncate">
                {categoryName !== "-" ? categoryName : typeConfig.label}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-end shrink-0">
            <span className={`text-sm font-bold ${amountConfig.className}`}>
              {amountConfig.label}
            </span>
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border mt-1 ${badgeStyle}`}>
              {typeConfig.label}
            </span>
          </div>
        </div>
      </div>
    </Modal>
  );
}
