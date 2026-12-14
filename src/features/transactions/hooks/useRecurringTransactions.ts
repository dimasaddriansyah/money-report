import { useCallback, useEffect, useState } from "react";
import type { RecurringTransaction } from "../types/recurring";
import { getRecurringTransactions } from "../services/RecurringService";

export function useRecurringTransactions() {
  const [recurringTransactions, setRecurringTransactions] = useState<RecurringTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRecurring = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getRecurringTransactions();
      setRecurringTransactions(data);
    } catch (error) {
      console.error("Failed to fetch recurring transactions:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecurring();

    const handleSync = () => {
      fetchRecurring();
    };

    window.addEventListener("app:transactions-updated", handleSync);
    return () => {
      window.removeEventListener("app:transactions-updated", handleSync);
    };
  }, [fetchRecurring]);

  return {
    recurringTransactions,
    loading,
    refetch: fetchRecurring,
  };
}
