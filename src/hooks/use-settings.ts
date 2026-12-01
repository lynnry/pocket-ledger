"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import {
  getSettingsSnapshot,
  loadSettings,
  saveSettings,
  STORAGE_SYNC_EVENT,
  subscribeToStorage,
} from "@/lib/storage";
import { DEFAULT_SETTINGS, type UserSettings } from "@/types/settings";
import {
  DEFAULT_EXPENSE_CATEGORIES,
  DEFAULT_INCOME_CATEGORIES,
} from "@/types/transaction";

const emptySubscribe = () => () => {};

export function useSettings() {
  const settings = useSyncExternalStore(
    subscribeToStorage,
    getSettingsSnapshot,
    () => DEFAULT_SETTINGS
  );
  const isLoaded = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const refreshSettings = useCallback(() => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(STORAGE_SYNC_EVENT));
    }
  }, []);

  const updateSettings = useCallback((partial: Partial<UserSettings>) => {
    const current = loadSettings();
    const updated: UserSettings = {
      ...current,
      ...partial,
    };
    saveSettings(updated);
  }, []);

  const addCustomCategory = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return false;
    const current = loadSettings();
    const allExisting = [
      ...DEFAULT_EXPENSE_CATEGORIES,
      ...current.customCategories,
    ].map((c) => c.toLowerCase());
    if (allExisting.includes(trimmed.toLowerCase())) {
      return false;
    }
    const updated: UserSettings = {
      ...current,
      customCategories: [...current.customCategories, trimmed],
    };
    saveSettings(updated);
    return true;
  }, []);

  const removeCustomCategory = useCallback((name: string) => {
    const current = loadSettings();
    const updated: UserSettings = {
      ...current,
      customCategories: current.customCategories.filter((c) => c !== name),
    };
    saveSettings(updated);
  }, []);

  const expenseCategories = useMemo(
    () => [...DEFAULT_EXPENSE_CATEGORIES, ...settings.customCategories],
    [settings.customCategories]
  );

  const incomeCategories = useMemo(
    () => [...DEFAULT_INCOME_CATEGORIES, ...(settings.incomeCategories ?? [])],
    [settings.incomeCategories]
  );

  return {
    settings,
    isLoaded,
    expenseCategories,
    incomeCategories,
    updateSettings,
    addCustomCategory,
    removeCustomCategory,
    refreshSettings,
  };
}
