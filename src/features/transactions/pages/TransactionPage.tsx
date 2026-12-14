import { useEffect, useMemo, useState } from "react";
import { Invoice01Icon, RepeatIcon } from "hugeicons-react";
import { useSearchParams } from "react-router-dom";
import { useAccounts } from "../../accounts/hooks/useAccounts";
import { useCategories } from "../../categories/hooks/useCategories";
import TransactionDesktop from "../components/dekstop/TransactionDesktop";
import TransactionLayout from "../components/dekstop/TransactionLayout";
import TransactionMobile from "../components/mobile/TransactionMobile";
import ComponentTransactionFormModal from "../components/ComponentTransactionFormModal";
import ComponentRecurringFormModal from "../components/ComponentRecurringFormModal";
import RecurringDesktop from "../components/dekstop/RecurringDesktop";
import RecurringMobile from "../components/mobile/RecurringMobile";
import { useTransactions } from "../hooks/useTransactions";
import { useTransactionActions } from "../hooks/useTransactionActions";
import { useRecurringTransactions } from "../hooks/useRecurringTransactions";
import { useRecurringActions } from "../hooks/useRecurringActions";
import type { Transaction } from "../types/transaction";
import type { RecurringFormData, RecurringTransaction } from "../types/recurring";
import type { FormData } from "../utils/transaction.form.helper";
import { isDueToday } from "../utils/recurring.helper";
import { toast } from "sonner";

type TabType = "history" | "recurring";

export default function TransactionPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<TabType>(
    searchParams.get("tab") === "recurring" ? "recurring" : "history"
  );

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam === "recurring") {
      setActiveTab("recurring");
    } else if (tabParam === "history") {
      setActiveTab("history");
    }
  }, [searchParams]);

  function handleTabChange(tab: TabType) {
    setActiveTab(tab);
    setSearchParams(tab === "recurring" ? { tab: "recurring" } : {});
  }

  const { transactions, loading: trxLoading, refetch: refetchTransactions } = useTransactions();
  const { recurringTransactions, loading: recLoading, refetch: refetchRecurring } = useRecurringTransactions();

  const { accounts } = useAccounts();
  const { categories } = useCategories();

  const { createTransaction, updateTransaction, loading: actionLoading } = useTransactionActions(refetchTransactions);
  const {
    createRecurring,
    updateRecurring,
    deleteRecurring,
    deleteMultipleRecurring,
    toggleActive,
    recordNow,
    loading: recActionLoading,
  } = useRecurringActions(refetchRecurring, refetchTransactions);

  const [modal, setModal] = useState<
    | { type: "create" }
    | { type: "edit"; data: Transaction }
    | null
  >(null);

  const [recurringModal, setRecurringModal] = useState<
    | { type: "create" }
    | { type: "edit"; data: RecurringTransaction }
    | null
  >(null);

  const dueCount = useMemo(
    () => recurringTransactions.filter(isDueToday).length,
    [recurringTransactions]
  );

  async function handleFormSubmit(formData: FormData) {
    try {
      if (modal?.type === "edit") {
        const result = await updateTransaction(formData);
        toast.success("Updated", { description: result.message });
      } else {
        const result = await createTransaction(formData);
        toast.success("Success", { description: result.message });
      }
      setModal(null);
    } catch (error: unknown) {
      let message = "Failed to save transaction";
      if (error instanceof Error) message = error.message;
      toast.error("Failed to save transaction", {
        description: message,
        duration: 2000,
      });
    }
  }

  async function handleRecurringSubmit(formData: RecurringFormData) {
    try {
      if (recurringModal?.type === "edit") {
        const result = await updateRecurring(formData);
        toast.success("Diperbarui", { description: result.message });
      } else {
        const result = await createRecurring(formData);
        toast.success("Berhasil", { description: result.message });
      }
      setRecurringModal(null);
    } catch (error: unknown) {
      let message = "Gagal menyimpan jadwal transaksi berulang";
      if (error instanceof Error) message = error.message;
      toast.error("Gagal", { description: message, duration: 2000 });
    }
  }

  return (
    <>
      {/* DESKTOP VIEW */}
      <div className="hidden md:block">
        <TransactionLayout
          title={activeTab === "history" ? "List of Transaction" : "Transaksi Berulang"}
          breadcrumb={[
            { label: "Dashboard", path: "/dashboard" },
            { label: "Transactions", path: "/transactions" },
            ...(activeTab === "recurring" ? [{ label: "Transaksi Berulang" }] : []),
          ]}
          button={{
            label: activeTab === "history" ? "Create Transaction" : "Tambah Jadwal Berulang",
            onClick: () => {
              if (activeTab === "history") {
                setModal({ type: "create" });
              } else {
                setRecurringModal({ type: "create" });
              }
            },
          }}
        >
          {/* Segmented Tab Switcher */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100/80 rounded-xl w-fit">
            <button
              type="button"
              onClick={() => handleTabChange("history")}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeTab === "history"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <Invoice01Icon size={15} />
              <span>Riwayat Transaksi</span>
              <span className="px-1.5 py-0.2 rounded-md text-[10px] bg-slate-100 text-slate-600 font-bold">
                {transactions.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("recurring")}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer relative ${
                activeTab === "recurring"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <RepeatIcon size={15} />
              <span>Transaksi Berulang</span>
              <span className="px-1.5 py-0.2 rounded-md text-[10px] bg-slate-100 text-slate-600 font-bold">
                {recurringTransactions.length}
              </span>
              {dueCount > 0 && (
                <span
                  className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"
                  title={`${dueCount} jadwal jatuh tempo hari ini`}
                />
              )}
            </button>
          </div>

          {/* Active Tab Content */}
          {activeTab === "history" ? (
            <TransactionDesktop
              transactions={transactions}
              accounts={accounts}
              categories={categories}
              refetch={refetchTransactions}
              onEdit={(transaction) => setModal({ type: "edit", data: transaction })}
            />
          ) : (
            <RecurringDesktop
              recurringTransactions={recurringTransactions}
              accounts={accounts}
              categories={categories}
              loading={recLoading}
              onEdit={(recurring) => setRecurringModal({ type: "edit", data: recurring })}
              onDelete={deleteRecurring}
              onDeleteMultiple={deleteMultipleRecurring}
              onToggleActive={toggleActive}
              onRecordNow={recordNow}
            />
          )}
        </TransactionLayout>
      </div>

      {/* MOBILE VIEW */}
      <div className="md:hidden">
        {/* Mobile Monochrome Header & Tab Switcher */}
        <div className="bg-black text-white px-4 pt-8 pb-3">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-sm font-bold text-white">Transaksi</h1>
              <p className="text-[11px] text-white/60">
                Kelola riwayat & jadwal rutin Anda
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 p-1 bg-white/10 border border-white/10 rounded-xl">
            <button
              type="button"
              onClick={() => handleTabChange("history")}
              className={`py-2 text-xs font-bold rounded-lg transition text-center cursor-pointer ${
                activeTab === "history"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-white/70 hover:text-white"
              }`}
            >
              Riwayat ({transactions.length})
            </button>
            <button
              type="button"
              onClick={() => handleTabChange("recurring")}
              className={`py-2 text-xs font-bold rounded-lg transition text-center cursor-pointer relative ${
                activeTab === "recurring"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-white/70 hover:text-white"
              }`}
            >
              Berulang ({recurringTransactions.length})
              {dueCount > 0 && (
                <span className="inline-block w-2 h-2 rounded-full bg-amber-400 ms-1.5" />
              )}
            </button>
          </div>
        </div>

        {activeTab === "history" ? (
          <TransactionMobile
            transactions={transactions}
            accounts={accounts}
            categories={categories}
            refetch={refetchTransactions}
            loading={trxLoading}
          />
        ) : (
          <RecurringMobile
            recurringTransactions={recurringTransactions}
            accounts={accounts}
            categories={categories}
            loading={recLoading}
            onCreate={() => setRecurringModal({ type: "create" })}
            onEdit={(recurring) => setRecurringModal({ type: "edit", data: recurring })}
            onDelete={deleteRecurring}
            onToggleActive={toggleActive}
            onRecordNow={recordNow}
          />
        )}
      </div>

      {/* Modal Transaction Normal */}
      <ComponentTransactionFormModal
        open={modal !== null}
        transaction={modal?.type === "edit" ? modal.data : null}
        accounts={accounts}
        categories={categories}
        loading={actionLoading}
        onSubmit={handleFormSubmit}
        onClose={() => setModal(null)}
      />

      {/* Modal Recurring Transaction */}
      <ComponentRecurringFormModal
        open={recurringModal !== null}
        recurring={recurringModal?.type === "edit" ? recurringModal.data : null}
        accounts={accounts}
        categories={categories}
        loading={recActionLoading}
        onSubmit={handleRecurringSubmit}
        onClose={() => setRecurringModal(null)}
      />
    </>
  );
}
