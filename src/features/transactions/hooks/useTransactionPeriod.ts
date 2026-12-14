import { useMemo, useState } from "react";
import { useAuth } from "../../auth/hooks/useAuth";
import { getPeriod } from "../utils/date.helper";

export function useTransactionPeriod(allowFuture = false, customStartDay?: number) {
  const { periodStartDay: userStartDay } = useAuth();
  const startDay = customStartDay ?? userStartDay ?? 25;

  const [currentDate, setCurrentDate] = useState(() => new Date());

  const { start, end } = useMemo(
    () => getPeriod(currentDate, startDay),
    [currentDate, startDay]
  );

  const today = new Date();
  const currentPeriod = useMemo(
    () => getPeriod(today, startDay),
    [startDay]
  );

  const isCurrentPeriod =
    start.getTime() === currentPeriod.start.getTime() &&
    end.getTime() === currentPeriod.end.getTime();

  const nextPeriodDate = useMemo(
    () => new Date(currentPeriod.end.getTime() + 2 * 24 * 60 * 60 * 1000),
    [currentPeriod.end]
  );

  const nextPeriod = useMemo(
    () => getPeriod(nextPeriodDate, startDay),
    [nextPeriodDate, startDay]
  );

  const isMaxPeriod =
    start.getTime() === nextPeriod.start.getTime() &&
    end.getTime() === nextPeriod.end.getTime();

  // ⏭ Next Period
  const next = () => {
    if (!allowFuture && isCurrentPeriod) return;
    if (allowFuture && isMaxPeriod) return;

    setCurrentDate(() => {
      return new Date(end.getTime() + 2 * 24 * 60 * 60 * 1000);
    });
  };

  // ⏮ Previous Period
  const prev = () => {
    setCurrentDate(() => {
      return new Date(start.getTime() - 2 * 24 * 60 * 60 * 1000);
    });
  };

  return {
    start,
    end,
    next,
    prev,
    isCurrentPeriod,
    isMaxPeriod,
  };
}
