import { DollarCircleIcon } from "hugeicons-react";
import BottomSheet from "../../../shared/ui/BottomSheet";
import { formatDateMonthRange } from "../../../shared/utils/format.helper";
import type { useBudgetEdit } from "../hooks/useBudgetEdit";
import type { Budget } from "../types/budget";

type Props = {
  open: boolean;
  budget: Budget | null;
  periodStart?: Date;
  periodLabel?: string;
  edit: ReturnType<typeof useBudgetEdit>;
  onClose: () => void;
};

export default function BottomSheetEditBudget({
  open,
  budget,
  periodStart,
  periodLabel,
  edit,
  onClose,
}: Props) {
  if (!open) return null;

  const isCreate = !budget;
  const title = isCreate
    ? `Atur Total Anggaran ${periodLabel ? `(${periodLabel})` : ""}`
    : `Ubah Anggaran (${formatDateMonthRange(budget.date)})`;

  return (
    <BottomSheet open={open} onClose={onClose} title={title}>
      <div className="p-4 flex flex-col gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Nominal Total Anggaran (Rp)
          </label>
          <div className="relative flex items-center">
            <DollarCircleIcon
              size={16}
              className="absolute left-3.5 text-slate-400 pointer-events-none"
            />
            <input
              inputMode="numeric"
              value={edit.amountInput}
              onChange={edit.handleAmountChange}
              placeholder="Contoh: 5.000.000"
              autoFocus
              className="w-full ps-10 pe-4 py-2.5 text-xs font-semibold text-slate-900 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-black transition"
            />
          </div>
        </div>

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
            disabled={edit.loading}
            onClick={async () => {
              if (isCreate) {
                const success = await edit.createPrimary(periodStart ?? new Date());
                if (success) onClose();
              } else {
                const success = await edit.save(budget);
                if (success) onClose();
              }
            }}
            className="flex-1 py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl disabled:opacity-50 cursor-pointer transition"
          >
            {edit.loading ? "Menyimpan..." : isCreate ? "Atur Anggaran" : "Simpan Perubahan"}
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
