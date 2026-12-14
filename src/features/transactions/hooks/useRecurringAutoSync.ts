import { useCallback, useEffect, useRef } from "react";
import { Timestamp } from "firebase/firestore";
import { toast } from "sonner";
import {
  getRecurringTransactions,
  updateRecurringLastGenerated,
} from "../services/RecurringService";
import { createTransaction as createTransactionService } from "../services/TransactionService";
import { checkRecurringDue, formatDateYYYYMMDD } from "../utils/recurring.helper";
import { generateId } from "../../../shared/utils/generateId.helper";
import { COLLECTIONS, ID_PREFIX } from "../../../shared/constants/firestore.constant";
import { useAuth } from "../../auth/hooks/useAuth";

// Modul-level lock untuk mencegah eksekusi berulang jika hook di-mount di beberapa tempat
let isGlobalSyncing = false;

export function useRecurringAutoSync() {
  const { user, loading: authLoading } = useAuth();
  const hasRunRef = useRef(false);

  const runAutoSync = useCallback(async () => {
    if (!user || isGlobalSyncing) return;

    try {
      isGlobalSyncing = true;

      const recurringList = await getRecurringTransactions();
      const activeList = recurringList.filter((item) => item.isActive);

      const dueItems = activeList
        .map((item) => ({ item, check: checkRecurringDue(item) }))
        .filter(({ check }) => check.isDue);

      if (dueItems.length === 0) {
        return;
      }

      const createdItems: string[] = [];

      for (const { item, check } of dueItems) {
        const targetDate = check.targetDate;
        const dateStr = formatDateYYYYMMDD(targetDate);

        const trxId = await generateId({
          collection: COLLECTIONS.TRANSACTIONS,
          prefix: ID_PREFIX.TRANSACTION,
          date: dateStr,
        });

        const isTransfer = item.typeId === "TP003";
        const isIncome = item.typeId === "TP001";

        const fromAccountId = isTransfer
          ? (item.fromAccountId ?? null)
          : isIncome
          ? null
          : (item.fromAccountId ?? null);

        const toAccountId = isTransfer
          ? (item.toAccountId ?? null)
          : isIncome
          ? (item.toAccountId || item.fromAccountId || null)
          : null;

        await createTransactionService({
          id: trxId,
          date: Timestamp.fromDate(targetDate),
          typeId: item.typeId,
          categoryId: isTransfer ? "CAT022" : (item.categoryId ?? null),
          fromAccountId,
          toAccountId,
          remark: item.remark?.trim() || "Transaksi Berulang Otomatis",
          amount: item.amount,
        });

        await updateRecurringLastGenerated(item.id);
        createdItems.push(item.remark?.trim() || "Transaksi Berulang");
      }

      if (createdItems.length > 0) {
        const itemNames =
          createdItems.length <= 2
            ? createdItems.join(", ")
            : `${createdItems.slice(0, 2).join(", ")} (+${createdItems.length - 2} lainnya)`;

        toast.success("Transaksi Berulang Otomatis Dicatat", {
          description: `${createdItems.length} transaksi terjadwal berhasil dicatat: ${itemNames}`,
          duration: 5000,
        });

        // Broadcast event agar tabel transaksi & dashboard langsung update real-time
        window.dispatchEvent(new CustomEvent("app:transactions-updated"));
      }
    } catch (error) {
      console.error("Error auto-syncing recurring transactions:", error);
    } finally {
      isGlobalSyncing = false;
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && user && !hasRunRef.current) {
      hasRunRef.current = true;
      runAutoSync();
    }
  }, [authLoading, user, runAutoSync]);

  return {
    triggerSync: runAutoSync,
  };
}
