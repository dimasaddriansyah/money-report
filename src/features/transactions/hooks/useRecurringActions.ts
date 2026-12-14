import { useState } from "react";
import { Timestamp } from "firebase/firestore";
import {
  createRecurringTransaction,
  deleteRecurringTransaction,
  toggleRecurringActive,
  updateRecurringLastGenerated,
  updateRecurringTransaction,
} from "../services/RecurringService";
import { createTransaction as createTransactionService } from "../services/TransactionService";
import { generateId } from "../../../shared/utils/generateId.helper";
import { COLLECTIONS, ID_PREFIX } from "../../../shared/constants/firestore.constant";
import type { RecurringFormData, RecurringTransaction } from "../types/recurring";
import { formatDateYYYYMMDD } from "../utils/recurring.helper";

export function useRecurringActions(
  refetch?: () => Promise<void>,
  refetchTransactions?: () => Promise<void>
) {
  const [loading, setLoading] = useState(false);

  async function createRecurring(data: RecurringFormData) {
    try {
      setLoading(true);

      const id = await generateId({
        collection: COLLECTIONS.RECURRING,
        prefix: ID_PREFIX.RECURRING,
      });

      await createRecurringTransaction(id, data);
      await refetch?.();

      return {
        message: "Jadwal transaksi berulang berhasil dibuat",
      };
    } catch (error) {
      console.error("Failed to create recurring transaction:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  }

  async function updateRecurring(data: RecurringFormData) {
    try {
      setLoading(true);
      if (!data.id) throw new Error("Recurring Transaction ID is required");

      await updateRecurringTransaction(data.id, data);
      await refetch?.();

      return {
        message: "Jadwal transaksi berulang berhasil diperbarui",
      };
    } catch (error) {
      console.error("Failed to update recurring transaction:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  }

  async function deleteRecurring(id: string) {
    try {
      setLoading(true);
      await deleteRecurringTransaction(id);
      await refetch?.();

      return {
        message: "Jadwal transaksi berulang berhasil dihapus",
      };
    } catch (error) {
      console.error("Failed to delete recurring transaction:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  }

  async function deleteMultipleRecurring(ids: string[]) {
    try {
      setLoading(true);
      await Promise.all(ids.map((id) => deleteRecurringTransaction(id)));
      await refetch?.();

      return {
        message: `${ids.length} jadwal transaksi berulang berhasil dihapus`,
      };
    } catch (error) {
      console.error("Failed to delete multiple recurring transactions:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  }

  async function toggleActive(id: string, currentStatus: boolean) {
    try {
      setLoading(true);
      await toggleRecurringActive(id, !currentStatus);
      await refetch?.();

      return {
        message: !currentStatus
          ? "Jadwal transaksi berulang diaktifkan"
          : "Jadwal transaksi berulang dijeda",
      };
    } catch (error) {
      console.error("Failed to toggle recurring status:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  }

  async function recordNow(recurring: RecurringTransaction) {
    try {
      setLoading(true);

      const now = new Date();
      const dateStr = formatDateYYYYMMDD(now);

      const trxId = await generateId({
        collection: COLLECTIONS.TRANSACTIONS,
        prefix: ID_PREFIX.TRANSACTION,
        date: dateStr,
      });

      const isTransfer = recurring.typeId === "TP003";
      const isIncome = recurring.typeId === "TP001";

      const fromAccountId = isTransfer
        ? (recurring.fromAccountId ?? null)
        : isIncome
        ? null
        : (recurring.fromAccountId ?? null);

      const toAccountId = isTransfer
        ? (recurring.toAccountId ?? null)
        : isIncome
        ? (recurring.toAccountId || recurring.fromAccountId || null)
        : null;

      await createTransactionService({
        id: trxId,
        date: Timestamp.fromDate(now),
        typeId: recurring.typeId,
        categoryId: isTransfer
          ? "CAT022"
          : (recurring.categoryId ?? null),
        fromAccountId,
        toAccountId,
        remark: recurring.remark,
        amount: recurring.amount,
      });

      await updateRecurringLastGenerated(recurring.id);

      await refetch?.();
      await refetchTransactions?.();

      // Dispatch event agar tabel dan dashboard lain ikut reload otomatis
      window.dispatchEvent(new CustomEvent("app:transactions-updated"));

      return {
        message: `Transaksi "${recurring.remark}" berhasil dicatat`,
      };
    } catch (error) {
      console.error("Failed to record recurring transaction:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  }

  return {
    createRecurring,
    updateRecurring,
    deleteRecurring,
    deleteMultipleRecurring,
    toggleActive,
    recordNow,
    loading,
  };
}
