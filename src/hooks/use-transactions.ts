"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  getTransactionsSnapshot,
  loadTransactions,
  saveTransactions,
  STORAGE_SYNC_EVENT,
  subscribeToStorage,
} from "@/lib/storage";
import { generateId } from "@/lib/utils";
import type { TransactionFormValues } from "@/lib/validation";
import type { Transaction } from "@/types/transaction";

const EMPTY_TRANSACTIONS: Transaction[] = [];
const emptySubscribe = () => () => {};

export function useTransactions() {
  const transactions = useSyncExternalStore(
    subscribeToStorage,
    getTransactionsSnapshot,
    () => EMPTY_TRANSACTIONS
  );
  const isLoaded = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const refreshTransactions = useCallback(() => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(STORAGE_SYNC_EVENT));
    }
  }, []);

  const addTransaction = useCallback((values: TransactionFormValues) => {
    const now = new Date().toISOString();
    const newTx: Transaction = {
      id: generateId(),
      title: values.title.trim(),
      amount: values.amount,
      type: values.type,
      category: values.category,
      date: values.date,
      note: values.note?.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    };

    const current = loadTransactions();
    const updated = [newTx, ...current];
    saveTransactions(updated);
    return newTx;
  }, []);

  const updateTransaction = useCallback(
    (id: string, values: TransactionFormValues) => {
      const current = loadTransactions();
      const now = new Date().toISOString();
      const updated = current.map((tx) =>
        tx.id === id
          ? {
              ...tx,
              title: values.title.trim(),
              amount: values.amount,
              type: values.type,
              category: values.category,
              date: values.date,
              note: values.note?.trim() || undefined,
              updatedAt: now,
            }
          : tx
      );
      saveTransactions(updated);
    },
    []
  );

  const deleteTransaction = useCallback((id: string) => {
    const current = loadTransactions();
    const updated = current.filter((tx) => tx.id !== id);
    saveTransactions(updated);
  }, []);

  return {
    transactions,
    isLoaded,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    refreshTransactions,
  };
}
