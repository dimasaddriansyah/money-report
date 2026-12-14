import { Timestamp } from "firebase/firestore";

export type RecurringFrequency = "daily" | "weekly" | "monthly" | "yearly";

export interface RecurringTransaction {
  id: string;
  typeId: string; // "TP001" (Income), "TP002" (Expense), "TP003" (Transfer)
  categoryId: string | null;
  fromAccountId: string | null;
  toAccountId: string | null;
  remark: string;
  amount: number;
  frequency: RecurringFrequency;
  dayOfMonth?: number; // 1-31 (misal: setiap tanggal 25)
  dayOfWeek?: number; // 0-6 (0 = Minggu, 1 = Senin, dst.)
  startDate?: Timestamp;
  lastGeneratedDate?: Timestamp | null;
  isActive: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface RecurringFormData {
  id?: string;
  typeId: string;
  categoryId: string | null;
  fromAccountId: string | null;
  toAccountId: string | null;
  remark: string;
  amount: number;
  frequency: RecurringFrequency;
  dayOfMonth?: number;
  dayOfWeek?: number;
  isActive: boolean;
}
