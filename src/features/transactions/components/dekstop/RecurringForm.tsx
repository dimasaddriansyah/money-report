import { useEffect, useMemo, useState } from "react";
import {
  Calendar03Icon,
  CreditCardIcon,
  DollarCircleIcon,
  Note05Icon,
  NoteEditIcon,
  RepeatIcon,
} from "hugeicons-react";
import type { RecurringFormData, RecurringFrequency, RecurringTransaction } from "../../types/recurring";
import type { Account } from "../../../accounts/types/account";
import type { Category } from "../../../categories/types/category";
import { formatNumber } from "../../../../shared/utils/format.helper";
import { getAccountsImg, getCategoriesImg } from "../../../../shared/utils/style.helper";
import { DAYS_OF_WEEK, FREQUENCY_OPTIONS } from "../../utils/recurring.helper";
import { TYPE_OPTIONS } from "../../utils/ui.helpers";
import SelectDropdown from "../../../../shared/ui/SelectDropdown";

type Props = {
  defaultValues?: Partial<RecurringTransaction> | RecurringTransaction;
  accounts: Account[];
  categories: Category[];
  onSubmit: (data: RecurringFormData) => void;
  onCancel?: () => void;
  loading?: boolean;
};

export default function RecurringForm({
  defaultValues,
  accounts,
  categories,
  onSubmit,
  onCancel,
  loading,
}: Props) {
  const isEdit = !!defaultValues?.id;

  const [typeId, setTypeId] = useState<string>(defaultValues?.typeId || "TP002");
  const [frequency, setFrequency] = useState<RecurringFrequency>(defaultValues?.frequency || "monthly");
  const [dayOfMonth, setDayOfMonth] = useState<number>(defaultValues?.dayOfMonth || 1);
  const [dayOfWeek, setDayOfWeek] = useState<number>(defaultValues?.dayOfWeek ?? 1);

  // Single account for Income (TP001) or Expense (TP002)
  const [singleAccountId, setSingleAccountId] = useState<string | null>(
    defaultValues?.toAccountId || defaultValues?.fromAccountId || null
  );

  // Transfer accounts (TP003)
  const [fromAccountId, setFromAccountId] = useState<string | null>(defaultValues?.fromAccountId || null);
  const [toAccountId, setToAccountId] = useState<string | null>(defaultValues?.toAccountId || null);

  const [categoryId, setCategoryId] = useState<string | null>(defaultValues?.categoryId || null);
  const [remark, setRemark] = useState<string>(defaultValues?.remark || "");
  const [amount, setAmount] = useState<number>(defaultValues?.amount || 0);
  const [isActive, setIsActive] = useState<boolean>(defaultValues?.isActive ?? true);

  const isTransfer = typeId === "TP003";

  useEffect(() => {
    if (defaultValues) {
      setTypeId(defaultValues.typeId || "TP002");
      setFrequency(defaultValues.frequency || "monthly");
      setDayOfMonth(defaultValues.dayOfMonth || 1);
      setDayOfWeek(defaultValues.dayOfWeek ?? 1);
      setSingleAccountId(defaultValues.toAccountId || defaultValues.fromAccountId || null);
      setFromAccountId(defaultValues.fromAccountId || null);
      setToAccountId(defaultValues.toAccountId || null);
      setCategoryId(defaultValues.categoryId || null);
      setRemark(defaultValues.remark || "");
      setAmount(defaultValues.amount || 0);
      setIsActive(defaultValues.isActive ?? true);
    }
  }, [defaultValues]);

  function handleAmountChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/\D/g, "");
    setAmount(Number(raw || 0));
  }

  function handleTypeChange(newType: string) {
    setTypeId(newType);
    if (newType === "TP003") {
      if (!fromAccountId && singleAccountId) setFromAccountId(singleAccountId);
    } else {
      if (!singleAccountId) {
        setSingleAccountId(fromAccountId || toAccountId || null);
      }
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const finalFrom = isTransfer
      ? fromAccountId
      : typeId === "TP002"
      ? singleAccountId
      : null;

    const finalTo = isTransfer
      ? toAccountId
      : typeId === "TP001"
      ? singleAccountId
      : null;

    onSubmit({
      id: defaultValues?.id,
      typeId,
      categoryId: isTransfer ? "CAT022" : categoryId,
      fromAccountId: finalFrom,
      toAccountId: finalTo,
      remark: remark.trim(),
      amount,
      frequency,
      dayOfMonth,
      dayOfWeek,
      isActive,
    });
  }

  const typeOptions = useMemo(
    () =>
      TYPE_OPTIONS.map((t) => ({
        value: t.value,
        label: t.label,
      })),
    []
  );

  const freqOptions = useMemo(
    () =>
      FREQUENCY_OPTIONS.map((f) => ({
        value: f.value,
        label: f.label,
        desc: f.desc,
      })),
    []
  );

  const dayOfWeekOptions = useMemo(
    () =>
      DAYS_OF_WEEK.map((d) => ({
        value: d.value,
        label: d.label,
      })),
    []
  );

  const categoryOptions = useMemo(
    () =>
      categories.map((cat) => ({
        value: cat.id,
        label: cat.name,
        image: getCategoriesImg(cat.name),
      })),
    [categories]
  );

  const singleAccountOptions = useMemo(
    () =>
      accounts.map((acc) => ({
        value: acc.id,
        label: acc.name,
        image: getAccountsImg(acc.name),
      })),
    [accounts]
  );

  const fromAccountOptions = useMemo(
    () =>
      accounts
        .filter((acc) => acc.id !== toAccountId)
        .map((acc) => ({
          value: acc.id,
          label: acc.name,
          image: getAccountsImg(acc.name),
        })),
    [accounts, toAccountId]
  );

  const toAccountOptions = useMemo(
    () =>
      accounts
        .filter((acc) => acc.id !== fromAccountId)
        .map((acc) => ({
          value: acc.id,
          label: acc.name,
          image: getAccountsImg(acc.name),
        })),
    [accounts, fromAccountId]
  );

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {/* Type and Frequency */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Type Selector */}
        <SelectDropdown
          label="Tipe Transaksi"
          value={typeId}
          options={typeOptions}
          placeholder="Pilih Tipe"
          onChange={handleTypeChange}
        />

        {/* Frequency Selector */}
        <SelectDropdown
          label="Frekuensi Berulang"
          value={frequency}
          options={freqOptions}
          placeholder="Pilih Frekuensi"
          leftIcon={<RepeatIcon size={16} />}
          onChange={(val) => setFrequency(val as RecurringFrequency)}
        />
      </div>

      {/* Schedule Detail (Day of month or day of week) */}
      {(frequency === "monthly" || frequency === "yearly") && (
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Setiap Tanggal (1 - 31)
          </label>
          <div className="relative flex items-center">
            <Calendar03Icon size={16} className="absolute left-3.5 text-slate-400 pointer-events-none" />
            <input
              type="number"
              min={1}
              max={31}
              value={dayOfMonth}
              onChange={(e) => {
                const val = Math.max(1, Math.min(31, Number(e.target.value) || 1));
                setDayOfMonth(val);
              }}
              placeholder="Contoh: 25"
              className="w-full ps-10 pe-4 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-black transition"
            />
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            Transaksi ini akan dijadwalkan otomatis berulang setiap tanggal {dayOfMonth} setiap bulannya.
          </span>
        </div>
      )}

      {frequency === "weekly" && (
        <SelectDropdown
          label="Setiap Hari"
          value={dayOfWeek}
          options={dayOfWeekOptions}
          placeholder="Pilih Hari"
          onChange={(val) => setDayOfWeek(Number(val))}
        />
      )}

      {/* Remark & Amount */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan / Remark</label>
          <div className="relative flex items-center">
            <NoteEditIcon size={16} className="absolute left-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              required
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              placeholder="Contoh: Langganan Netflix, Gaji, dll"
              className="w-full ps-10 pe-4 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-black transition"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Nominal (Rp)</label>
          <div className="relative flex items-center">
            <DollarCircleIcon size={16} className="absolute left-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              required
              value={amount ? formatNumber(amount) : ""}
              onChange={handleAmountChange}
              placeholder="0"
              className="w-full ps-10 pe-4 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-black font-semibold text-slate-900 transition"
            />
          </div>
        </div>
      </div>

      {/* Category (if not transfer) */}
      {!isTransfer && (
        <SelectDropdown
          label="Kategori"
          value={categoryId}
          options={categoryOptions}
          placeholder="Pilih Kategori"
          leftIcon={<Note05Icon size={16} />}
          onChange={(val) => setCategoryId(val)}
        />
      )}

      {/* Account(s) */}
      {!isTransfer ? (
        /* Single Account for Income / Expense */
        <SelectDropdown
          label={typeId === "TP001" ? "Rekening Penerima (Tujuan Masuk)" : "Rekening"}
          value={singleAccountId}
          options={singleAccountOptions}
          placeholder="Pilih Rekening"
          leftIcon={<CreditCardIcon size={16} />}
          onChange={(val) => setSingleAccountId(val)}
        />
      ) : (
        /* Transfer Accounts (From & To) */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SelectDropdown
            label="Dari Rekening (Sumber)"
            value={fromAccountId}
            options={fromAccountOptions}
            placeholder="Pilih Rekening Sumber"
            leftIcon={<CreditCardIcon size={16} />}
            onChange={(val) => setFromAccountId(val)}
          />

          <SelectDropdown
            label="Ke Rekening (Tujuan)"
            value={toAccountId}
            options={toAccountOptions}
            placeholder="Pilih Rekening Tujuan"
            leftIcon={<CreditCardIcon size={16} />}
            onChange={(val) => setToAccountId(val)}
          />
        </div>
      )}

      {/* Active Status Switch */}
      <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl">
        <div className="flex flex-col">
          <span className="text-xs font-semibold text-slate-900">Status Aktif Jadwal</span>
          <span className="text-[11px] text-slate-500">
            {isActive ? "Jadwal ini aktif dan siap dicatat rutin" : "Jadwal dijeda sementara"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setIsActive((prev) => !prev)}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-black/20 ${
            isActive ? "bg-slate-900" : "bg-slate-300"
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
              isActive ? "translate-x-5" : "translate-x-0"
            }`}
          />
        </button>
      </div>

      {/* Buttons */}
      <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-xl transition cursor-pointer"
          >
            Batal
          </button>
        )}
        <button
          type="submit"
          disabled={loading || !remark.trim() || amount <= 0}
          className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-xs disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
        >
          {loading ? "Menyimpan..." : isEdit ? "Perbarui Jadwal" : "Buat Jadwal"}
        </button>
      </div>
    </form>
  );
}
