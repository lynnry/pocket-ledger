import type { MonthlyBudget } from "@/types/budget";
import { DEFAULT_SETTINGS, type UserSettings } from "@/types/settings";
import type { Transaction } from "@/types/transaction";
import { escapeCsvCell } from "@/lib/utils";
import {
  backupDataSchema,
  monthlyBudgetSchema,
  storedTransactionSchema,
  userSettingsSchema,
  type BackupData,
} from "@/lib/validation";

const STORAGE_KEYS = {
  transactions: "pocketledger_transactions_v1",
  budgets: "pocketledger_budgets_v1",
  settings: "pocketledger_settings_v1",
} as const;

export const STORAGE_SYNC_EVENT = "pocketledger:storage-sync";

export function subscribeToStorage(callback: () => void): () => void {
  if (!isBrowser()) return () => {};
  window.addEventListener(STORAGE_SYNC_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(STORAGE_SYNC_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

let cachedTxRaw: string | null | undefined = undefined;
let cachedTxValue: Transaction[] = [];

export function getTransactionsSnapshot(): Transaction[] {
  if (!isBrowser()) return [];
  const raw = window.localStorage.getItem(STORAGE_KEYS.transactions);
  if (raw === cachedTxRaw) return cachedTxValue;
  cachedTxRaw = raw;
  cachedTxValue = loadTransactions();
  return cachedTxValue;
}

let cachedBudgetsRaw: string | null | undefined = undefined;
let cachedBudgetsValue: Record<string, MonthlyBudget> = {};

export function getBudgetsSnapshot(): Record<string, MonthlyBudget> {
  if (!isBrowser()) return {};
  const raw = window.localStorage.getItem(STORAGE_KEYS.budgets);
  if (raw === cachedBudgetsRaw) return cachedBudgetsValue;
  cachedBudgetsRaw = raw;
  cachedBudgetsValue = loadBudgets();
  return cachedBudgetsValue;
}

let cachedSettingsRaw: string | null | undefined = undefined;
let cachedSettingsValue: UserSettings = DEFAULT_SETTINGS;

export function getSettingsSnapshot(): UserSettings {
  if (!isBrowser()) return DEFAULT_SETTINGS;
  const raw = window.localStorage.getItem(STORAGE_KEYS.settings);
  if (raw === cachedSettingsRaw) return cachedSettingsValue;
  cachedSettingsRaw = raw;
  cachedSettingsValue = loadSettings();
  return cachedSettingsValue;
}

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function emitStorageSync(): void {
  if (isBrowser()) {
    window.dispatchEvent(new Event(STORAGE_SYNC_EVENT));
  }
}

function safeParseJson<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function loadTransactions(): Transaction[] {
  if (!isBrowser()) return [];
  const parsed = safeParseJson<unknown>(
    window.localStorage.getItem(STORAGE_KEYS.transactions)
  );
  if (!Array.isArray(parsed)) return [];

  const valid: Transaction[] = [];
  for (const item of parsed) {
    const result = storedTransactionSchema.safeParse(item);
    if (result.success) {
      valid.push(result.data);
    }
  }
  return valid;
}

export function saveTransactions(transactions: Transaction[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.transactions,
      JSON.stringify(transactions)
    );
    emitStorageSync();
  } catch {
    // Ignore quota errors gracefully
  }
}

export function loadBudgets(): Record<string, MonthlyBudget> {
  if (!isBrowser()) return {};
  const parsed = safeParseJson<unknown>(
    window.localStorage.getItem(STORAGE_KEYS.budgets)
  );
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return {};
  }

  const valid: Record<string, MonthlyBudget> = {};
  for (const [key, value] of Object.entries(parsed)) {
    const result = monthlyBudgetSchema.safeParse(value);
    if (result.success) {
      valid[key] = result.data;
    }
  }
  return valid;
}

export function saveBudgets(budgets: Record<string, MonthlyBudget>): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.budgets, JSON.stringify(budgets));
    emitStorageSync();
  } catch {
    // Ignore quota errors gracefully
  }
}

export function loadSettings(): UserSettings {
  if (!isBrowser()) return DEFAULT_SETTINGS;
  const parsed = safeParseJson<unknown>(
    window.localStorage.getItem(STORAGE_KEYS.settings)
  );
  if (!parsed) return DEFAULT_SETTINGS;

  const result = userSettingsSchema.safeParse(parsed);
  if (!result.success) return DEFAULT_SETTINGS;
  return result.data;
}

export function saveSettings(settings: UserSettings): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    emitStorageSync();
  } catch {
    // Ignore quota errors gracefully
  }
}

export function exportTransactionsToCsv(transactions: Transaction[]): string {
  const headers = ["ID", "Date", "Title", "Type", "Category", "Amount", "Note"];
  const rows = transactions.map((tx) => [
    escapeCsvCell(tx.id),
    escapeCsvCell(tx.date),
    escapeCsvCell(tx.title),
    escapeCsvCell(tx.type),
    escapeCsvCell(tx.category),
    escapeCsvCell(tx.amount),
    escapeCsvCell(tx.note ?? ""),
  ]);

  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

export function createBackupPayload(): BackupData {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    transactions: loadTransactions(),
    budgets: loadBudgets(),
    settings: loadSettings(),
  };
}

export function parseBackupJson(rawJson: string): {
  success: true;
  data: BackupData;
} | {
  success: false;
  error: string;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { success: false, error: "Invalid JSON file. Please check the file format." };
  }

  const result = backupDataSchema.safeParse(parsed);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    return {
      success: false,
      error: `Invalid backup structure: ${firstIssue?.path.join(".") || "root"} — ${firstIssue?.message ?? "validation failed"}`,
    };
  }

  return { success: true, data: result.data };
}

export function restoreBackupData(data: BackupData): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(
    STORAGE_KEYS.transactions,
    JSON.stringify(data.transactions)
  );
  window.localStorage.setItem(
    STORAGE_KEYS.budgets,
    JSON.stringify(data.budgets)
  );
  window.localStorage.setItem(
    STORAGE_KEYS.settings,
    JSON.stringify(data.settings)
  );
  emitStorageSync();
}

export function resetAllAppData(): void {
  if (!isBrowser()) return;
  window.localStorage.removeItem(STORAGE_KEYS.transactions);
  window.localStorage.removeItem(STORAGE_KEYS.budgets);
  window.localStorage.removeItem(STORAGE_KEYS.settings);
  emitStorageSync();
}
