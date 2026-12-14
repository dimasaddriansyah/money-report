import { useMemo, useState } from "react";
import {
  Delete02Icon,
  FlashIcon,
  NoteEditIcon,
  Search01Icon,
} from "hugeicons-react";
import type { RecurringTransaction } from "../../types/recurring";
import type { Account } from "../../../accounts/types/account";
import type { Category } from "../../../categories/types/category";
import { formatBalance, formatDateTime } from "../../../../shared/utils/format.helper";
import { getAccountsImg, getCategoriesImg } from "../../../../shared/utils/style.helper";
import { getAccountDisplay, getAmountDisplay, getCategoryName, getTypeDisplay } from "../../utils/ui.helpers";
import { getScheduleDisplay, isDueToday } from "../../utils/recurring.helper";
import { usePagination } from "../../../../shared/hooks/usePagination";
import TablePageSize from "../../../../shared/ui/tables/TablePageSize";
import TablePagination from "../../../../shared/ui/tables/TablePagination";
import EmptyState from "../../../../shared/ui/EmptyState";
import { useBalance } from "../../../../shared/context/BalanceContext";
import RecurringDeleteModal from "./RecurringDeleteModal";
import BatchActionBar from "../../../../shared/ui/BatchActionBar";
import BatchDeleteModal from "../../../../shared/ui/BatchDeleteModal";
import { toast } from "sonner";

type Props = {
  recurringTransactions: RecurringTransaction[];
  accounts: Account[];
  categories: Category[];
  loading: boolean;
  onEdit: (recurring: RecurringTransaction) => void;
  onDelete: (id: string) => Promise<any>;
  onDeleteMultiple?: (ids: string[]) => Promise<any>;
  onToggleActive: (id: string, currentStatus: boolean) => Promise<any>;
  onRecordNow: (recurring: RecurringTransaction) => Promise<any>;
};

export default function RecurringDesktop({
  recurringTransactions,
  accounts,
  categories,
  onEdit,
  onDelete,
  onDeleteMultiple,
  onToggleActive,
  onRecordNow,
}: Props) {
  const { hideBalance } = useBalance();
  const [search, setSearch] = useState("");
  const [selectedDelete, setSelectedDelete] = useState<RecurringTransaction | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [batchLoading, setBatchLoading] = useState(false);

  const accountLookup = useMemo(
    () => Object.fromEntries(accounts.map((row) => [row.id, row.name])),
    [accounts]
  );

  const categoryLookup = useMemo(
    () => Object.fromEntries(categories.map((row) => [row.id, row.name])),
    [categories]
  );

  const filteredData = useMemo(() => {
    let list = [...recurringTransactions];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((item) => {
        const remarkMatch = item.remark?.toLowerCase().includes(q);
        const catName = getCategoryName(item.categoryId, categoryLookup).toLowerCase();
        const catMatch = catName.includes(q);
        const accMatch = getAccountDisplay(item as any, accountLookup).some((acc) =>
          acc.toLowerCase().includes(q)
        );
        return remarkMatch || catMatch || accMatch;
      });
    }
    return list;
  }, [recurringTransactions, search, categoryLookup, accountLookup]);

  const {
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    totalPages,
    totalItems,
    paginatedData,
    startItem,
    endItem,
    pages,
  } = usePagination({ data: filteredData });

  const isAllCurrentSelected =
    paginatedData.length > 0 &&
    paginatedData.every((item) => selectedIds.includes(item.id));

  function handleSelectAll() {
    if (isAllCurrentSelected) {
      const pageIds = new Set(paginatedData.map((d) => d.id));
      setSelectedIds((prev) => prev.filter((id) => !pageIds.has(id)));
    } else {
      const newIds = new Set([...selectedIds, ...paginatedData.map((d) => d.id)]);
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
      const res = await onDelete(selectedDelete.id);
      toast.success("Dihapus", { description: res.message });
      setSelectedDelete(null);
    } catch (err: any) {
      toast.error("Gagal Menghapus", { description: err.message || "Terjadi kesalahan" });
    } finally {
      setDeleteLoading(false);
    }
  }

  async function handleBatchDelete() {
    if (!onDeleteMultiple) return;
    try {
      setBatchLoading(true);
      const res = await onDeleteMultiple(selectedIds);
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
      const res = await onRecordNow(recurring);
      toast.success("Berhasil Dicatat", { description: res.message });
    } catch (err: any) {
      toast.error("Gagal Mencatat Transaksi", { description: err.message || "Terjadi kesalahan" });
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleToggleStatus(recurring: RecurringTransaction) {
    try {
      const res = await onToggleActive(recurring.id, recurring.isActive);
      toast.success(res.message);
    } catch (err: any) {
      toast.error("Gagal Mengubah Status", { description: err.message || "Terjadi kesalahan" });
    }
  }

  const isEmpty = recurringTransactions.length === 0;

  return (
    <>
      {isEmpty ? (
        <EmptyState
          title="Belum ada transaksi berulang"
          subtitle="Buat jadwal transaksi rutin otomatis seperti tagihan bulanan, langganan, atau gaji."
        />
      ) : (
        <>
          <div className="flex flex-wrap justify-between items-end gap-3">
            <TablePageSize pageSize={pageSize} onChange={(val) => setPageSize(val)} />
            <div className="flex flex-col gap-1 w-full sm:w-72">
              <span className="text-slate-500 text-xs">Cari Jadwal</span>
              <div className="flex items-center gap-3 w-full p-3 rounded-lg border border-slate-200 focus-within:border-slate-400 transition bg-white">
                <Search01Icon className="text-slate-400" size={16} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Cari transaksi berulang..."
                  className="w-full text-sm outline-none bg-transparent placeholder:text-slate-400"
                />
              </div>
            </div>
          </div>

          {/* Batch Action Bar */}
          <BatchActionBar
            selectedCount={selectedIds.length}
            onClear={() => setSelectedIds([])}
            onDelete={() => setShowBatchModal(true)}
          />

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
                {paginatedData.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-8 text-slate-400 text-xs">
                      Tidak ada transaksi berulang yang cocok dengan pencarian.
                    </td>
                  </tr>
                ) : (
                  paginatedData.map((row, index) => {
                    const isSelected = selectedIds.includes(row.id);
                    const typeConfig = getTypeDisplay(row.typeId);
                    const amountConfig = getAmountDisplay(row as any);
                    const categoryName = getCategoryName(row.categoryId, categoryLookup);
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

                        <td className="text-slate-400 font-medium text-xs">
                          {(currentPage - 1) * pageSize + index + 1}
                        </td>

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
                            {getAccountDisplay(row as any, accountLookup).map((name, idx, arr) => (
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
                          <div className="flex items-center justify-center gap-1.5">
                            {/* Record Now Button */}
                            <button
                              type="button"
                              onClick={() => handleQuickRecord(row)}
                              disabled={isRecording}
                              className={`p-1.5 rounded-lg transition cursor-pointer ${
                                due
                                  ? "bg-amber-100 text-amber-800 hover:bg-amber-200 font-semibold"
                                  : "hover:bg-emerald-50 text-slate-400 hover:text-emerald-600"
                              }`}
                              title="Catat transaksi sekarang"
                            >
                              {isRecording ? (
                                <span className="inline-block w-4 h-4 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin" />
                              ) : (
                                <FlashIcon className="w-4 h-4" />
                              )}
                            </button>

                            {/* Edit Button */}
                            <button
                              type="button"
                              onClick={() => onEdit(row)}
                              className="p-1.5 hover:bg-amber-50 text-slate-400 hover:text-amber-600 rounded-lg transition cursor-pointer"
                              title="Edit jadwal"
                            >
                              <NoteEditIcon className="w-4 h-4" />
                            </button>

                            {/* Delete Button */}
                            <button
                              type="button"
                              onClick={() => setSelectedDelete(row)}
                              className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition cursor-pointer"
                              title="Hapus jadwal"
                            >
                              <Delete02Icon className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <TablePagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            startItem={startItem}
            endItem={endItem}
            pages={pages}
            onPageChange={setCurrentPage}
          />
        </>
      )}

      {/* Delete Single Modal */}
      <RecurringDeleteModal
        open={selectedDelete !== null}
        loading={deleteLoading}
        recurring={selectedDelete}
        accountLookup={accountLookup}
        categoryLookup={categoryLookup}
        onDelete={handleConfirmDelete}
        onClose={() => setSelectedDelete(null)}
      />

      {/* Batch Delete Modal */}
      <BatchDeleteModal
        open={showBatchModal}
        count={selectedIds.length}
        itemName="jadwal berulang"
        loading={batchLoading}
        onConfirm={handleBatchDelete}
        onClose={() => setShowBatchModal(false)}
      />
    </>
  );
}
