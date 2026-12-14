import { Delete02Icon, NoteEditIcon, Search01Icon } from "hugeicons-react";
import EmptyState from "../../../shared/ui/EmptyState";
import TablePageSize from "../../../shared/ui/tables/TablePageSize";
import TablePagination from "../../../shared/ui/tables/TablePagination";
import type { Account } from "../types/account";
import { useNavigate } from "react-router-dom";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useAccountActions } from "../hooks/useAccountActions";
import { formatDateDay, formatDateTime } from "../../../shared/utils/format.helper";
import Modal from "../../../shared/ui/Modal";
import BatchActionBar from "../../../shared/ui/BatchActionBar";
import BatchDeleteModal from "../../../shared/ui/BatchDeleteModal";
import { usePagination } from "../../../shared/hooks/usePagination";
import { getAccountsImg } from "../../../shared/utils/style.helper";

type Props = {
  accounts: Account[];
  loading: boolean;
  refetch: () => Promise<void>;
  onEdit?: (account: Account) => void;
};

export default function AccountDesktop({
  accounts,
  refetch,
  onEdit,
}: Props) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [batchLoading, setBatchLoading] = useState(false);

  const { deleteAccount, deleteMultipleAccounts, loading } = useAccountActions(refetch);
  const isEmpty = !accounts || accounts.length === 0;

  const filteredAccounts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return accounts;
    return accounts.filter(
      (acc) =>
        acc.name?.toLowerCase().includes(q) ||
        acc.id?.toLowerCase().includes(q)
    );
  }, [accounts, search]);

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
  } = usePagination({ data: filteredAccounts });

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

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

  async function handleDelete() {
    if (!selectedAccount) return;
    try {
      const result = await deleteAccount(selectedAccount.id);
      toast.success("Deleted", {
        description: result.message,
      });
      setOpen(false);
      setSelectedAccount(null);
    } catch (error: unknown) {
      let message = "Something went wrong";
      if (error instanceof Error) {
        message = error.message;
      }
      toast.error("Failed to delete", {
        description: message,
      });
    }
  }

  async function handleBatchDelete() {
    try {
      setBatchLoading(true);
      const res = await deleteMultipleAccounts(selectedIds);
      toast.success("Dihapus", { description: res.message });
      setSelectedIds([]);
      setShowBatchModal(false);
    } catch (err: any) {
      toast.error("Gagal Menghapus", { description: err.message || "Terjadi kesalahan" });
    } finally {
      setBatchLoading(false);
    }
  }

  return (
    <>
      {isEmpty ? (
        <EmptyState
          title="No accounts yet"
          subtitle="Create your first account to start tracking" />
      ) : (
        <>
          <div className="flex flex-wrap justify-between items-end gap-3">
            <TablePageSize
              pageSize={pageSize}
              onChange={(value) => setPageSize(value)} />
            <div className="flex flex-col gap-1 w-full sm:w-72">
              <span className="text-slate-500 text-xs">Search</span>
              <div className="flex items-center gap-3 w-full p-3 rounded-lg border border-slate-200 focus-within:border-slate-400 transition bg-white">
                <Search01Icon className="text-slate-400" size={16} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search account..."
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
                  <th>Account Name</th>
                  <th>Created Date</th>
                  <th>Updated Date</th>
                  <th className="w-28 text-center">Status</th>
                  <th className="w-16 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-slate-400 text-xs">
                      No accounts found
                    </td>
                  </tr>
                ) : (
                  paginatedData.map((row, index) => {
                    const isSelected = selectedIds.includes(row.id);
                    return (
                      <tr
                        key={`${row.id}-${index}`}
                        className={`border-b border-slate-100 hover:bg-slate-50/80 transition ${
                          isSelected ? "bg-slate-50/90 font-medium" : "bg-white"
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
                        <td>
                          <div className="flex items-center gap-3">
                            <img
                              src={getAccountsImg(row.name)}
                              alt={row.name}
                              className="w-7 h-7 object-contain shrink-0" />
                            <div className="flex flex-col min-w-0">
                              <span className="text-slate-900 font-medium text-xs truncate">
                                {row.name || "-"}
                              </span>
                              <span className="text-[11px] text-slate-400 truncate">
                                {row.id || "Account"}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="flex flex-col">
                            <span className="text-slate-900 font-medium text-xs">
                              {row.createdAt ? formatDateDay(row.createdAt) : "-"}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {formatDateTime(row.createdAt) || "-"}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="flex flex-col">
                            <span className="text-slate-900 font-medium text-xs">
                              {row.updatedAt ? formatDateDay(row.updatedAt) : "-"}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {formatDateTime(row.updatedAt) || "-"}
                            </span>
                          </div>
                        </td>
                        <td className="text-center">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border bg-emerald-50 text-emerald-700 border-emerald-200/60">
                            Active
                          </span>
                        </td>
                        <td>
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => {
                                if (onEdit) {
                                  onEdit(row);
                                } else {
                                  navigate(`/account/edit/${row.id}`);
                                }
                              }}
                              className="p-1.5 hover:bg-amber-50 text-slate-400 hover:text-amber-600 rounded-lg transition cursor-pointer"
                              title="Edit account">
                              <NoteEditIcon className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedAccount(row);
                                setOpen(true);
                              }}
                              className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition cursor-pointer"
                              title="Delete account">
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
            onPageChange={setCurrentPage} />
        </>
      )}

      {/* Delete Single Modal */}
      {open && (
        <Modal
          title="Delete Account"
          textButton="Delete"
          loading={loading}
          onSubmit={handleDelete}
          onClose={() => {
            setOpen(false);
            setSelectedAccount(null);
          }}>
          <p className="px-4 pt-4 text-sm text-slate-600">
            Delete "<span className="text-black font-semibold">{selectedAccount?.name}</span>"? This cannot be undone.
          </p>
          <div className="flex items-center gap-3 m-3 p-3 bg-red-50 border border-red-400 rounded-xl">
            <img
              src={getAccountsImg(selectedAccount?.name || "")}
              alt={selectedAccount?.name}
              className="w-8 h-8 object-contain" />
            <div className="flex flex-col">
              <span className="text-xs text-slate-500">Account Name</span>
              <span className="text-sm font-medium text-red-600">{selectedAccount?.name}</span>
            </div>
          </div>
        </Modal>
      )}

      {/* Batch Delete Modal */}
      <BatchDeleteModal
        open={showBatchModal}
        count={selectedIds.length}
        itemName="rekening"
        loading={batchLoading}
        onConfirm={handleBatchDelete}
        onClose={() => setShowBatchModal(false)}
      />
    </>
  );
}
