import { useMemo, useState } from "react";
import type { Account } from "../../accounts/types/account";
import type { Category } from "../../categories/types/category";
import type { Transaction } from "../../transactions/types/transaction";
import { useTransactionActions } from "../../transactions/hooks/useTransactionActions";
import { toast } from "sonner";
import { getAccountDisplay, getAmountDisplay, getCategoryName, getTypeDisplay } from "../../transactions/utils/ui.helpers";
import { Delete02Icon, NoteEditIcon, Search01Icon } from "hugeicons-react";
import { useNavigate } from "react-router-dom";
import { formatBalance, formatDateDay, formatDateTime } from "../../../shared/utils/format.helper";
import { useBalance } from "../../../shared/context/BalanceContext";
import EmptyState from "../../../shared/ui/EmptyState";
import { getAccountsImg, getCategoriesImg } from "../../../shared/utils/style.helper";
import TransactionDeleteModal from "../../transactions/components/dekstop/TransactionDeleteModal";
import BatchActionBar from "../../../shared/ui/BatchActionBar";
import BatchDeleteModal from "../../../shared/ui/BatchDeleteModal";

export default function DashboardSectionRecentTransactions({
  transactions,
  accounts,
  categories,
  refetch,
  onEdit,
}: {
  transactions: Transaction[];
  accounts: Account[];
  categories: Category[];
  refetch: () => Promise<void>;
  onEdit?: (transaction: Transaction) => void;
}) {
  const navigate = useNavigate();
  const { hideBalance } = useBalance();
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [batchLoading, setBatchLoading] = useState(false);

  const accountMap = useMemo(
    () => Object.fromEntries(accounts.map((row) => [row.id, row.name])),
    [accounts]
  );

  const categoryMap = useMemo(
    () => Object.fromEntries(categories.map((row) => [row.id, row.name])),
    [categories]
  );

  const filteredTransactions = useMemo(() => {
    let list = [...transactions];
    if (typeFilter !== "all") {
      list = list.filter((trx) => trx.typeId === typeFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((trx) => {
        const remarkMatch = trx.remark?.toLowerCase().includes(q);
        const catName = getCategoryName(trx.categoryId, categoryMap).toLowerCase();
        const categoryMatch = catName.includes(q);
        const accountMatch = getAccountDisplay(trx, accountMap).some((name) =>
          name.toLowerCase().includes(q)
        );
        return remarkMatch || categoryMatch || accountMatch;
      });
    }
    return list.sort((a, b) => b.id.localeCompare(a.id));
  }, [transactions, typeFilter, searchQuery, categoryMap, accountMap]);

  const displayedTransactions = useMemo(
    () => filteredTransactions.slice(0, 8),
    [filteredTransactions]
  );

  const isEmpty = transactions.length === 0;

  const [open, setOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const { deleteTransaction, deleteMultipleTransactions, loading } = useTransactionActions(refetch);

  const isAllCurrentSelected =
    displayedTransactions.length > 0 &&
    displayedTransactions.every((item) => selectedIds.includes(item.id));

  function handleSelectAll() {
    if (isAllCurrentSelected) {
      const pageIds = new Set(displayedTransactions.map((d) => d.id));
      setSelectedIds((prev) => prev.filter((id) => !pageIds.has(id)));
    } else {
      const newIds = new Set([...selectedIds, ...displayedTransactions.map((d) => d.id)]);
      setSelectedIds(Array.from(newIds));
    }
  }

  function handleToggleRow(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleDelete() {
    if (!selectedTransaction) return;

    try {
      const result = await deleteTransaction(selectedTransaction.id);
      toast.success("Deleted", { description: result.message });
      setOpen(false);
      setSelectedTransaction(null);
    } catch (error: unknown) {
      let message = "Something went wrong";
      if (error instanceof Error) {
        message = error.message;
      }
      toast.error("Failed to delete", { description: message });
    }
  }

  async function handleBatchDelete() {
    try {
      setBatchLoading(true);
      const res = await deleteMultipleTransactions(selectedIds);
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100/80 rounded-xl w-fit">
          {[
            { id: "all", label: "All" },
            { id: "TP002", label: "Expense" },
            { id: "TP001", label: "Income" },
            { id: "TP003", label: "Transfer" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setTypeFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${typeFilter === tab.id
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500 hover:text-slate-900"
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative flex items-center">
          <Search01Icon size={16} className="absolute left-3 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search activities..."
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
          title="No transactions yet"
          subtitle="Create your first transaction to start tracking"
        />
      ) : filteredTransactions.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          No activities match your search.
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
                <th>Date</th>
                <th>Activity / Remark</th>
                <th>Account</th>
                <th className="w-36 text-right">Nominal</th>
                <th className="w-28 text-center">Status</th>
                <th className="w-16 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {displayedTransactions.map((row, index) => {
                const isSelected = selectedIds.includes(row.id);
                const typeConfig = getTypeDisplay(row.typeId);
                const amountConfig = getAmountDisplay(row);
                const categoryName = getCategoryName(row.categoryId, categoryMap);
                const isSpecialRemark = /\[.*?\]/.test(row.remark || "");

                const badgeStyle =
                  row.typeId === "TP001"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200/60"
                    : row.typeId === "TP002"
                      ? "bg-rose-50 text-rose-700 border-rose-200/60"
                      : "bg-blue-50 text-blue-700 border-blue-200/60";

                return (
                  <tr
                    key={`${row.id}-${index}`}
                    className={`${isSelected
                        ? "bg-slate-50/90 font-medium"
                        : isSpecialRemark
                          ? "bg-red-50/50"
                          : "bg-white"
                      } border-b border-slate-100 hover:bg-slate-50/80 transition`}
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
                    <td>
                      <div className="flex flex-col">
                        <span className="text-slate-900 font-medium text-xs">{formatDateDay(row.date)}</span>
                        <span className="text-[11px] text-slate-400">{formatDateTime(row.date) || "-"}</span>
                      </div>
                    </td>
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
                          <span className="text-[11px] text-slate-400 truncate">{categoryName}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {getAccountDisplay(row, accountMap).map((name, idx, arr) => (
                          <span key={idx} className="flex items-center gap-1.5 text-xs text-slate-700">
                            <img
                              src={getAccountsImg(name)}
                              alt={name}
                              className="w-5 h-5 object-contain"
                            />
                            <span className="font-medium text-xs">{name}</span>
                            {idx < arr.length - 1 && (
                              <span className="text-slate-400 text-xs">→</span>
                            )}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className={`text-right ${amountConfig.className}`}>
                      <span className="font-semibold text-xs tabular-nums">
                        {formatBalance(amountConfig.label, hideBalance)}
                      </span>
                    </td>
                    <td className="text-center">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border ${badgeStyle}`}
                      >
                        {typeConfig.label}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => {
                            if (onEdit) {
                              onEdit(row);
                            } else {
                              navigate(`/transaction/edit/${row.id}`);
                            }
                          }}
                          className="p-1.5 hover:bg-amber-50 text-slate-400 hover:text-amber-600 rounded-lg transition cursor-pointer"
                          title="Edit transaction"
                        >
                          <NoteEditIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedTransaction(row);
                            setOpen(true);
                          }}
                          className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition cursor-pointer"
                          title="Delete transaction"
                        >
                          <Delete02Icon className="w-4 h-4" />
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
      <TransactionDeleteModal
        open={open}
        loading={loading}
        transaction={selectedTransaction}
        accountLookup={accountMap}
        categoryLookup={categoryMap}
        onDelete={handleDelete}
        onClose={() => {
          setOpen(false);
          setSelectedTransaction(null);
        }}
      />

      {/* Batch Delete Modal */}
      <BatchDeleteModal
        open={showBatchModal}
        count={selectedIds.length}
        itemName="transaksi"
        loading={batchLoading}
        onConfirm={handleBatchDelete}
        onClose={() => setShowBatchModal(false)}
      />
    </>
  );
}
