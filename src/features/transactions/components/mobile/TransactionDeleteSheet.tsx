import { Delete02Icon } from "hugeicons-react";
import BottomSheet from "../../../../shared/ui/BottomSheet";
import type { Transaction } from "../../types/transaction";

type Props = {
  open: boolean;
  loading: boolean;
  transaction: Transaction | null;
  onDelete: () => void;
  onClose: () => void;
};

export default function TransactionDeleteSheet({
  open,
  loading,
  transaction,
  onDelete,
  onClose,
}: Props) {
  return (
    <BottomSheet open={open} onClose={onClose} title="Hapus Transaksi">
      <div className="flex flex-col gap-4 p-4">
        <p className="text-xs text-slate-600">
          Apakah Anda yakin ingin menghapus transaksi "
          <span className="font-semibold text-slate-900">
            {transaction?.remark || "Tanpa catatan"}
          </span>
          "? Tindakan ini tidak dapat dibatalkan.
        </p>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onDelete}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 py-2.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
          >
            <Delete02Icon size={15} />
            <span>{loading ? "Menghapus..." : "Hapus Transaksi"}</span>
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
