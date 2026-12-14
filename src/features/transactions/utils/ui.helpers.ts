import { formatCurrency } from "../../../shared/utils/format.helper";
import type { Transaction } from "../types/transaction";
import { TRANSACTION_ACCOUNT_CONFIG } from "./transaction.account.config";

const ACCOUNT_STYLE_MAP: Record<string, string[]> = {
  "bg-sky-50 border border-sky-200 text-sky-500": ["gopay", "jenius"],
  "bg-yellow-50 border border-yellow-200 text-yellow-500": ["jago", "investment", "transportation"],
  "bg-blue-50 border border-blue-200 text-blue-500": ["bca","mandiri"],
  "bg-cyan-50 border border-cyan-200 text-cyan-500": ["blu by bca"],
  "bg-amber-50 border border-amber-200 text-amber-500": ["e-money mandiri", "tapcash bni", "seabank"],
  "bg-green-50 border border-green-200 text-green-500": ["bibit"],
  "bg-red-50 border border-red-200 text-red-500": ["cimb"]
};

export function getAccountDisplay(
  row: Transaction,
  accountMap: Record<string, string>,
): string[] {
  const config = TRANSACTION_ACCOUNT_CONFIG[row.typeId as keyof typeof TRANSACTION_ACCOUNT_CONFIG];

  if (!config) return ["-"];

  return config.fields.map((field) => {
    let id = row[field]?.trim();
    if (!id && row.typeId === "TP001" && row.fromAccountId) {
      id = row.fromAccountId.trim();
    } else if (!id && row.typeId === "TP002" && row.toAccountId) {
      id = row.toAccountId.trim();
    }
    return id ? accountMap[id] ?? id : "-";
  });
}

export function getCategoryName(
  categoryId: string | null,
  categoryMap: Record<string, string>
) {
  const id = categoryId?.trim();
  return id ? categoryMap[id] ?? id : "-";
}

export function getAccountStyle(name: string): string {
  const key = name.toLowerCase();

  for (const style in ACCOUNT_STYLE_MAP) {
    const keywords = ACCOUNT_STYLE_MAP[style];

    if (keywords.some((k) => key.includes(k))) {
      return style;
    }
  }

  return "bg-slate-100 border border-slate-300 text-slate-700";
}

export function getTypeDisplay(typeId: string) {
  switch (typeId) {
    case "TP001":
      return {
        label: "Income",
        className: "text-green-500"
      };

    case "TP002":
      return {
        label: "Expense",
        className: "text-red-500"
      };

    case "TP003":
      return {
        label: "Transfer",
        className: "text-slate-500"
      };

    default:
      return {
        label: typeId,
        className: "text-purple-700"
      };
  }
}

export function getAmountDisplay(row: Transaction) {
  const formatted = formatCurrency(row.amount);

  switch (row.typeId) {
    case "TP001":
      return {
        label: `+ ${formatted}`,
        className: "text-green-500 font-semibold tabular-nums",
      };

    case "TP002":
      return {
        label: `- ${formatted}`,
        className: "text-red-500 font-semibold tabular-nums",
      };

    case "TP003":
      return {
        label: formatted,
        className: "text-slate-500 font-semibold tabular-nums",
      };

    default:
      return {
        label: formatted,
        className: "text-gray-500 tabular-nums",
      };
  }
}

export function getAccountFields(typeId: string) {
  const config =
    TRANSACTION_ACCOUNT_CONFIG[
    typeId as keyof typeof TRANSACTION_ACCOUNT_CONFIG
    ];

  if (!config) return [];

  return config.fields.map((field, index) => ({
    key: field,
    label: config.label[index] || field,
  }));
}

export const TYPE_OPTIONS = [
  { value: "TP001", label: "Income" },
  { value: "TP002", label: "Expense" },
  { value: "TP003", label: "Transfer" },
];