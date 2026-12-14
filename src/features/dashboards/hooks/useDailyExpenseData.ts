import { useMemo } from "react";
import type { Transaction } from "../../transactions/types/transaction";
import { formatDateDayMonth, normalizeDate, toDate } from "../../../shared/utils/format.helper";
import type { Period } from "../utils/period.helper";

export function useDailyExpenseData(transactions: Transaction[], period: Period = "month") {
  return useMemo(() => {
    const dailyExpense = new Map<string, number>();

    transactions.forEach((transaction) => {
      if (transaction.typeId !== "TP002") return;
      const date = normalizeDate(transaction.date);
      dailyExpense.set(date, (dailyExpense.get(date) ?? 0) + transaction.amount);
    });

    // When viewing month, generate complete timeline from Day 1 to end of month (e.g. 1 - 30/31)
    if (period === "month") {
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth();
      const daysInMonth = new Date(year, month + 1, 0).getDate();

      const dates: string[] = [];
      const amounts: number[] = [];

      for (let day = 1; day <= daysInMonth; day++) {
        const d = new Date(year, month, day);
        const dateKey = normalizeDate(d);
        dates.push(formatDateDayMonth(dateKey));
        amounts.push(dailyExpense.get(dateKey) ?? 0);
      }

      return {
        dates,
        amounts,
      };
    }

    if (period === "week") {
      const now = new Date();
      const dayOfWeek = now.getDay();
      const diff = now.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
      const dates: string[] = [];
      const amounts: number[] = [];

      for (let i = 0; i < 7; i++) {
        const d = new Date(now);
        d.setDate(diff + i);
        const dateKey = normalizeDate(d);
        dates.push(formatDateDayMonth(dateKey));
        amounts.push(dailyExpense.get(dateKey) ?? 0);
      }

      return {
        dates,
        amounts,
      };
    }

    if (period === "year") {
      const now = new Date();
      const year = now.getFullYear();
      const monthAmounts = new Array(12).fill(0);
      const monthNames = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
      ];

      transactions.forEach((transaction) => {
        if (transaction.typeId !== "TP002") return;
        const d = toDate(transaction.date);
        if (d && d.getFullYear() === year) {
          monthAmounts[d.getMonth()] += transaction.amount;
        }
      });

      return {
        dates: monthNames,
        amounts: monthAmounts,
      };
    }

    // Default fallback: sorted transaction dates
    const entries = [...dailyExpense.entries()].sort(
      ([a], [b]) => a.localeCompare(b)
    );

    return {
      dates: entries.map(([date]) => formatDateDayMonth(date)),
      amounts: entries.map(([, amount]) => amount),
    };
  }, [transactions, period]);
}
