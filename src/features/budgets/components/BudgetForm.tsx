import { Calendar03Icon, DollarCircleIcon, NoteEditIcon, Delete02Icon, CreditCardIcon, ArrowDown01Icon } from "hugeicons-react";
import { useMemo, useRef, useState } from "react";
import type { Budget } from "../types/budget";
import { formatDateFull, formatNumber } from "../../../shared/utils/format.helper";
import type { Account } from "../../accounts/types/account";
import { useBudgetForm } from "../hooks/useBudgetForm";
import { getAccountsImg } from "../../../shared/utils/style.helper";
import Modal from "../../../shared/ui/Modal";
import { useBudgetActions } from "../hooks/useBudgetActions";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import type { FormData } from "../utils/budget.form.helper";
import SelectDropdown from "../../../shared/ui/SelectDropdown";

type Props = {
  defaultValues?: Budget;
  accounts: Account[];
  onSubmit: (data: FormData) => void;
  onDeleteSuccess?: () => void;
  onCancel?: () => void;
  loading?: boolean;
};

export default function BudgetForm({
  defaultValues,
  accounts,
  onSubmit,
  onDeleteSuccess,
  onCancel,
  loading
}: Props) {
  const navigate = useNavigate();
  const { form, setField, getPayload, reset } = useBudgetForm(defaultValues);
  const { date, accountId, remark, amount } = form;

  const isEdit = !!defaultValues;
  const dateRef = useRef<HTMLInputElement | null>(null);

  const [openDeleteBudget, setOpenDeleteBudget] = useState(false);
  const amountInput = amount ? formatNumber(amount) : "";

  const {
    deleteBudget,
    loading: deleteLoading,
  } = useBudgetActions();

  function handleAmountChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/\D/g, "");
    const numberValue = Number(raw || 0);
    setField("amount", numberValue);
  }

  function handleOpenDatePicker() {
    if (dateRef.current) {
      if (typeof dateRef.current.showPicker === "function") {
        dateRef.current.showPicker();
      } else {
        dateRef.current.focus();
      }
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit(getPayload());
  }

  async function handleDelete() {
    if (!defaultValues) return;
    try {
      const result = await deleteBudget(defaultValues.id);
      toast.success("Deleted", { description: result.message });
      if (onDeleteSuccess) {
        onDeleteSuccess();
      } else {
        navigate("/budgets");
      }
    } catch (error: unknown) {
      let message = "Failed to delete budget";
      if (error instanceof Error) { message = error.message }
      toast.error("Failed to delete", { description: message })
    }
  }

  function handleReset() {
    reset();
  }

  const accountOptions = useMemo(
    () =>
      accounts.map((acc) => ({
        value: acc.id,
        label: acc.name,
        image: getAccountsImg(acc.name),
      })),
    [accounts]
  );

  return (
    <>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Date Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal</label>
            <div
              onClick={handleOpenDatePicker}
              className="relative flex items-center justify-between p-3 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition bg-white focus-within:ring-2 focus-within:ring-black/10 focus-within:border-black"
            >
              <div className="flex items-center gap-2">
                <Calendar03Icon size={16} className="text-slate-400 shrink-0" />
                <input
                  ref={dateRef}
                  type="date"
                  value={date}
                  onChange={(e) => setField("date", e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      handleOpenDatePicker();
                    }
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <span className="text-xs font-medium text-slate-900">
                  {formatDateFull(date) || "Pilih Tanggal"}
                </span>
              </div>
              <ArrowDown01Icon size={16} className="text-slate-400 pointer-events-none shrink-0" />
            </div>
          </div>

          {/* Account Selector */}
          <SelectDropdown
            label="Rekening"
            value={accountId}
            options={accountOptions}
            placeholder="Pilih Rekening"
            leftIcon={<CreditCardIcon size={16} />}
            onChange={(val) => setField("accountId", val as string)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Amount */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nominal (Rp)</label>
            <div className="relative flex items-center">
              <DollarCircleIcon size={16} className="absolute left-3.5 text-slate-400 pointer-events-none" />
              <input
                inputMode="numeric"
                value={amountInput}
                onChange={handleAmountChange}
                placeholder="0"
                className="w-full ps-10 pe-4 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-black font-semibold text-slate-900 transition"
              />
            </div>
          </div>

          {/* Remark */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan / Remark</label>
            <div className="relative flex items-center">
              <NoteEditIcon size={16} className="absolute left-3.5 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={remark}
                onChange={(e) => setField("remark", e.target.value)}
                placeholder="Contoh: Belanja Bulanan"
                className="w-full ps-10 pe-4 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-black transition"
              />
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 mt-2">
          <div>
            {isEdit && (
              <button
                type="button"
                onClick={() => setOpenDeleteBudget(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
              >
                <Delete02Icon size={15} />
                <span>Hapus Anggaran</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCancel ?? handleReset}
              className="px-4 py-2.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-xl transition cursor-pointer"
            >
              {onCancel ? "Batal" : "Reset"}
            </button>
            <button
              type="submit"
              disabled={loading || !accountId || amount <= 0}
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-xs disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
            >
              {loading ? "Menyimpan..." : isEdit ? "Perbarui Anggaran" : "Buat Anggaran"}
            </button>
          </div>
        </div>
      </form>

      {isEdit && openDeleteBudget && (
        <Modal
          title="Hapus Anggaran"
          onClose={() => setOpenDeleteBudget(false)}>
          <div className="flex flex-col p-6 gap-4">
            <p className="text-sm text-slate-600">
              Apakah Anda yakin ingin menghapus anggaran "<span className="text-slate-900 font-semibold">{remark || "Anggaran"}</span>"? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setOpenDeleteBudget(false)}
                className="px-4 py-2.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-xl transition cursor-pointer">
                Batal
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteLoading}
                className="flex items-center gap-1.5 px-4 py-2.5 text-xs bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl disabled:opacity-50 transition cursor-pointer">
                <Delete02Icon size={15} />
                {deleteLoading ? "Menghapus..." : "Hapus Anggaran"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
