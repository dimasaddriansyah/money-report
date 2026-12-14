import { useMemo, useState } from "react";
import type { Account } from "../../accounts/types/account";
import type { Category } from "../../categories/types/category";
import type { RecurringFormData, RecurringTransaction } from "../../transactions/types/recurring";
import { useRecurringTransactions } from "../../transactions/hooks/useRecurringTransactions";
import { useRecurringActions } from "../../transactions/hooks/useRecurringActions";
import { getScheduleDisplay, isDueToday } from "../../transactions/utils/recurring.helper";
import {
  getAccountDisplay,
  getAmountDisplay,
  getCategoryName,
  getTypeDisplay,
} from "../../transactions/utils/ui.helpers";
import { formatBalance, formatDateTime } from "../../../shared/utils/format.helper";
import { getAccountsImg, getCategoriesImg } from "../../../shared/utils/style.helper";
import { useBalance } from "../../../shared/context/BalanceContext";
import { Delete02Icon, FlashIcon, NoteEditIcon, Search01Icon } from "hugeicons-react";
import { toast } from "sonner";
import RecurringDeleteModal from "../../transactions/components/dekstop/RecurringDeleteModal";
import ComponentRecurringFormModal from "../../transactions/components/ComponentRecurringFormModal";
import BatchActionBar from "../../../shared/ui/BatchActionBar";
import BatchDeleteModal from "../../../shared/ui/BatchDeleteModal";
import EmptyState from "../../../shared/ui/EmptyState";

type Props = {
  accounts: Account[];
  categories: Category[];
  onRefetchTransactions?: () => Promise<void>;
};

export default function DashboardSectionRecurringTransactions({
  accounts,
  categories,
  onRefetchTransactions,
}: Props) {
  const { hideBalance } = useBalance();
  const { recurringTransactions, refetch: refetchRecurring } = useRecurringTransactions();
  const {
    updateRecurring,
    deleteRecurring,
    deleteMultipleRecurring,
    toggleActive,
    recordNow,
    loading: actionLoading,
  } = useRecurringActions(refetchRecurring, onRefetchTransactions);

  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [batchLoading, setBatchLoading] = useState(false);

  const [selectedDelete, setSelectedDelete] = useState<RecurringTransaction | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const [editModalData, setEditModalData] = useState<RecurringTransaction | null>(null);

  const accountMap = useMemo(
    () => Object.fromEntries(accounts.map((row) => [row.id, row.name])),
    [accounts]
  );

  const categoryMap = useMemo(
    () => Object.fromEntries(categories.map((row) => [row.id, row.name])),
    [categories]
  );

  const filteredData = useMemo(() => {
    let list = [...recurringTransactions];
    if (typeFilter !== "all") {
      list = list.filter((r) => r.typeId === typeFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((r) => {
        const remarkMatch = r.remark?.toLowerCase().includes(q);
        const catName = getCategoryName(r.categoryId, categoryMap).toLowerCase();
        const categoryMatch = catName.includes(q);
        const accountMatch = getAccountDisplay(r as any, accountMap).some((name) =>
          name.toLowerCase().includes(q)
        );
        return remarkMatch || categoryMatch || accountMatch;
      });
    }
    return list;
  }, [recurringTransactions, typeFilter, searchQuery, categoryMap, accountMap]);

  const displayedList = useMemo(() => filteredData.slice(0, 5), [filteredData]);

  const isAllCurrentSelected =
    displayedList.length > 0 && displayedList.every((item) => selectedIds.includes(item.id));

  function handleSelectAll() {
    if (isAllCurrentSelected) {
      const pageIds = new Set(displayedList.map((d) => d.id));
      setSelectedIds((prev) => prev.filter((id) => !pageIds.has(id)));
    } else {
      const newIds = new Set([...selectedIds, ...displayedList.map((d) => d.id)]);
      setSelectedIds(Array.from(newIds));
    }
  }

  function handleToggleRow(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleConfirmDelete() {
    if (!selectedDelete) return;
    try {
      setDeleteLoading(true);
      const res = await deleteRecurring(selectedDelete.id);
      toast.success("Dihapus", { description: res.message });
      setSelectedDelete(null);
    } catch (err: any) {
      toast.error("Gagal Menghapus", { description: err.message || "Terjadi kesalahan" });
    } finally {
      setDeleteLoading(false);
    }
  }

  async function handleBatchDelete() {
    try {
      setBatchLoading(true);
      const res = await deleteMultipleRecurring(selectedIds);
      toast.success("Dihapus", { description: res.message });
      setSelectedIds([]);
      setShowBatchModal(false);
    } catch (err: any) {
      toast.error("Gagal Menghapus", { description: err.message || "Terjadi kesalahan" });
    } finally {
      setBatchLoading(false);
    }
  }

  async function handleQuickRecord(recurring: RecurringTransaction) {
    try {
      setActionLoadingId(recurring.id);
      const res = await recordNow(recurring);
      toast.success("Berhasil Dicatat", { description: res.message });
    } catch (err: any) {
      toast.error("Gagal Mencatat Transaksi", { description: err.message || "Terjadi kesalahan" });
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleToggleStatus(recurring: RecurringTransaction) {
    try {
      const res = await toggleActive(recurring.id, recurring.isActive);
      toast.success(res.message);
    } catch (err: any) {
      toast.error("Gagal Mengubah Status", { description: err.message || "Terjadi kesalahan" });
    }
  }

  async function handleEditSubmit(formData: RecurringFormData) {
    try {
      const res = await updateRecurring(formData);
      toast.success("Diperbarui", { description: res.message });
      setEditModalData(null);
    } catch (err: any) {
      toast.error("Gagal Memperbarui", { description: err.message || "Terjadi kesalahan" });
    }
  }

  const isEmpty = recurringTransactions.length === 0;

  return (
    <>
      {/* Top Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Type Filter Pills */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl overflow-x-auto">
          {[
            { id: "all", label: "Semua" },
            { id: "TP002", label: "Pengeluaran" },
            { id: "TP001", label: "Pemasukan" },
            { id: "TP003", label: "Transfer" },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTypeFilter(item.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                typeFilter === item.id
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search01Icon
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari transaksi berulang..."
            className="w-full sm:w-56 ps-9 pe-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-black/10 placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Batch Action Bar */}
      <BatchActionBar
        selectedCount={selectedIds.length}
        onClear={() => setSelectedIds([])}
        onDelete={() => setShowBatchModal(true)}
      />

      {isEmpty ? (
        <EmptyState
          title="Belum ada transaksi berulang"
          subtitle="Buat jadwal transaksi rutin otomatis seperti tagihan bulanan atau langganan."
        />
      ) : filteredData.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          Tidak ada jadwal transaksi berulang yang cocok dengan pencarian.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm [&_th]:px-4 [&_th]:py-2.5 [&_td]:px-4 [&_td]:py-3">
            <thead className="bg-slate-50/70">
              <tr className="text-left text-xs font-semibold text-slate-500 border-b border-slate-100">
                <th className="w-10 text-center">
                  <input
                    type="checkbox"
                    checked={isAllCurrentSelected}
                    onChange={handleSelectAll}
                    className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-black accent-slate-900 cursor-pointer"
                  />
                </th>
                <th className="w-12">#</th>
                <th>Jadwal & Frekuensi</th>
                <th>Activity / Remark</th>
                <th>Rekening</th>
                <th className="w-36 text-right">Nominal</th>
                <th className="w-28 text-center">Status</th>
                <th className="w-28 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {displayedList.map((row, index) => {
                const isSelected = selectedIds.includes(row.id);
                const typeConfig = getTypeDisplay(row.typeId);
                const amountConfig = getAmountDisplay(row as any);
                const categoryName = getCategoryName(row.categoryId, categoryMap);
                const schedule = getScheduleDisplay(row);
                const due = isDueToday(row);
                const isRecording = actionLoadingId === row.id;

                return (
                  <tr
                    key={row.id}
                    className={`border-b border-slate-100 hover:bg-slate-50/80 transition ${
                      isSelected
                        ? "bg-slate-50/90 font-medium"
                        : due
                        ? "bg-amber-50/40"
                        : "bg-white"
                    }`}
                  >
                    <td className="text-center" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleRow(row.id)}
                        className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-black accent-slate-900 cursor-pointer"
                      />
                    </td>

                    <td className="text-slate-400 font-medium text-xs">{index + 1}</td>

                    {/* Schedule & Frequency */}
                    <td>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-xs text-slate-900">
                            {schedule.frequencyLabel}
                          </span>
                          {due && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                              <FlashIcon size={10} /> Jatuh Tempo
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400">{schedule.scheduleDetail}</span>
                        {row.lastGeneratedDate && (
                          <span className="text-[10px] text-slate-400 mt-0.5">
                            Terakhir dicatat: {formatDateTime(row.lastGeneratedDate)}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Remark & Category */}
                    <td>
                      <div className="flex items-center gap-3">
                        <img
                          src={getCategoriesImg(categoryName)}
                          alt={categoryName}
                          className="w-7 h-7 object-contain shrink-0"
                        />
                        <div className="flex flex-col min-w-0">
                          <span className="text-slate-900 font-medium text-xs truncate">
                            {row.remark || "-"}
                          </span>
                          <span className="text-[11px] text-slate-400 truncate">
                            {categoryName}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Account(s) */}
                    <td>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {getAccountDisplay(row as any, accountMap).map((name, idx, arr) => (
                          <span key={idx} className="flex items-center gap-1.5 text-xs text-slate-700">
                            <img
                              src={getAccountsImg(name)}
                              alt={name}
                              className="w-5 h-5 object-contain"
                            />
                            <span className="font-medium text-xs">{name}</span>
                            {idx < arr.length - 1 && <span className="text-slate-400 text-xs">→</span>}
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Amount */}
                    <td className={`text-right ${amountConfig.className}`}>
                      <div className="flex flex-col items-end">
                        <span className="font-semibold text-xs tabular-nums">
                          {formatBalance(amountConfig.label, hideBalance)}
                        </span>
                        <span className="text-[10px] text-slate-400 font-normal">
                          {typeConfig.label}
                        </span>
                      </div>
                    </td>

                    {/* Status Toggle */}
                    <td className="text-center">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(row)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                          row.isActive
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                            : "bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            row.isActive ? "bg-emerald-500" : "bg-slate-400"
                          }`}
                        />
                        <span>{row.isActive ? "Aktif" : "Dijeda"}</span>
                      </button>
                    </td>

                    {/* Actions */}
                    <td>
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          disabled={isRecording}
                          onClick={() => handleQuickRecord(row)}
                          className={`p-1.5 rounded-lg transition cursor-pointer ${
                            due
                              ? "bg-amber-100 hover:bg-amber-200 text-amber-800"
                              : "hover:bg-slate-100 text-slate-400 hover:text-slate-700"
                          } ${isRecording ? "opacity-50 cursor-not-allowed" : ""}`}
                          title="Catat sekarang"
                        >
                          <FlashIcon size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditModalData(row)}
                          className="p-1.5 hover:bg-amber-50 text-slate-400 hover:text-amber-600 rounded-lg transition cursor-pointer"
                          title="Edit jadwal"
                        >
                          <NoteEditIcon size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedDelete(row)}
                          className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition cursor-pointer"
                          title="Hapus jadwal"
                        >
                          <Delete02Icon size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Single Delete Modal */}
      <RecurringDeleteModal
        open={selectedDelete !== null}
        loading={deleteLoading}
        recurring={selectedDelete}
        accountLookup={accountMap}
        categoryLookup={categoryMap}
        onDelete={handleConfirmDelete}
        onClose={() => setSelectedDelete(null)}
      />

      {/* Batch Delete Modal */}
      <BatchDeleteModal
        open={showBatchModal}
        count={selectedIds.length}
        itemName="jadwal transaksi berulang"
        loading={batchLoading}
        onConfirm={handleBatchDelete}
        onClose={() => setShowBatchModal(false)}
      />

      {/* Edit Modal */}
      <ComponentRecurringFormModal
        open={editModalData !== null}
        recurring={editModalData}
        accounts={accounts}
        categories={categories}
        loading={actionLoading}
        onSubmit={handleEditSubmit}
        onClose={() => setEditModalData(null)}
      />
    </>
  );
}
