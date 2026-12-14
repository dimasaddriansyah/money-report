import Modal from "../../../../shared/ui/Modal";
import { formatCurrency } from "../../../../shared/utils/format.helper";
import { getAccountsImg, getCategoriesImg } from "../../../../shared/utils/style.helper";
import type { RecurringTransaction } from "../../types/recurring";
import { getScheduleDisplay } from "../../utils/recurring.helper";
import { getAccountDisplay, getCategoryName, getTypeDisplay } from "../../utils/ui.helpers";

type Props = {
  open: boolean;
  loading: boolean;
  recurring: RecurringTransaction | null;
  accountLookup?: Record<string, string>;
  categoryLookup?: Record<string, string>;
  onDelete: () => void;
  onClose: () => void;
};

export default function RecurringDeleteModal({
  open,
  loading,
  recurring,
  accountLookup = {},
  categoryLookup = {},
  onDelete,
  onClose,
}: Props) {
  if (!open || !recurring) return null;

  const typeConfig = getTypeDisplay(recurring.typeId);
  const categoryName = getCategoryName(recurring.categoryId, categoryLookup);
  const accounts = getAccountDisplay(recurring as any, accountLookup);
  const schedule = getScheduleDisplay(recurring);

  return (
    <Modal
      title="Hapus Transaksi Berulang"
      textButton="Hapus"
      loading={loading}
      onSubmit={onDelete}
      onClose={onClose}
    >
      <p className="px-5 pt-4 text-sm text-slate-600">
        Apakah Anda yakin ingin menghapus jadwal transaksi berulang ini? Tindakan ini tidak dapat dibatalkan.
      </p>

      {/* Preview Card */}
      <div className="m-4 p-4 rounded-xl border border-rose-200 bg-rose-50/40 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={getCategoriesImg(categoryName)}
              alt={categoryName}
              className="w-10 h-10 object-contain shrink-0 rounded-lg p-1 bg-white border border-slate-100 shadow-2xs"
            />
            <div className="flex flex-col min-w-0">
              <span className="font-semibold text-slate-900 text-sm truncate">
                {recurring.remark || "Tanpa catatan"}
              </span>
              <span className="text-xs text-slate-500 truncate">
                {categoryName !== "-" ? categoryName : typeConfig.label}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-end shrink-0">
            <span className="text-sm font-bold text-slate-900 tabular-nums">
              Rp {formatCurrency(recurring.amount)}
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border mt-1 bg-slate-100 text-slate-700 border-slate-200">
              {typeConfig.label}
            </span>
          </div>
        </div>

        <div className="border-t border-rose-200/60" />

        <div className="grid grid-cols-2 gap-3 text-xs pt-0.5">
          <div>
            <span className="text-slate-400 block text-[11px] mb-1">Rekening</span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {accounts.map((name, idx, arr) => (
                <span key={idx} className="flex items-center gap-1 text-slate-700 font-medium">
                  <img src={getAccountsImg(name)} alt={name} className="w-4 h-4 object-contain shrink-0" />
                  <span>{name}</span>
                  {idx < arr.length - 1 && <span className="text-slate-400">→</span>}
                </span>
              ))}
            </div>
          </div>

          <div>
            <span className="text-slate-400 block text-[11px] mb-1">Jadwal Berulang</span>
            <div className="flex flex-col">
              <span className="text-slate-700 font-medium">{schedule.frequencyLabel}</span>
              <span className="text-[11px] text-slate-400">{schedule.scheduleDetail}</span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
