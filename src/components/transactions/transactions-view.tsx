"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { DeleteTransactionDialog } from "@/components/transactions/delete-transaction-dialog";
import { TransactionFormDialog } from "@/components/transactions/transaction-form-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSettings } from "@/hooks/use-settings";
import { useTransactions } from "@/hooks/use-transactions";
import { formatCurrency, formatDisplayDate } from "@/lib/utils";
import type { TransactionFormValues } from "@/lib/validation";
import type { Transaction, TransactionFilters } from "@/types/transaction";

const INITIAL_FILTERS: TransactionFilters = {
  search: "",
  type: "all",
  category: "all",
  startDate: "",
  endDate: "",
  sortBy: "newest",
};

export function TransactionsView() {
  const {
    transactions,
    isLoaded,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  } = useTransactions();
  const { settings, expenseCategories, incomeCategories } = useSettings();

  const [filters, setFilters] = useState<TransactionFilters>(INITIAL_FILTERS);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [deletingTx, setDeletingTx] = useState<Transaction | null>(null);

  const allCategories = useMemo(() => {
    const set = new Set<string>([
      ...expenseCategories,
      ...incomeCategories,
      ...transactions.map((t) => t.category),
    ]);
    return Array.from(set);
  }, [expenseCategories, incomeCategories, transactions]);

  const filteredTransactions = useMemo(() => {
    const query = filters.search.trim().toLowerCase();

    return transactions
      .filter((tx) => {
        if (filters.type !== "all" && tx.type !== filters.type) return false;
        if (filters.category !== "all" && tx.category !== filters.category) {
          return false;
        }
        if (filters.startDate && tx.date < filters.startDate) return false;
        if (filters.endDate && tx.date > filters.endDate) return false;
        if (query) {
          const matchesTitle = tx.title.toLowerCase().includes(query);
          const matchesCategory = tx.category.toLowerCase().includes(query);
          const matchesNote = (tx.note ?? "").toLowerCase().includes(query);
          if (!matchesTitle && !matchesCategory && !matchesNote) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const dateCmp = a.date.localeCompare(b.date);
        if (dateCmp !== 0) {
          return filters.sortBy === "newest" ? -dateCmp : dateCmp;
        }
        const createdCmp = a.createdAt.localeCompare(b.createdAt);
        return filters.sortBy === "newest" ? -createdCmp : createdCmp;
      });
  }, [transactions, filters]);

  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of filteredTransactions) {
      if (tx.type === "income") income += tx.amount;
      else expense += tx.amount;
    }
    return { income, expense, count: filteredTransactions.length };
  }, [filteredTransactions]);

  const hasActiveFilters =
    filters.search !== "" ||
    filters.type !== "all" ||
    filters.category !== "all" ||
    filters.startDate !== "" ||
    filters.endDate !== "" ||
    filters.sortBy !== "newest";

  const handleOpenAdd = () => {
    setEditingTx(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (tx: Transaction) => {
    setEditingTx(tx);
    setFormOpen(true);
  };

  const handleFormSubmit = (values: TransactionFormValues) => {
    if (editingTx) {
      updateTransaction(editingTx.id, values);
      toast.success("Transaction updated");
    } else {
      addTransaction(values);
      toast.success("Transaction added");
    }
  };

  const handleConfirmDelete = () => {
    if (!deletingTx) return;
    deleteTransaction(deletingTx.id);
    toast.success("Transaction deleted");
    setDeletingTx(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
            Transactions
          </h1>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Track, search, and manage all your daily expenses and income.
          </p>
        </div>
        <Button onClick={handleOpenAdd} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" />
          Add Transaction
        </Button>
      </div>

      {/* Filters Card */}
      <Card>
        <CardContent className="p-4 sm:p-5 space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {/* Search */}
            <div className="relative sm:col-span-2 lg:col-span-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
              <Input
                placeholder="Search title, category, note..."
                value={filters.search}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, search: e.target.value }))
                }
                className="pl-9"
                aria-label="Search transactions"
              />
            </div>

            {/* Type */}
            <Select
              value={filters.type}
              onValueChange={(value) =>
                setFilters((f) => ({
                  ...f,
                  type: value as TransactionFilters["type"],
                }))
              }
            >
              <SelectTrigger aria-label="Filter by type">
                <SelectValue placeholder="All types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="expense">Expenses Only</SelectItem>
                <SelectItem value="income">Income Only</SelectItem>
              </SelectContent>
            </Select>

            {/* Category */}
            <Select
              value={filters.category}
              onValueChange={(value) =>
                setFilters((f) => ({ ...f, category: value }))
              }
            >
              <SelectTrigger aria-label="Filter by category">
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {allCategories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Sort */}
            <Select
              value={filters.sortBy}
              onValueChange={(value) =>
                setFilters((f) => ({
                  ...f,
                  sortBy: value as TransactionFilters["sortBy"],
                }))
              }
            >
              <SelectTrigger aria-label="Sort transactions">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Date Range + Clear */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[var(--muted-foreground)]">
                Date range:
              </span>
              <Input
                type="date"
                value={filters.startDate}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, startDate: e.target.value }))
                }
                className="h-8 w-auto text-xs"
                aria-label="Start date"
              />
              <span className="text-xs text-[var(--muted-foreground)]">to</span>
              <Input
                type="date"
                value={filters.endDate}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, endDate: e.target.value }))
                }
                className="h-8 w-auto text-xs"
                aria-label="End date"
              />
            </div>

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setFilters(INITIAL_FILTERS)}
                className="self-start sm:self-auto text-[var(--muted-foreground)]"
              >
                <X className="h-3.5 w-3.5" />
                Clear filters
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Filtered Summary Strip */}
      {isLoaded && transactions.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[var(--muted-foreground)]">
          <span>
            Showing{" "}
            <strong className="text-[var(--foreground)]">
              {summary.count}
            </strong>{" "}
            {summary.count === 1 ? "transaction" : "transactions"}
          </span>
          <div className="flex flex-wrap items-center gap-4 tabular-nums">
            <span>
              Income:{" "}
              <strong className="text-[#4E7A5B]">
                +{formatCurrency(summary.income, settings.currency)}
              </strong>
            </span>
            <span>
              Expenses:{" "}
              <strong className="text-[var(--foreground)]">
                -{formatCurrency(summary.expense, settings.currency)}
              </strong>
            </span>
          </div>
        </div>
      )}

      {/* Content */}
      {!isLoaded ? (
        <Card>
          <CardContent className="p-6 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-14 animate-pulse rounded-xl bg-[var(--muted)]"
              />
            ))}
          </CardContent>
        </Card>
      ) : filteredTransactions.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--secondary)] text-[#4E7A5B]">
              <Search className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-[var(--foreground)]">
              {transactions.length === 0
                ? "No transactions yet"
                : "No matching transactions"}
            </h3>
            <p className="mt-1 max-w-sm text-sm text-[var(--muted-foreground)]">
              {transactions.length === 0
                ? "Start by adding your first expense or monthly allowance to see your ledger come to life."
                : "Try adjusting your search query, category, or date range filters."}
            </p>
            <div className="mt-5">
              {transactions.length === 0 ? (
                <Button onClick={handleOpenAdd}>
                  <Plus className="h-4 w-4" />
                  Add First Transaction
                </Button>
              ) : (
                <Button
                  variant="outline"
                  onClick={() => setFilters(INITIAL_FILTERS)}
                >
                  Reset Filters
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Desktop Table */}
          <Card className="hidden md:block overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--border)] bg-[var(--background)]/70 text-xs font-medium text-[var(--muted-foreground)]">
                  <tr>
                    <th className="px-5 py-3.5">Transaction</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Date</th>
                    <th className="px-4 py-3.5 text-right">Amount</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {filteredTransactions.map((tx) => (
                    <tr
                      key={tx.id}
                      className="transition-colors hover:bg-[var(--background)]/60"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                              tx.type === "income"
                                ? "bg-[#DCE8DC] text-[#4E7A5B]"
                                : "bg-[var(--muted)] text-[var(--foreground)]"
                            }`}
                          >
                            {tx.type === "income" ? (
                              <ArrowDownLeft className="h-4 w-4" />
                            ) : (
                              <ArrowUpRight className="h-4 w-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-[var(--foreground)] truncate max-w-[240px]">
                              {tx.title}
                            </p>
                            {tx.note && (
                              <p className="text-xs text-[var(--muted-foreground)] truncate max-w-[240px]">
                                {tx.note}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant="muted">{tx.category}</Badge>
                      </td>
                      <td className="px-4 py-3.5 text-[var(--muted-foreground)] whitespace-nowrap">
                        {formatDisplayDate(tx.date)}
                      </td>
                      <td
                        className={`px-4 py-3.5 text-right font-semibold tabular-nums whitespace-nowrap ${
                          tx.type === "income"
                            ? "text-[#4E7A5B]"
                            : "text-[var(--foreground)]"
                        }`}
                      >
                        {tx.type === "income" ? "+" : "-"}
                        {formatCurrency(tx.amount, settings.currency)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleOpenEdit(tx)}
                            aria-label={`Edit ${tx.title}`}
                          >
                            <Pencil className="h-4 w-4 text-[var(--muted-foreground)]" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeletingTx(tx)}
                            aria-label={`Delete ${tx.title}`}
                          >
                            <Trash2 className="h-4 w-4 text-[var(--destructive)]" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile Card List */}
          <div className="space-y-3 md:hidden">
            {filteredTransactions.map((tx) => (
              <Card key={tx.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          tx.type === "income"
                            ? "bg-[#DCE8DC] text-[#4E7A5B]"
                            : "bg-[var(--muted)] text-[var(--foreground)]"
                        }`}
                      >
                        {tx.type === "income" ? (
                          <ArrowDownLeft className="h-4 w-4" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-[var(--foreground)] truncate">
                          {tx.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <Badge variant="muted" className="text-[11px]">
                            {tx.category}
                          </Badge>
                          <span className="text-xs text-[var(--muted-foreground)]">
                            {formatDisplayDate(tx.date)}
                          </span>
                        </div>
                        {tx.note && (
                          <p className="mt-1.5 text-xs text-[var(--muted-foreground)]">
                            {tx.note}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p
                        className={`text-sm font-semibold tabular-nums ${
                          tx.type === "income"
                            ? "text-[#4E7A5B]"
                            : "text-[var(--foreground)]"
                        }`}
                      >
                        {tx.type === "income" ? "+" : "-"}
                        {formatCurrency(tx.amount, settings.currency)}
                      </p>
                      <div className="mt-2 flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleOpenEdit(tx)}
                          aria-label={`Edit ${tx.title}`}
                        >
                          <Pencil className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => setDeletingTx(tx)}
                          aria-label={`Delete ${tx.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-[var(--destructive)]" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      <TransactionFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        expenseCategories={expenseCategories}
        incomeCategories={incomeCategories}
        initialTransaction={editingTx}
        onSubmit={handleFormSubmit}
      />

      <DeleteTransactionDialog
        transaction={deletingTx}
        onOpenChange={(open) => {
          if (!open) setDeletingTx(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
