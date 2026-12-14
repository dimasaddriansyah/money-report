export function parsePeriodStartDay(value: unknown): number {
  if (value === null || value === undefined) return 25;
  if (typeof value === "number" && value >= 1 && value <= 31) {
    return Math.floor(value);
  }
  if (typeof value === "string") {
    const num = Number(value);
    if (!isNaN(num) && num >= 1 && num <= 31) {
      return Math.floor(num);
    }
    const parsedDate = new Date(value);
    if (!isNaN(parsedDate.getTime())) {
      return parsedDate.getDate();
    }
  }
  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof (value as { toDate: () => Date }).toDate === "function"
  ) {
    return (value as { toDate: () => Date }).toDate().getDate();
  }
  return 25;
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function getPeriod(date: Date, startDay: number = 25) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();

  if (startDay <= 1) {
    const start = new Date(year, month, 1, 0, 0, 0, 0);
    const end = new Date(year, month + 1, 0, 23, 59, 59, 999);
    return { start, end };
  }

  if (day >= startDay) {
    const maxDayStart = Math.min(startDay, getDaysInMonth(year, month));
    const start = new Date(year, month, maxDayStart, 0, 0, 0, 0);

    const nextMonthYear = month === 11 ? year + 1 : year;
    const nextMonth = (month + 1) % 12;
    const endDayTarget = startDay - 1;
    const maxDayEnd = Math.min(endDayTarget, getDaysInMonth(nextMonthYear, nextMonth));
    const end = new Date(nextMonthYear, nextMonth, maxDayEnd, 23, 59, 59, 999);

    return { start, end };
  } else {
    const prevMonthYear = month === 0 ? year - 1 : year;
    const prevMonth = month === 0 ? 11 : month - 1;
    const maxDayStart = Math.min(startDay, getDaysInMonth(prevMonthYear, prevMonth));
    const start = new Date(prevMonthYear, prevMonth, maxDayStart, 0, 0, 0, 0);

    const endDayTarget = startDay - 1;
    const maxDayEnd = Math.min(endDayTarget, getDaysInMonth(year, month));
    const end = new Date(year, month, maxDayEnd, 23, 59, 59, 999);

    return { start, end };
  }
}

export function formatPeriod(start: Date, end: Date) {
  const formatDate = (date: Date) =>
    date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
    });

  const startYear = start.getFullYear();
  const endYear = end.getFullYear();

  const year =
    startYear === endYear
      ? `${startYear}`
      : `${startYear}-${endYear}`;

  return {
    label: `${formatDate(start)} - ${formatDate(end)}`,
    year,
  };
}
