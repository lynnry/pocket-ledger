"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  PiggyBank,
  Plus,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { CategoryBreakdownChart } from "@/components/dashboard/category-breakdown-chart";
import { ExpenseTrendChart } from "@/components/dashboard/expense-trend-chart";
import { TransactionFormDialog } from "@/components/transactions/transaction-form-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useBudgets } from "@/hooks/use-budgets";
import { useSettings } from "@/hooks/use-settings";
import { useTransactions } from "@/hooks/use-transactions";
import {
  calculateBudgetSummary,
  calculateCategoryBreakdown,
  calculateDashboardSummary,
  calculateExpenseTrend,
  getMonthTransactions,
} from "@/lib/calculations";
import {
  formatCurrency,
  formatDisplayDate,
  formatMonthYear,
  getCurrentMonthKey,
  shiftMonthKey,
} from "@/lib/utils";
import type { TransactionFormValues } from "@/lib/validation";

export function DashboardView() {
  const [selectedMonth, setSelectedMonth] = useState<string>(() =>
    getCurrentMonthKey()
  );
  const [formOpen, setFormOpen] = useState(false);

  const { transactions, isLoaded: txLoaded, addTransaction } = useTransactions();
  const { budgets, isLoaded: budgetsLoaded } = useBudgets();
  const {
    settings,
    isLoaded: settingsLoaded,
    expenseCategories,
    incomeCategories,
  } = useSettings();

  const isLoaded = txLoaded && budgetsLoaded && settingsLoaded;

  const summary = useMemo(
    () =>
      calculateDashboardSummary(transactions, budgets, settings, selectedMonth),
    [transactions, budgets, settings, selectedMonth]
  );

  const budgetSummary = useMemo(
    () =>
      calculateBudgetSummary(
        transactions,
        budgets,
        settings,
        selectedMonth,
        expenseCategories
      ),
    [transactions, budgets, settings, selectedMonth, expenseCategories]
  );

  const trendData = useMemo(
    () => calculateExpenseTrend(transactions, selectedMonth),
    [transactions, selectedMonth]
  );

  const categoryBreakdown = useMemo(
    () => calculateCategoryBreakdown(transactions, selectedMonth),
    [transactions, selectedMonth]
  );

  const recentTransactions = useMemo(() => {
    const monthTxs = getMonthTransactions(transactions, selectedMonth);
    const source = monthTxs.length > 0 ? monthTxs : transactions;
    return [...source]
      .sort((a, b) => {
        const d = b.date.localeCompare(a.date);
        return d !== 0 ? d : b.createdAt.localeCompare(a.createdAt);
      })
      .slice(0, 5);
  }, [transactions, selectedMonth]);

  const topBudgetCategories = useMemo(() => {
    return budgetSummary.categories
      .filter((c) => c.budget > 0 || c.spent > 0)
      .slice(0, 5);
  }, [budgetSummary.categories]);

  const handleAddTransaction = (values: TransactionFormValues) => {
    addTransaction(values);
    toast.success("Transaction added");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
              Overview
            </h1>
            <Badge variant="default" className="font-medium">
              {formatMonthYear(selectedMonth)}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Your calm, mindful snapshot of monthly cashflow and spending.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center rounded-xl border border-[var(--border)] bg-[var(--card)] p-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setSelectedMonth((m) => shiftMonthKey(m, -1))}
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="px-2.5 text-xs font-medium text-[var(--foreground)] min-w-[110px] text-center">
              {formatMonthYear(selectedMonth)}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setSelectedMonth((m) => shiftMonthKey(m, 1))}
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <Button onClick={() => setFormOpen(true)} className="flex-1 sm:flex-none">
            <Plus className="h-4 w-4" />
            Add Transaction
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      {!isLoaded ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <Card key={i}>
              <CardContent className="p-5">
                <div className="h-16 animate-pulse rounded-xl bg-[var(--muted)]" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[var(--muted-foreground)]">
                  Monthly Income
                </p>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#DCE8DC] text-[#4E7A5B]">
                  <TrendingUp className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-xl font-semibold tracking-tight text-[var(--foreground)] tabular-nums">
                {formatCurrency(summary.monthlyIncome, settings.currency)}
              </p>
              <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">
                {summary.isUsingAllowanceFallback
                  ? "From monthly allowance"
                  : "Recorded this month"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[var(--muted-foreground)]">
                  Monthly Expenses
                </p>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--muted)] text-[var(--foreground)]">
                  <TrendingDown className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-xl font-semibold tracking-tight text-[var(--foreground)] tabular-nums">
                {formatCurrency(summary.monthlyExpenses, settings.currency)}
              </p>
              <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">
                Total spent this month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[var(--muted-foreground)]">
                  Remaining Balance
                </p>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--secondary)] text-[#4E7A5B]">
                  <Wallet className="h-4 w-4" />
                </div>
              </div>
              <p
                className={`mt-3 text-xl font-semibold tracking-tight tabular-nums ${
                  summary.remainingBalance < 0
                    ? "text-[var(--destructive)]"
                    : "text-[var(--foreground)]"
                }`}
              >
                {formatCurrency(summary.remainingBalance, settings.currency)}
              </p>
              <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">
                Income minus expenses
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[var(--muted-foreground)]">
                  Total Savings
                </p>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#DCE8DC] text-[#4E7A5B]">
                  <PiggyBank className="h-4 w-4" />
                </div>
              </div>
              <p
                className={`mt-3 text-xl font-semibold tracking-tight tabular-nums ${
                  summary.totalSavings < 0
                    ? "text-[var(--destructive)]"
                    : "text-[#4E7A5B]"
                }`}
              >
                {formatCurrency(summary.totalSavings, settings.currency)}
              </p>
              <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">
                Cumulative net balance
              </p>
            </CardContent>
          </Card>

          <Card className="sm:col-span-2 lg:col-span-1">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[var(--muted-foreground)]">
                  Budget Usage
                </p>
                <Badge
                  variant={
                    summary.budgetStatus === "exceeded"
                      ? "destructive"
                      : summary.budgetStatus === "warning"
                        ? "warning"
                        : "success"
                  }
                >
                  {summary.monthlyBudget > 0
                    ? `${summary.budgetUsagePercent}%`
                    : "Unset"}
                </Badge>
              </div>
              <p className="mt-3 text-xl font-semibold tracking-tight text-[var(--foreground)] tabular-nums">
                {summary.monthlyBudget > 0
                  ? formatCurrency(summary.monthlyBudget, settings.currency)
                  : "No budget"}
              </p>
              <Progress
                value={Math.min(100, summary.budgetUsagePercent)}
                className="mt-2.5 h-2"
                indicatorClassName={
                  summary.budgetStatus === "exceeded"
                    ? "bg-[var(--destructive)]"
                    : summary.budgetStatus === "warning"
                      ? "bg-[var(--warning)]"
                      : "bg-[var(--primary)]"
                }
              />
            </CardContent>
          </Card>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="pb-3">
            <CardTitle>Expense Trend</CardTitle>
            <CardDescription>
              Daily spending pattern for {formatMonthYear(selectedMonth)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ExpenseTrendChart data={trendData} currency={settings.currency} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="pb-3">
            <CardTitle>Category Breakdown</CardTitle>
            <CardDescription>
              Where your expenses are concentrated
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CategoryBreakdownChart
              data={categoryBreakdown}
              currency={settings.currency}
            />
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: Recent Transactions & Budget Overview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Transactions */}
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>
                Latest activity in {formatMonthYear(selectedMonth)}
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/transactions">
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {recentTransactions.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--background)]/50 py-10 px-4 text-center">
                <p className="text-sm font-medium text-[var(--foreground)]">
                  No transactions recorded yet
                </p>
                <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                  Click &ldquo;Add Transaction&rdquo; to log your first expense or income.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {recentTransactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                  >
                    <div className="flex items-center gap-3 min-w-0">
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
                        <p className="text-sm font-medium text-[var(--foreground)] truncate">
                          {tx.title}
                        </p>
                        <p className="text-xs text-[var(--muted-foreground)] truncate">
                          {tx.category} &middot; {formatDisplayDate(tx.date)}
                        </p>
                      </div>
                    </div>
                    <p
                      className={`shrink-0 text-sm font-semibold tabular-nums ${
                        tx.type === "income"
                          ? "text-[#4E7A5B]"
                          : "text-[var(--foreground)]"
                      }`}
                    >
                      {tx.type === "income" ? "+" : "-"}
                      {formatCurrency(tx.amount, settings.currency)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Budget Overview */}
        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle>Budget Overview</CardTitle>
              <CardDescription>Category limits &amp; progress</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/budgets">
                Manage
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {topBudgetCategories.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--background)]/50 py-10 px-4 text-center">
                <p className="text-sm font-medium text-[var(--foreground)]">
                  No category budgets or spending yet
                </p>
                <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                  Set category limits on the Budgets page to track your goals.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {topBudgetCategories.map((item) => {
                  const barValue =
                    item.budget > 0 ? Math.min(100, item.percentage) : 0;
                  return (
                    <div key={item.category} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-[var(--foreground)] truncate">
                          {item.category}
                        </span>
                        <span className="text-[var(--muted-foreground)] tabular-nums shrink-0">
                          {formatCurrency(item.spent, settings.currency)}
                          {item.budget > 0 && (
                            <> / {formatCurrency(item.budget, settings.currency)}</>
                          )}
                        </span>
                      </div>
                      <Progress
                        value={barValue}
                        className="h-2"
                        indicatorClassName={
                          item.status === "exceeded"
                            ? "bg-[var(--destructive)]"
                            : item.status === "warning"
                              ? "bg-[var(--warning)]"
                              : "bg-[var(--primary)]"
                        }
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <TransactionFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        expenseCategories={expenseCategories}
        incomeCategories={incomeCategories}
        onSubmit={handleAddTransaction}
      />
    </div>
  );
}
