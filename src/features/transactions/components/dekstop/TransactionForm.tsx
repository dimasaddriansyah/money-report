import { useEffect, useMemo, useRef, useState } from "react";
import {
  Calendar03Icon,
  CreditCardIcon,
  DollarCircleIcon,
  Note05Icon,
  NoteEditIcon,
  ArrowDown01Icon,
} from "hugeicons-react";
import type { Transaction } from "../../types/transaction";
import type { Account } from "../../../accounts/types/account";
import type { Category } from "../../../categories/types/category";
import { formatDateFull, formatNumber, normalizeDate } from "../../../../shared/utils/format.helper";
import { getAccountsImg, getCategoriesImg } from "../../../../shared/utils/style.helper";
import { TYPE_OPTIONS } from "../../utils/ui.helpers";
import type { FormData } from "../../utils/transaction.form.helper";
import SelectDropdown from "../../../../shared/ui/SelectDropdown";

type Props = {
  defaultValues?: Partial<Transaction> | Transaction;
  accounts: Account[];
  categories: Category[];
  onSubmit: (data: FormData) => void;
  onCancel?: () => void;
  loading?: boolean;
};

export default function TransactionForm({
  defaultValues,
  accounts,
  categories,
  onSubmit,
  onCancel,
  loading,
}: Props) {
  const isEdit = !!defaultValues?.id;

  const [typeId, setTypeId] = useState<string>(defaultValues?.typeId || "TP002");
  const [date, setDate] = useState<string>(
    normalizeDate(defaultValues?.date) || normalizeDate(new Date())
  );

  // Single account for Income (TP001) or Expense (TP002)
  const [singleAccountId, setSingleAccountId] = useState<string | null>(
    defaultValues?.toAccountId || defaultValues?.fromAccountId || null
  );

  // Transfer accounts (TP003)
  const [fromAccountId, setFromAccountId] = useState<string | null>(
    defaultValues?.fromAccountId || null
  );
  const [toAccountId, setToAccountId] = useState<string | null>(
    defaultValues?.toAccountId || null
  );

  const [categoryId, setCategoryId] = useState<string | null>(
    defaultValues?.categoryId || null
  );
  const [remark, setRemark] = useState<string>(defaultValues?.remark || "");
  const [amount, setAmount] = useState<number>(defaultValues?.amount || 0);

  const isTransfer = typeId === "TP003";
  const dateRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (defaultValues) {
      setTypeId(defaultValues.typeId || "TP002");
      setDate(normalizeDate(defaultValues.date) || normalizeDate(new Date()));
      setSingleAccountId(defaultValues.toAccountId || defaultValues.fromAccountId || null);
      setFromAccountId(defaultValues.fromAccountId || null);
      setToAccountId(defaultValues.toAccountId || null);
      setCategoryId(defaultValues.categoryId || null);
      setRemark(defaultValues.remark || "");
      setAmount(defaultValues.amount || 0);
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
      date,
      typeId,
      categoryId: isTransfer ? "CAT022" : categoryId,
      fromAccountId: finalFrom,
      toAccountId: finalTo,
      remark: remark.trim(),
      amount,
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
      {/* Type and Date */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Type Selector */}
        <SelectDropdown
          label="Tipe Transaksi"
          value={typeId}
          options={typeOptions}
          placeholder="Pilih Tipe"
          onChange={handleTypeChange}
        />

        {/* Date Selector */}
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
                onChange={(e) => setDate(e.target.value)}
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
      </div>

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
              placeholder="Contoh: Makan siang, Gaji, dll"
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
          {loading ? "Menyimpan..." : isEdit ? "Perbarui Transaksi" : "Simpan Transaksi"}
        </button>
      </div>
    </form>
  );
}
