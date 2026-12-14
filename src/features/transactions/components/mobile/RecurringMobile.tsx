import { useMemo, useState } from "react";
import {
  Delete02Icon,
  FlashIcon,
  NoteEditIcon,
  PlusSignIcon,
  RepeatIcon,
} from "hugeicons-react";
import type { RecurringTransaction } from "../../types/recurring";
import type { Account } from "../../../accounts/types/account";
import type { Category } from "../../../categories/types/category";
import { formatBalance } from "../../../../shared/utils/format.helper";
import { getAccountsImg, getCategoriesImg } from "../../../../shared/utils/style.helper";
import { getAccountDisplay, getAmountDisplay, getCategoryName } from "../../utils/ui.helpers";
import { getScheduleDisplay, isDueToday } from "../../utils/recurring.helper";
import { useBalance } from "../../../../shared/context/BalanceContext";
import BottomSheet from "../../../../shared/ui/BottomSheet";
import { toast } from "sonner";

type Props = {
  recurringTransactions: RecurringTransaction[];
  accounts: Account[];
  categories: Category[];
  loading: boolean;
  onCreate: () => void;
  onEdit: (recurring: RecurringTransaction) => void;
  onDelete: (id: string) => Promise<any>;
  onToggleActive: (id: string, currentStatus: boolean) => Promise<any>;
  onRecordNow: (recurring: RecurringTransaction) => Promise<any>;
};

export default function RecurringMobile({
  recurringTransactions,
  accounts,
  categories,
  onCreate,
  onEdit,
  onDelete,
  onToggleActive,
  onRecordNow,
}: Props) {
  const { hideBalance } = useBalance();
  const [selectedDelete, setSelectedDelete] = useState<RecurringTransaction | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const accountLookup = useMemo(
    () => Object.fromEntries(accounts.map((row) => [row.id, row.name])),
    [accounts]
  );

  const categoryLookup = useMemo(
    () => Object.fromEntries(categories.map((row) => [row.id, row.name])),
    [categories]
  );

  async function handleConfirmDelete() {
    if (!selectedDelete) return;
    try {
      setDeleteLoading(true);
      const res = await onDelete(selectedDelete.id);
      toast.success("Dihapus", { description: res.message });
      setSelectedDelete(null);
    } catch (err: any) {
      toast.error("Gagal Menghapus", { description: err.message || "Terjadi kesalahan" });
    } finally {
      setDeleteLoading(false);
    }
  }

  async function handleQuickRecord(recurring: RecurringTransaction) {
    try {
      setActionLoadingId(recurring.id);
      const res = await onRecordNow(recurring);
      toast.success("Berhasil Dicatat", { description: res.message });
    } catch (err: any) {
      toast.error("Gagal Mencatat Transaksi", { description: err.message || "Terjadi kesalahan" });
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleToggleStatus(recurring: RecurringTransaction) {
    try {
      const res = await onToggleActive(recurring.id, recurring.isActive);
      toast.success(res.message);
    } catch (err: any) {
      toast.error("Gagal Mengubah Status", { description: err.message || "Terjadi kesalahan" });
    }
  }

  const isEmpty = recurringTransactions.length === 0;

  return (
    <div className="min-h-screen bg-slate-50/70 pb-8">
      {/* Monochrome Hero Extension */}
      <div className="bg-black text-white px-4 pt-2 pb-6 rounded-b-3xl shadow-sm">
        <div className="flex items-center justify-between bg-white/10 border border-white/10 rounded-2xl p-3.5">
          <div>
            <h2 className="text-xs font-bold text-white">Jadwal Transaksi Rutin</h2>
            <span className="text-[11px] text-white/60">
              {recurringTransactions.filter((r) => r.isActive).length} aktif dari{" "}
              {recurringTransactions.length} jadwal
            </span>
          </div>

          <button
            type="button"
            onClick={onCreate}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white text-slate-900 hover:bg-slate-100 rounded-xl text-xs font-bold shadow-xs cursor-pointer transition"
          >
            <PlusSignIcon size={14} />
            <span>Tambah</span>
          </button>
        </div>
      </div>

      <div className="px-4 pt-4 space-y-3">
        {isEmpty ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col items-center gap-2">
            <RepeatIcon size={32} className="text-slate-300" />
            <span className="text-xs font-semibold text-slate-700">
              Belum ada transaksi berulang
            </span>
            <span className="text-[11px] text-slate-400 max-w-xs">
              Buat jadwal rutin seperti tagihan listrik, internet, kos, atau gaji bulanan.
            </span>
          </div>
        ) : (
          <div className="space-y-3">
          {recurringTransactions.map((row) => {
            const amountConfig = getAmountDisplay(row as any);
            const categoryName = getCategoryName(row.categoryId, categoryLookup);
            const schedule = getScheduleDisplay(row);
            const due = isDueToday(row);
            const isRecording = actionLoadingId === row.id;

            return (
              <div
                key={row.id}
                className={`p-4 rounded-2xl border transition-all ${
                  due
                    ? "bg-amber-50/50 border-amber-200 shadow-xs"
                    : "bg-white border-slate-100 shadow-2xs"
                }`}
              >
                {/* Header row: Category Icon + Remark + Amount */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={getCategoriesImg(categoryName)}
                      alt={categoryName}
                      className="w-10 h-10 object-contain shrink-0 p-1 bg-slate-50 rounded-xl border border-slate-100"
                    />
                    <div className="flex flex-col min-w-0">
                      <span className="font-semibold text-slate-900 text-xs truncate">
                        {row.remark || "Tanpa catatan"}
                      </span>
                      <span className="text-[11px] text-slate-400 truncate">{categoryName}</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end shrink-0">
                    <span className={`text-xs font-bold ${amountConfig.className}`}>
                      {formatBalance(amountConfig.label, hideBalance)}
                    </span>
                    {due && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-100 text-amber-800 border border-amber-300 mt-1">
                        <FlashIcon size={10} /> Jatuh Tempo
                      </span>
                    )}
                  </div>
                </div>

                {/* Info row: Schedule & Account */}
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <RepeatIcon size={13} className="text-slate-400" />
                    <span>
                      {schedule.frequencyLabel} ({schedule.scheduleDetail})
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-slate-700 font-medium">
                    {getAccountDisplay(row as any, accountLookup).map((name, idx, arr) => (
                      <span key={idx} className="flex items-center gap-1">
                        <img src={getAccountsImg(name)} alt={name} className="w-4 h-4 object-contain" />
                        <span>{name}</span>
                        {idx < arr.length - 1 && <span className="text-slate-400">→</span>}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Footer Action row */}
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
                  {/* Status Toggle */}
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(row)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold border cursor-pointer ${
                      row.isActive
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-100 text-slate-500 border-slate-200"
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${row.isActive ? "bg-emerald-500" : "bg-slate-400"}`} />
                    <span>{row.isActive ? "Aktif" : "Dijeda"}</span>
                  </button>

                  {/* Actions: Record Now, Edit, Delete */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleQuickRecord(row)}
                      disabled={isRecording}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                        due
                          ? "bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200"
                          : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      }`}
                    >
                      {isRecording ? (
                        <span className="inline-block w-3.5 h-3.5 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin" />
                      ) : (
                        <FlashIcon size={12} />
                      )}
                      <span>Catat</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onEdit(row)}
                      className="p-1.5 bg-slate-50 hover:bg-amber-50 text-slate-400 hover:text-amber-600 rounded-lg transition cursor-pointer"
                    >
                      <NoteEditIcon size={14} />
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedDelete(row)}
                      className="p-1.5 bg-slate-50 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition cursor-pointer"
                    >
                      <Delete02Icon size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          </div>
        )}
      </div>

      {/* Delete Sheet */}
      <BottomSheet
        open={selectedDelete !== null}
        onClose={() => setSelectedDelete(null)}
        title="Hapus Transaksi Berulang"
      >
        <div className="p-4 space-y-4">
          <p className="text-xs text-slate-600">
            Hapus jadwal transaksi berulang "<span className="font-semibold text-slate-900">{selectedDelete?.remark}</span>"?
            Tindakan ini tidak dapat dibatalkan.
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setSelectedDelete(null)}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={deleteLoading}
              onClick={handleConfirmDelete}
              className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50 cursor-pointer"
            >
              {deleteLoading ? "Menghapus..." : "Hapus"}
            </button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}
