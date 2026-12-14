import { useEffect, useMemo, useRef, useState } from "react";
import {
  AiMagicIcon,
  ArrowDown01Icon,
  ArrowLeft01Icon,
  Calendar03Icon,
  CreditCardIcon,
  Note05Icon,
  NoteEditIcon,
  SparklesIcon,
} from "hugeicons-react";
import type { Account } from "../../accounts/types/account";
import type { Category } from "../../categories/types/category";
import { useTransactionForm } from "../hooks/useTransactionForm";
import type { Transaction } from "../types/transaction";
import { getAccountFields, TYPE_OPTIONS } from "../utils/ui.helpers";
import { formatDateFull, formatNumber } from "../../../shared/utils/format.helper";
import { getAccountsImg, getCategoriesImg } from "../../../shared/utils/style.helper";
import { useLocation, useNavigate } from "react-router-dom";
import type { FormData } from "../utils/transaction.form.helper";
import TransactionCalculatorSheet from "./mobile/TransactionCalculatorSheet";

type Props = {
  defaultValues?: Transaction;
  accounts: Account[];
  categories: Category[];
  onSubmit: (data: FormData) => void;
  loading?: boolean;
  prefill?: {
    typeId?: string;
    categoryId?: string;
    fromAccountId?: string;
    toAccountId?: string;
    amount?: number;
    date?: string;
    remark?: string;
  };
};

export default function TransactionFormMobile({
  defaultValues,
  accounts,
  categories,
  onSubmit,
  loading,
}: Props) {
  const navigate = useNavigate();
  const location = useLocation();
  const source = location.state?.source ?? "manual";
  const prefill = location.state?.prefill;

  const [openCalculator, setOpenCalculator] = useState(false);
  const hasPrefilled = useRef(false);

  const { form, setField, handleTypeChange, getPayload } = useTransactionForm(defaultValues);
  const { typeId, date, fromAccountId, toAccountId, categoryId, remark, amount } = form;

  const isEdit = !!defaultValues;
  const isTransfer = typeId === "TP003";

  const dateRef = useRef<HTMLInputElement | null>(null);
  const accountContainerRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const accountItemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const categoryContainerRef = useRef<HTMLDivElement | null>(null);
  const categoryItemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const accountFields = useMemo(() => getAccountFields(typeId), [typeId]);

  const isAmountValid = amount > 0;
  const isAccountValid =
    typeId === "TP003"
      ? !!fromAccountId && !!toAccountId && fromAccountId !== toAccountId
      : !!fromAccountId || !!toAccountId;
  const isCategoryValid = isTransfer ? true : !!categoryId;
  const isRemarkValid = remark.trim().length > 0;
  const isFormValid = isAmountValid && isAccountValid && isCategoryValid && isRemarkValid;

  const isReady = !!fromAccountId || !!toAccountId || !!categoryId;

  useEffect(() => {
    if (!isReady) return;

    const scrollToCenter = (
      container: HTMLDivElement | null,
      selectedId: string | null
    ) => {
      if (!container || !selectedId) return;

      const el = accountItemRefs.current[selectedId];
      if (!el) return;

      const containerWidth = container.offsetWidth;
      const elementLeft = el.offsetLeft;
      const elementWidth = el.offsetWidth;

      container.scrollTo({
        left: elementLeft - containerWidth / 2 + elementWidth / 2,
        behavior: "smooth",
      });
    };

    scrollToCenter(accountContainerRefs.current["from"], fromAccountId);
    scrollToCenter(accountContainerRefs.current["to"], toAccountId);
  }, [fromAccountId, toAccountId, isReady]);

  useEffect(() => {
    if (!isReady) return;
    if (!categoryContainerRef.current || !categoryId) return;

    const el = categoryItemRefs.current[categoryId];
    if (!el) return;

    const container = categoryContainerRef.current;
    const scrollLeft = el.offsetLeft - container.offsetWidth / 2 + el.offsetWidth / 2;

    container.scrollTo({
      left: scrollLeft,
      behavior: "smooth",
    });
  }, [categoryId, isReady]);

  useEffect(() => {
    if (!prefill) return;
    if (accounts.length === 0 || categories.length === 0) return;
    if (hasPrefilled.current) return;

    setField("typeId", prefill.typeId ?? "");
    setField("categoryId", prefill.categoryId ?? "");
    setField("fromAccountId", prefill.fromAccountId ?? "");
    setField("toAccountId", prefill.toAccountId ?? "");
    setField("amount", prefill.amount ?? 0);
    setField("date", prefill.date ?? "");
    setField("remark", prefill.remark ?? "");

    hasPrefilled.current = true;
  }, [prefill, accounts, categories, setField]);

  function handleOpenDatePicker() {
    if (dateRef.current) {
      if (typeof dateRef.current.showPicker === "function") {
        dateRef.current.showPicker();
      } else {
        dateRef.current.focus();
      }
    }
  }

  if (accounts.length === 0 || categories.length === 0) {
    return source === "generate" ? (
      <div className="flex flex-col items-center justify-center min-h-screen gap-3 bg-slate-50">
        <div className="relative">
          <AiMagicIcon size={36} className="text-amber-500 animate-pulse" />
          <div className="absolute inset-0 rounded-full bg-amber-400/20 animate-ping" />
        </div>
        <span className="text-xs font-semibold text-slate-600">
          Mempersiapkan transaksi...
        </span>
      </div>
    ) : (
      <div className="flex flex-col items-center justify-center min-h-screen gap-2 bg-slate-50">
        <div className="w-6 h-6 rounded-full border-[2.5px] border-slate-200 border-t-slate-900 animate-spin" />
        <span className="text-xs text-slate-400">Memuat formulir...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/70 pb-28">
      {/* MONOCHROME BLACK HERO */}
      <div className="bg-black text-white px-4 pt-8 pb-5 rounded-b-3xl shadow-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition cursor-pointer"
            aria-label="Kembali"
          >
            <ArrowLeft01Icon size={18} />
          </button>
          <div>
            <h1 className="text-sm font-bold text-white flex items-center gap-1.5">
              <span>
                {source === "generate"
                  ? "Review Transaksi"
                  : isEdit
                  ? "Ubah Transaksi"
                  : "Tambah Transaksi"}
              </span>
              {source === "generate" && (
                <SparklesIcon size={14} className="text-amber-400" />
              )}
            </h1>
            <p className="text-[11px] text-white/60">
              {source === "generate"
                ? "Periksa dan sesuaikan data sebelum menyimpan"
                : "Lengkapi rincian transaksi Anda"}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); if (isFormValid && !loading) onSubmit(getPayload()); }}>
        <div className="flex flex-col gap-4 p-4 max-w-2xl mx-auto">
          {/* TYPE SWITCHER */}
          <div className="grid grid-cols-3 p-1 bg-slate-200/60 rounded-2xl border border-slate-200/80">
            {TYPE_OPTIONS.map((item) => {
              const active = typeId === item.value;

              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => handleTypeChange(item.value)}
                  className={`py-2 text-xs font-bold rounded-xl transition text-center cursor-pointer ${
                    active
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* AMOUNT CARD */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => setOpenCalculator(true)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " " || (e.key >= "0" && e.key <= "9")) {
                e.preventDefault();
                setOpenCalculator(true);
              }
            }}
            className="flex flex-col items-center justify-center bg-white border border-slate-200/80 py-5 px-4 rounded-2xl shadow-2xs gap-1.5 cursor-pointer hover:border-slate-300 transition group select-none active:scale-[0.99]"
          >
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider group-hover:text-slate-600 transition">
              Nominal Transaksi
            </span>
            <div className="w-full text-center text-3xl font-extrabold text-slate-900 tabular-nums py-0.5 tracking-tight">
              {amount > 0 ? (
                formatNumber(amount)
              ) : (
                <span className="text-slate-300">0</span>
              )}
            </div>
            <span className="text-[10px] font-medium text-slate-400 group-hover:text-slate-600 transition">
              Tap untuk hitung atau ubah
            </span>
          </div>

          {/* CATEGORY SELECTOR (if not transfer) */}
          {!isTransfer && (
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Note05Icon size={14} className="text-slate-400" />
                <span>Pilih Kategori</span>
              </label>
              <div
                ref={categoryContainerRef}
                className="flex gap-2.5 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1"
              >
                {categories.map((row) => {
                  const active = categoryId === row.id;

                  return (
                    <button
                      key={row.id}
                      ref={(el) => {
                        categoryItemRefs.current[row.id] = el;
                      }}
                      type="button"
                      onClick={() =>
                        setField("categoryId", categoryId === row.id ? "" : row.id)
                      }
                      className={`flex items-center gap-2 shrink-0 px-3.5 py-2.5 rounded-2xl border transition cursor-pointer text-xs ${
                        active
                          ? "bg-slate-900 border-slate-900 text-white font-semibold shadow-xs"
                          : "bg-white border-slate-200/80 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <img
                        src={getCategoriesImg(row.name)}
                        alt={row.name}
                        className="w-5 h-5 object-contain shrink-0"
                      />
                      <span className="whitespace-nowrap">{row.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ACCOUNT SELECTOR */}
          {accountFields.map((field) => {
            const value =
              field.key === "fromAccountId" ? fromAccountId : toAccountId;
            const setValue = (val: string) =>
              setField(field.key as "fromAccountId" | "toAccountId", val);
            const filteredAccounts = accounts.filter((acc) => {
              if (field.key === "fromAccountId") return acc.id !== toAccountId;
              if (field.key === "toAccountId") return acc.id !== fromAccountId;
              return true;
            });
            const containerKey = field.key === "fromAccountId" ? "from" : "to";

            return (
              <div key={field.key} className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <CreditCardIcon size={14} className="text-slate-400" />
                  <span>
                    {typeId === "TP003"
                      ? field.label
                      : typeId === "TP001"
                      ? "Rekening Penerima"
                      : "Rekening Sumber"}
                  </span>
                </label>
                <div
                  ref={(el) => {
                    accountContainerRefs.current[containerKey] = el;
                  }}
                  className="flex gap-2.5 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1"
                >
                  {filteredAccounts.map((acc) => {
                    const active = value === acc.id;

                    return (
                      <button
                        key={acc.id}
                        ref={(el) => {
                          accountItemRefs.current[acc.id] = el;
                        }}
                        type="button"
                        onClick={() => setValue(active ? "" : acc.id)}
                        className={`shrink-0 w-24 flex flex-col items-center gap-2 p-3 rounded-2xl border transition cursor-pointer ${
                          active
                            ? "bg-slate-900 border-slate-900 text-white font-semibold shadow-xs"
                            : "bg-white border-slate-200/80 text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <div className="w-8 h-8 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center p-1.5 shrink-0">
                          <img
                            src={getAccountsImg(acc.name)}
                            alt={acc.name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <span className="text-[11px] text-center leading-tight truncate w-full">
                          {acc.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* DATE & REMARK IN A CARD */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs flex flex-col gap-3.5">
            {/* Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tanggal
              </label>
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
                <ArrowDown01Icon
                  size={16}
                  className="text-slate-400 pointer-events-none shrink-0"
                />
              </div>
            </div>

            {/* Remark */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Catatan / Remark <span className="text-rose-500">*</span>
              </label>
              <div className="relative flex items-center">
                <NoteEditIcon
                  size={16}
                  className="absolute left-3.5 text-slate-400 pointer-events-none"
                />
                <input
                  type="text"
                  required
                  value={remark}
                  onChange={(e) => setField("remark", e.target.value)}
                  placeholder="Contoh: Makan siang nasi padang"
                  className="w-full ps-10 pe-4 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-black text-slate-900 transition"
                />
              </div>
            </div>
          </div>
        </div>

        {/* FIXED BOTTOM ACTION BAR */}
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-4 py-3">
          <div className="max-w-2xl mx-auto">
            <button
              type="submit"
              disabled={loading || !isFormValid}
              className={`w-full py-3 text-xs font-bold text-white rounded-xl shadow-xs transition cursor-pointer ${
                loading || !isFormValid
                  ? "bg-slate-300 cursor-not-allowed"
                  : "bg-slate-900 hover:bg-slate-800"
              }`}
            >
              {loading
                ? "Menyimpan..."
                : isEdit
                ? "Perbarui Transaksi"
                : "Simpan Transaksi"}
            </button>
          </div>
        </div>
      </form>

      {/* CALCULATOR BOTTOM SHEET */}
      <TransactionCalculatorSheet
        open={openCalculator}
        initialAmount={amount}
        onConfirm={(val) => setField("amount", val)}
        onClose={() => setOpenCalculator(false)}
      />
    </div>
  );
}
