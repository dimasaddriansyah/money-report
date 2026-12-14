import type { RecurringFrequency, RecurringTransaction } from "../types/recurring";

export const FREQUENCY_OPTIONS: { value: RecurringFrequency; label: string; desc: string }[] = [
  { value: "monthly", label: "Bulanan", desc: "Berulang setiap tanggal tertentu dalam sebulan" },
  { value: "weekly", label: "Mingguan", desc: "Berulang setiap hari tertentu dalam seminggu" },
  { value: "daily", label: "Harian", desc: "Berulang setiap hari" },
  { value: "yearly", label: "Tahunan", desc: "Berulang sekali setiap tahun" },
];

export const DAYS_OF_WEEK = [
  { value: 1, label: "Senin" },
  { value: 2, label: "Selasa" },
  { value: 3, label: "Rabu" },
  { value: 4, label: "Kamis" },
  { value: 5, label: "Jumat" },
  { value: 6, label: "Sabtu" },
  { value: 0, label: "Minggu" },
];

export function getDayOfWeekName(day?: number): string {
  const found = DAYS_OF_WEEK.find((d) => d.value === day);
  return found ? found.label : "Senin";
}

export function getScheduleDisplay(recurring: RecurringTransaction): {
  frequencyLabel: string;
  scheduleDetail: string;
} {
  switch (recurring.frequency) {
    case "monthly":
      return {
        frequencyLabel: "Bulanan",
        scheduleDetail: `Setiap tgl ${recurring.dayOfMonth ?? 1}`,
      };
    case "weekly":
      return {
        frequencyLabel: "Mingguan",
        scheduleDetail: `Setiap ${getDayOfWeekName(recurring.dayOfWeek)}`,
      };
    case "daily":
      return {
        frequencyLabel: "Harian",
        scheduleDetail: "Setiap hari",
      };
    case "yearly":
      return {
        frequencyLabel: "Tahunan",
        scheduleDetail: `Tgl ${recurring.dayOfMonth ?? 1}`,
      };
    default:
      return {
        frequencyLabel: recurring.frequency,
        scheduleDetail: "-",
      };
  }
}

export function formatDateYYYYMMDD(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export interface RecurringDueResult {
  isDue: boolean;
  targetDate: Date;
}

/**
 * Memeriksa apakah transaksi berulang sudah jatuh tempo untuk dicatat.
 * Mendukung frekuensi harian, mingguan, bulanan, dan tahunan.
 * Jika sudah melewati jadwal dan belum tercatat pada siklus tersebut,
 * targetDate akan diset sesuai tanggal jadwalnya.
 */
export function checkRecurringDue(
  recurring: RecurringTransaction,
  now: Date = new Date()
): RecurringDueResult {
  if (!recurring.isActive) {
    return { isDue: false, targetDate: now };
  }

  // Jika memiliki startDate di masa depan
  if (recurring.startDate) {
    const start = recurring.startDate.toDate();
    if (start > now) {
      return { isDue: false, targetDate: now };
    }
  }

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);

  // 1. HARIAN
  if (recurring.frequency === "daily") {
    if (!recurring.lastGeneratedDate) {
      return {
        isDue: true,
        targetDate: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0),
      };
    }
    const lastDate = recurring.lastGeneratedDate.toDate();
    if (lastDate < startOfToday) {
      return {
        isDue: true,
        targetDate: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0),
      };
    }
    return { isDue: false, targetDate: now };
  }

  // 2. MINGGUAN
  if (recurring.frequency === "weekly") {
    const targetDayOfWeek = recurring.dayOfWeek ?? 1;
    const currentDayOfWeek = now.getDay();

    if (currentDayOfWeek < targetDayOfWeek) {
      // Jadwal di minggu ini belum tiba
      return { isDue: false, targetDate: now };
    }

    const diffDays = currentDayOfWeek - targetDayOfWeek;
    const scheduledDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - diffDays,
      12,
      0,
      0
    );
    const startOfScheduled = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - diffDays,
      0,
      0,
      0
    );

    if (!recurring.lastGeneratedDate) {
      return { isDue: true, targetDate: scheduledDate };
    }

    const lastDate = recurring.lastGeneratedDate.toDate();
    if (lastDate < startOfScheduled) {
      return { isDue: true, targetDate: scheduledDate };
    }

    return { isDue: false, targetDate: scheduledDate };
  }

  // 3. BULANAN
  if (recurring.frequency === "monthly") {
    const targetDay = recurring.dayOfMonth ?? 1;
    const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const effectiveDay = Math.min(targetDay, lastDayOfMonth);

    if (now.getDate() < effectiveDay) {
      // Tanggal target di bulan ini belum tercapai
      return { isDue: false, targetDate: now };
    }

    const scheduledDate = new Date(now.getFullYear(), now.getMonth(), effectiveDay, 12, 0, 0);

    if (!recurring.lastGeneratedDate) {
      return { isDue: true, targetDate: scheduledDate };
    }

    const lastDate = recurring.lastGeneratedDate.toDate();
    const isSameMonthAndYear =
      lastDate.getFullYear() === now.getFullYear() &&
      lastDate.getMonth() === now.getMonth();

    if (!isSameMonthAndYear) {
      return { isDue: true, targetDate: scheduledDate };
    }

    return { isDue: false, targetDate: scheduledDate };
  }

  // 4. TAHUNAN
  if (recurring.frequency === "yearly") {
    const targetDay = recurring.dayOfMonth ?? 1;
    let targetMonth = 0; // Januari default
    if (recurring.createdAt) {
      targetMonth = recurring.createdAt.toDate().getMonth();
    }

    const scheduledDate = new Date(now.getFullYear(), targetMonth, targetDay, 12, 0, 0);

    if (now < scheduledDate) {
      return { isDue: false, targetDate: scheduledDate };
    }

    if (!recurring.lastGeneratedDate) {
      return { isDue: true, targetDate: scheduledDate };
    }

    const lastDate = recurring.lastGeneratedDate.toDate();
    if (lastDate.getFullYear() < now.getFullYear()) {
      return { isDue: true, targetDate: scheduledDate };
    }

    return { isDue: false, targetDate: scheduledDate };
  }

  return { isDue: false, targetDate: now };
}

export function isDueToday(recurring: RecurringTransaction): boolean {
  return checkRecurringDue(recurring).isDue;
}
