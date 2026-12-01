"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  getBudgetsSnapshot,
  loadBudgets,
  saveBudgets,
  STORAGE_SYNC_EVENT,
  subscribeToStorage,
} from "@/lib/storage";
import type { MonthlyBudget } from "@/types/budget";

const EMPTY_BUDGETS: Record<string, MonthlyBudget> = {};
const emptySubscribe = () => () => {};

export function useBudgets() {
  const budgets = useSyncExternalStore(
    subscribeToStorage,
    getBudgetsSnapshot,
    () => EMPTY_BUDGETS
  );
  const isLoaded = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const refreshBudgets = useCallback(() => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(STORAGE_SYNC_EVENT));
    }
  }, []);

  const setTotalMonthlyBudget = useCallback(
    (monthKey: string, totalBudget: number, fallbackDefault = 0) => {
      const current = loadBudgets();
      const existing = current[monthKey] ?? {
        monthKey,
        totalBudget: fallbackDefault,
        categoryBudgets: {},
      };
      const updated: Record<string, MonthlyBudget> = {
        ...current,
        [monthKey]: {
          ...existing,
          totalBudget: Math.max(0, totalBudget),
        },
      };
      saveBudgets(updated);
    },
    []
  );

  const setCategoryBudget = useCallback(
    (
      monthKey: string,
      category: string,
      amount: number,
      fallbackTotalBudget = 0
    ) => {
      const current = loadBudgets();
      const existing = current[monthKey] ?? {
        monthKey,
        totalBudget: fallbackTotalBudget,
        categoryBudgets: {},
      };
      const nextCategoryBudgets = { ...existing.categoryBudgets };
      if (amount <= 0) {
        delete nextCategoryBudgets[category];
      } else {
        nextCategoryBudgets[category] = amount;
      }

      const updated: Record<string, MonthlyBudget> = {
        ...current,
        [monthKey]: {
          ...existing,
          categoryBudgets: nextCategoryBudgets,
        },
      };
      saveBudgets(updated);
    },
    []
  );

  return {
    budgets,
    isLoaded,
    setTotalMonthlyBudget,
    setCategoryBudget,
    refreshBudgets,
  };
}
