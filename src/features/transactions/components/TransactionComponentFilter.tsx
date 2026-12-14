import {
  ArrowDown01Icon,
  Cancel01Icon,
  CreditCardIcon,
  LicenseIcon,
  Note05Icon,
  Tick02Icon,
} from "hugeicons-react";
import { getAccountsImg, getCategoriesImg } from "../../../shared/utils/style.helper";
import BottomSheet from "../../../shared/ui/BottomSheet";
import { useMemo, useState } from "react";
import type { Account } from "../../accounts/types/account";
import type { Category } from "../../categories/types/category";

type Props = {
  accounts: Account[];
  categories: Category[];
  selectedType: string;
  selectedAccount: string;
  selectedCategory: string;
  onChangeType: (val: string) => void;
  onChangeAccount: (val: string) => void;
  onChangeCategory: (val: string) => void;
};

export default function TransactionComponentFilter({
  accounts,
  categories,
  selectedType,
  selectedAccount,
  selectedCategory,
  onChangeAccount,
  onChangeType,
  onChangeCategory,
}: Props) {
  const TYPES = [
    { id: "ALL", label: "Semua Tipe" },
    { id: "TP001", label: "Pemasukan" },
    { id: "TP002", label: "Pengeluaran" },
    { id: "TP003", label: "Transfer" },
  ];

  const accountMap = useMemo(
    () => Object.fromEntries(accounts.map((row) => [row.id, row.name])),
    [accounts]
  );

  const categoryMap = useMemo(
    () => Object.fromEntries(categories.map((row) => [row.id, row.name])),
    [categories]
  );

  const ACCOUNT_OPTIONS = [
    { id: "ALL", name: "Semua Rekening" },
    ...Object.entries(accountMap).map(([id, name]) => ({
      id,
      name,
    })),
  ];

  const CATEGORY_OPTIONS = [
    { id: "ALL", name: "Semua Kategori" },
    ...Object.entries(categoryMap).map(([id, name]) => ({
      id,
      name,
    })),
  ];

  const [openType, setOpenType] = useState(false);
  const [openAccount, setOpenAccount] = useState(false);
  const [openCategory, setOpenCategory] = useState(false);

  const hasActiveFilter =
    selectedType !== "ALL" ||
    selectedAccount !== "ALL" ||
    selectedCategory !== "ALL";

  function handleResetAll() {
    onChangeType("ALL");
    onChangeAccount("ALL");
    onChangeCategory("ALL");
  }

  return (
    <>
      <section className="flex items-center gap-2 overflow-x-auto whitespace-nowrap no-scrollbar py-0.5">
        {/* Type Filter Pill */}
        <button
          type="button"
          onClick={() => setOpenType(true)}
          className={`flex items-center px-3 py-2 rounded-xl shrink-0 cursor-pointer gap-1.5 text-xs transition border ${
            selectedType === "ALL"
              ? "bg-white border-slate-200/80 text-slate-600 font-medium hover:bg-slate-50"
              : "bg-slate-900 border-slate-900 text-white font-semibold"
          }`}
        >
          <LicenseIcon
            size={14}
            className={selectedType === "ALL" ? "text-slate-400" : "text-white/80"}
          />
          <span>{TYPES.find((t) => t.id === selectedType)?.label}</span>
          <ArrowDown01Icon
            size={12}
            className={selectedType === "ALL" ? "text-slate-400" : "text-white/80"}
          />
        </button>

        {/* Account Filter Pill */}
        <button
          type="button"
          onClick={() => setOpenAccount(true)}
          className={`flex items-center px-3 py-2 rounded-xl shrink-0 cursor-pointer gap-1.5 text-xs transition border ${
            selectedAccount === "ALL"
              ? "bg-white border-slate-200/80 text-slate-600 font-medium hover:bg-slate-50"
              : "bg-slate-900 border-slate-900 text-white font-semibold"
          }`}
        >
          <CreditCardIcon
            size={14}
            className={selectedAccount === "ALL" ? "text-slate-400" : "text-white/80"}
          />
          <span>
            {selectedAccount === "ALL"
              ? "Semua Rekening"
              : accountMap[selectedAccount]}
          </span>
          <ArrowDown01Icon
            size={12}
            className={selectedAccount === "ALL" ? "text-slate-400" : "text-white/80"}
          />
        </button>

        {/* Category Filter Pill */}
        <button
          type="button"
          onClick={() => setOpenCategory(true)}
          className={`flex items-center px-3 py-2 rounded-xl shrink-0 cursor-pointer gap-1.5 text-xs transition border ${
            selectedCategory === "ALL"
              ? "bg-white border-slate-200/80 text-slate-600 font-medium hover:bg-slate-50"
              : "bg-slate-900 border-slate-900 text-white font-semibold"
          }`}
        >
          <Note05Icon
            size={14}
            className={selectedCategory === "ALL" ? "text-slate-400" : "text-white/80"}
          />
          <span>
            {selectedCategory === "ALL"
              ? "Semua Kategori"
              : categoryMap[selectedCategory]}
          </span>
          <ArrowDown01Icon
            size={12}
            className={selectedCategory === "ALL" ? "text-slate-400" : "text-white/80"}
          />
        </button>

        {/* Reset Filter Pill */}
        {hasActiveFilter && (
          <button
            type="button"
            onClick={handleResetAll}
            className="flex items-center gap-1 px-2.5 py-2 rounded-xl shrink-0 bg-rose-50 border border-rose-200 text-rose-600 text-xs font-semibold cursor-pointer"
          >
            <Cancel01Icon size={12} />
            <span>Reset</span>
          </button>
        )}
      </section>

      {/* Type BottomSheet */}
      <BottomSheet
        open={openType}
        onClose={() => setOpenType(false)}
        title="Pilih Tipe Transaksi"
      >
        <div className="flex flex-col p-2 max-h-[65vh] overflow-y-auto">
          {TYPES.map((type) => {
            const active = selectedType === type.id;

            return (
              <button
                key={type.id}
                type="button"
                onClick={() => {
                  onChangeType(type.id);
                  setOpenType(false);
                }}
                className={`flex items-center justify-between px-3.5 py-3 rounded-xl transition cursor-pointer ${
                  active
                    ? "bg-slate-900 text-white font-semibold"
                    : "bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <LicenseIcon
                    size={16}
                    className={active ? "text-white" : "text-slate-400"}
                  />
                  <span className="text-xs">{type.label}</span>
                </div>
                {active && <Tick02Icon size={16} className="text-white" />}
              </button>
            );
          })}
        </div>
      </BottomSheet>

      {/* Account BottomSheet */}
      <BottomSheet
        open={openAccount}
        onClose={() => setOpenAccount(false)}
        title="Pilih Rekening"
      >
        <div className="flex flex-col p-2 max-h-[65vh] overflow-y-auto">
          {ACCOUNT_OPTIONS.map((account) => {
            const active = selectedAccount === account.id;

            return (
              <button
                key={account.id}
                type="button"
                onClick={() => {
                  onChangeAccount(account.id);
                  setOpenAccount(false);
                }}
                className={`flex items-center justify-between px-3.5 py-3 rounded-xl transition cursor-pointer ${
                  active
                    ? "bg-slate-900 text-white font-semibold"
                    : "bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center p-1 shrink-0">
                    <img
                      src={getAccountsImg(account.name)}
                      alt={account.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <span className="text-xs font-medium">{account.name}</span>
                </div>
                {active && <Tick02Icon size={16} className="text-white" />}
              </button>
            );
          })}
        </div>
      </BottomSheet>

      {/* Category BottomSheet */}
      <BottomSheet
        open={openCategory}
        onClose={() => setOpenCategory(false)}
        title="Pilih Kategori"
      >
        <div className="flex flex-col p-2 max-h-[65vh] overflow-y-auto">
          {CATEGORY_OPTIONS.map((category) => {
            const active = selectedCategory === category.id;

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => {
                  onChangeCategory(category.id);
                  setOpenCategory(false);
                }}
                className={`flex items-center justify-between px-3.5 py-3 rounded-xl transition cursor-pointer ${
                  active
                    ? "bg-slate-900 text-white font-semibold"
                    : "bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center p-1 shrink-0">
                    <img
                      src={getCategoriesImg(category.name)}
                      alt={category.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <span className="text-xs font-medium">{category.name}</span>
                </div>
                {active && <Tick02Icon size={16} className="text-white" />}
              </button>
            );
          })}
        </div>
      </BottomSheet>
    </>
  );
}
