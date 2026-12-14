import { useMemo, useState } from "react";
import {
  parseTransaction,
  type ParsedTransaction,
  type TransactionType,
} from "../utils/generate.helper";
import { useCategories } from "../../categories/hooks/useCategories";
import { useAccounts } from "../../accounts/hooks/useAccounts";
import { useNavigate } from "react-router-dom";
import {
  AiMagicIcon,
  ArrowLeft01Icon,
  Calendar03Icon,
  Cancel01Icon,
  CreditCardIcon,
  DollarCircleIcon,
  FlashIcon,
  LicenseIcon,
  Note05Icon,
  SparklesIcon,
} from "hugeicons-react";
import { formatCurrency, formatDateFull } from "../../../shared/utils/format.helper";
import { getAccountsImg, getCategoriesImg } from "../../../shared/utils/style.helper";

const TRANSACTION_TYPE_MAP: Record<TransactionType, string> = {
  income: "TP001",
  expense: "TP002",
  transfer: "TP003",
};

const TEMPLATE_EXAMPLES = [
  "Makan siang 25k pakai BCA",
  "Kopi 18rb Gopay",
  "Bensin 50rb Mandiri kemarin",
  "Gaji bulanan 10jt ke BCA",
  "Transfer 200k dari BCA ke Jago",
];

export function TransactionFormGenerate() {
  const navigate = useNavigate();

  const { accounts } = useAccounts();
  const { categories } = useCategories();

  const [rawText, setRawText] = useState("");

  const isFormValid = rawText.trim().length > 0;

  // Live parsing
  const parsed: ParsedTransaction | null = useMemo(() => {
    if (!rawText.trim()) return null;
    return parseTransaction(rawText);
  }, [rawText]);

  const matchedCategory = useMemo(() => {
    if (!parsed?.category) return null;
    return categories.find(
      (c) => c.name.toLowerCase() === parsed.category.toLowerCase()
    );
  }, [parsed?.category, categories]);

  const matchedFromAccount = useMemo(() => {
    if (!parsed?.fromAccount) return null;
    return accounts.find(
      (a) => a.name.toLowerCase() === parsed.fromAccount.toLowerCase()
    );
  }, [parsed?.fromAccount, accounts]);

  const matchedToAccount = useMemo(() => {
    if (!parsed?.toAccount) return null;
    return accounts.find(
      (a) => a.name.toLowerCase() === parsed.toAccount.toLowerCase()
    );
  }, [parsed?.toAccount, accounts]);

  function handleGenerate() {
    if (!parsed) return;

    const payload = {
      typeId: TRANSACTION_TYPE_MAP[parsed.type],
      categoryId: matchedCategory?.id ?? "",
      fromAccountId: matchedFromAccount?.id ?? "",
      toAccountId: matchedToAccount?.id ?? "",
      amount: parsed.amount,
      date: parsed.date,
      remark: parsed.remark,
    };

    navigate("/transaction/create", {
      state: {
        source: "generate",
        prefill: payload,
      },
    });
  }

  function handleSelectTemplate(text: string) {
    setRawText(text);
  }

  return (
    <div className="min-h-screen bg-slate-50/70 pb-28">
      {/* MOBILE HEADER (Hidden on desktop because desktop uses TransactionLayout) */}
      <div className="md:hidden bg-black text-white px-4 pt-8 pb-6 rounded-b-3xl shadow-sm">
        <div className="flex items-center gap-3 mb-3">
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
              <span>Generate Input</span>
              <SparklesIcon size={14} className="text-amber-400" />
            </h1>
            <p className="text-[11px] text-white/60">
              Input transaksi otomatis dengan teks natural
            </p>
          </div>
        </div>
      </div>

      <div className="px-4 pt-4 flex flex-col gap-4 max-w-2xl mx-auto">
        {/* TEXT INPUT CARD */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
              <AiMagicIcon size={14} className="text-slate-500" />
              <span>Deskripsi Transaksi</span>
            </label>
            {rawText && (
              <button
                type="button"
                onClick={() => setRawText("")}
                className="text-[11px] font-medium text-slate-400 hover:text-rose-600 flex items-center gap-1 cursor-pointer"
              >
                <Cancel01Icon size={12} />
                <span>Hapus</span>
              </button>
            )}
          </div>

          <div className="relative">
            <textarea
              rows={3}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Contoh: makan siang nasi padang 25k pakai bca kemarin"
              className="w-full p-3.5 text-xs text-slate-900 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-black transition placeholder:text-slate-400 resize-none leading-relaxed"
            />
          </div>

          {/* Quick Examples */}
          <div className="flex flex-col gap-1.5 pt-1">
            <span className="text-[11px] text-slate-400 font-medium">
              Coba contoh format:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {TEMPLATE_EXAMPLES.map((tmpl) => (
                <button
                  key={tmpl}
                  type="button"
                  onClick={() => handleSelectTemplate(tmpl)}
                  className="px-2.5 py-1 rounded-lg text-[10px] font-medium bg-slate-100 hover:bg-slate-200/80 text-slate-700 transition cursor-pointer border border-slate-200/60"
                >
                  {tmpl}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* LIVE DETECTION PREVIEW CARD */}
        {parsed && (
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs flex flex-col gap-3 transition-all">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-1.5">
                <FlashIcon size={14} className="text-amber-500" />
                <span className="text-xs font-bold text-slate-900">
                  Hasil Deteksi Otomatis
                </span>
              </div>
              <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                Siap Dibuat
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              {/* Type */}
              <div className="flex flex-col gap-1 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <LicenseIcon size={12} /> Tipe
                </span>
                <span className="font-semibold text-slate-900 capitalize">
                  {parsed.type === "expense"
                    ? "Pengeluaran"
                    : parsed.type === "income"
                    ? "Pemasukan"
                    : "Transfer"}
                </span>
              </div>

              {/* Amount */}
              <div className="flex flex-col gap-1 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <DollarCircleIcon size={12} /> Nominal
                </span>
                <span className="font-bold text-slate-900 tabular-nums">
                  {parsed.amount > 0 ? formatCurrency(parsed.amount) : "-"}
                </span>
              </div>

              {/* Category */}
              <div className="flex flex-col gap-1 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Note05Icon size={12} /> Kategori
                </span>
                <div className="flex items-center gap-1.5 min-w-0">
                  {matchedCategory && (
                    <img
                      src={getCategoriesImg(matchedCategory.name)}
                      alt={matchedCategory.name}
                      className="w-4 h-4 object-contain shrink-0"
                    />
                  )}
                  <span className="font-semibold text-slate-900 truncate">
                    {matchedCategory?.name || parsed.category || "Belum terdeteksi"}
                  </span>
                </div>
              </div>

              {/* Account */}
              <div className="flex flex-col gap-1 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <CreditCardIcon size={12} /> Rekening
                </span>
                <div className="flex items-center gap-1.5 min-w-0">
                  {parsed.type === "transfer" ? (
                    <span className="font-semibold text-slate-900 truncate">
                      {matchedFromAccount?.name || "?"} → {matchedToAccount?.name || "?"}
                    </span>
                  ) : (
                    <>
                      {(matchedFromAccount || matchedToAccount) && (
                        <img
                          src={getAccountsImg(
                            (matchedFromAccount || matchedToAccount)!.name
                          )}
                          alt={(matchedFromAccount || matchedToAccount)!.name}
                          className="w-4 h-4 object-contain shrink-0"
                        />
                      )}
                      <span className="font-semibold text-slate-900 truncate">
                        {(matchedFromAccount || matchedToAccount)?.name ||
                          "Belum terdeteksi"}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Date */}
              <div className="flex flex-col gap-1 p-2.5 rounded-xl bg-slate-50 border border-slate-100 col-span-2">
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Calendar03Icon size={12} /> Tanggal
                </span>
                <span className="font-semibold text-slate-900">
                  {formatDateFull(parsed.date)}
                </span>
              </div>

              {/* Remark */}
              {parsed.remark && (
                <div className="flex flex-col gap-1 p-2.5 rounded-xl bg-slate-50 border border-slate-100 col-span-2">
                  <span className="text-[10px] text-slate-400">
                    Catatan yang Dihasilkan
                  </span>
                  <span className="font-semibold text-slate-900">
                    "{parsed.remark}"
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* FIXED BOTTOM ACTION BAR */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-4 py-3">
        <div className="max-w-2xl mx-auto">
          <button
            type="button"
            disabled={!isFormValid}
            onClick={handleGenerate}
            className={`w-full flex items-center justify-center gap-2 px-5 py-3 text-xs font-bold text-white rounded-xl shadow-xs transition cursor-pointer ${
              !isFormValid
                ? "bg-slate-300 cursor-not-allowed"
                : "bg-slate-900 hover:bg-slate-800"
            }`}
          >
            <SparklesIcon size={16} />
            <span>Generate & Review Transaksi</span>
          </button>
        </div>
      </div>
    </div>
  );
}
