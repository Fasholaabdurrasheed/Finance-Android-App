import { useState, useCallback } from 'react';
import { startOfMonth, endOfMonth, startOfYear, endOfYear, startOfWeek, endOfWeek, subMonths, subYears } from 'date-fns';

export interface DateRange {
  startDate: Date;
  endDate: Date;
}

export const useDateRange = () => {
  const today = new Date();
  const [dateRange, setDateRange] = useState<DateRange>({
    startDate: startOfMonth(today),
    endDate: endOfMonth(today),
  });

  const setMonthRange = useCallback((monthOffset: number = 0) => {
    const date = subMonths(today, monthOffset);
    setDateRange({
      startDate: startOfMonth(date),
      endDate: endOfMonth(date),
    });
  }, [today]);

  const setYearRange = useCallback((yearOffset: number = 0) => {
    const date = subYears(today, yearOffset);
    setDateRange({
      startDate: startOfYear(date),
      endDate: endOfYear(date),
    });
  }, [today]);

  const setWeekRange = useCallback((weekOffset: number = 0) => {
    const date = new Date(today);
    date.setDate(today.getDate() + weekOffset * 7);
    setDateRange({
      startDate: startOfWeek(date),
      endDate: endOfWeek(date),
    });
  }, [today]);

  const setCustomRange = useCallback((start: Date, end: Date) => {
    setDateRange({
      startDate: start,
      endDate: end,
    });
  }, []);

  const setTodayRange = useCallback(() => {
    setDateRange({
      startDate: today,
      endDate: today,
    });
  }, [today]);

  return {
    dateRange,
    setDateRange,
    setMonthRange,
    setYearRange,
    setWeekRange,
    setCustomRange,
    setTodayRange,
  };
};
