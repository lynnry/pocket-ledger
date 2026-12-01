"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  OctagonAlert,
  Pencil,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { BudgetVsActualChart } from "@/components/budgets/budget-vs-actual-chart";
import { WeeklySpendingChart } from "@/components/budgets/weekly-spending-chart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useBudgets } from "@/hooks/use-budgets";
import { useSettings } from "@/hooks/use-settings";
import { useTransactions } from "@/hooks/use-transactions";
import {
  calculateBudgetSummary,
  calculateBudgetVsActual,
  calculateWeeklySpending,
} from "@/lib/calculations";
import {
  formatCurrency,
  formatMonthYear,
  getCurrentMonthKey,
  shiftMonthKey,
} from "@/lib/utils";

export function BudgetsView() {
  const [selectedMonth, setSelectedMonth] = useState<string>(() =>
    getCurrentMonthKey()
  );
  const [editingTotal, setEditingTotal] = useState(false);
  const [totalInput, setTotalInput] = useState("");
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [categoryInput, setCategoryInput] = useState("");

  const { transactions, isLoaded: txLoaded } = useTransactions();
  const {
    budgets,
    isLoaded: budgetsLoaded,
    setTotalMonthlyBudget,
    setCategoryBudget,
  } = useBudgets();
  const { settings, isLoaded: settingsLoaded, expenseCategories } =
    useSettings();

  const isLoaded = txLoaded && budgetsLoaded && settingsLoaded;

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

  const weeklySpending = useMemo(
    () => calculateWeeklySpending(transactions, selectedMonth),
    [transactions, selectedMonth]
  );

  const budgetVsActual = useMemo(
    () => calculateBudgetVsActual(budgetSummary),
    [budgetSummary]
  );

  const handleStartEditTotal = () => {
    setTotalInput(String(budgetSummary.totalBudget));
    setEditingTotal(true);
  };

  const handleSaveTotal = () => {
    const parsed = Number(totalInput);
    if (Number.isNaN(parsed) || parsed < 0) {
      toast.error("Please enter a valid non-negative budget amount.");
      return;
    }
    setTotalMonthlyBudget(
      selectedMonth,
      parsed,
      settings.defaultMonthlyBudget
    );
    setEditingTotal(false);
    toast.success(`Monthly budget updated for ${formatMonthYear(selectedMonth)}`);
  };

  const handleStartEditCategory = (category: string, currentBudget: number) => {
    setEditingCategory(category);
    setCategoryInput(currentBudget > 0 ? String(currentBudget) : "");
  };

  const handleSaveCategory = (category: string) => {
    const parsed = categoryInput.trim() === "" ? 0 : Number(categoryInput);
    if (Number.isNaN(parsed) || parsed < 0) {
      toast.error("Please enter a valid non-negative amount.");
      return;
    }
    setCategoryBudget(
      selectedMonth,
      category,
      parsed,
      budgetSummary.totalBudget
    );
    setEditingCategory(null);
    toast.success(
      parsed > 0
        ? `Budget saved for ${category}`
        : `Budget cleared for ${category}`
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
            Budgets &amp; Analytics
          </h1>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Set monthly and category spending limits and monitor your progress.
          </p>
        </div>

        <div className="inline-flex items-center self-start rounded-xl border border-[var(--border)] bg-[var(--card)] p-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setSelectedMonth((m) => shiftMonthKey(m, -1))}
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="px-3 text-xs font-medium text-[var(--foreground)] min-w-[118px] text-center">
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
      </div>

      {/* Warning / Exceeded Alert Banners */}
      {isLoaded && budgetSummary.status === "exceeded" && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-[#E5B8B8] bg-[#FBF2F2] p-4 text-[#8F3A3A]"
        >
          <OctagonAlert className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold">Monthly budget exceeded</p>
            <p className="mt-0.5 text-xs leading-relaxed">
              You have spent{" "}
              <strong className="tabular-nums">
                {formatCurrency(
                  Math.abs(budgetSummary.remaining),
                  settings.currency
                )}
              </strong>{" "}
              over your {formatMonthYear(selectedMonth)} budget (
              {budgetSummary.percentage}% used).
            </p>
          </div>
        </div>
      )}

      {isLoaded && budgetSummary.status === "warning" && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-[#EAD4B0] bg-[#FCF7EE] p-4 text-[#8F5B24]"
        >
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold">Approaching monthly budget limit</p>
            <p className="mt-0.5 text-xs leading-relaxed">
              You have used{" "}
              <strong className="tabular-nums">{budgetSummary.percentage}%</strong>{" "}
              of your {formatMonthYear(selectedMonth)} budget.{" "}
              <strong className="tabular-nums">
                {formatCurrency(budgetSummary.remaining, settings.currency)}
              </strong>{" "}
              remaining.
            </p>
          </div>
        </div>
      )}

      {/* Total Monthly Budget Card */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-4">
          <div>
            <CardTitle>Total Monthly Budget</CardTitle>
            <CardDescription>
              Overall spending cap for {formatMonthYear(selectedMonth)}
            </CardDescription>
          </div>

          {!editingTotal ? (
            <Button
              variant="outline"
              size="sm"
              onClick={handleStartEditTotal}
              className="self-start sm:self-auto"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Total Budget
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <Input
                type="number"
                min="0"
                step="any"
                value={totalInput}
                onChange={(e) => setTotalInput(e.target.value)}
                className="h-9 w-40 tabular-nums"
                aria-label="Total monthly budget amount"
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSaveTotal();
                  if (e.key === "Escape") setEditingTotal(false);
                }}
              />
              <Button size="icon" className="h-9 w-9" onClick={handleSaveTotal} aria-label="Save total budget">
                <Check className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9"
                onClick={() => setEditingTotal(false)}
                aria-label="Cancel editing total budget"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}
        </CardHeader>

        <CardContent className="space-y-4">
          {!isLoaded ? (
            <div className="h-20 animate-pulse rounded-xl bg-[var(--muted)]" />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl bg-[var(--background)] p-4">
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Total Budget
                  </p>
                  <p className="mt-1 text-lg font-semibold text-[var(--foreground)] tabular-nums">
                    {formatCurrency(budgetSummary.totalBudget, settings.currency)}
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--background)] p-4">
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Total Spent
                  </p>
                  <p className="mt-1 text-lg font-semibold text-[var(--foreground)] tabular-nums">
                    {formatCurrency(budgetSummary.totalSpent, settings.currency)}
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--background)] p-4">
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Remaining
                  </p>
                  <p
                    className={`mt-1 text-lg font-semibold tabular-nums ${
                      budgetSummary.remaining < 0
                        ? "text-[var(--destructive)]"
                        : "text-[#4E7A5B]"
                    }`}
                  >
                    {formatCurrency(budgetSummary.remaining, settings.currency)}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--muted-foreground)]">
                    Budget utilization
                  </span>
                  <span className="font-semibold text-[var(--foreground)] tabular-nums">
                    {budgetSummary.totalBudget > 0
                      ? `${budgetSummary.percentage}%`
                      : "No budget set"}
                  </span>
                </div>
                <Progress
                  value={Math.min(100, budgetSummary.percentage)}
                  className="h-3"
                  indicatorClassName={
                    budgetSummary.status === "exceeded"
                      ? "bg-[var(--destructive)]"
                      : budgetSummary.status === "warning"
                        ? "bg-[var(--warning)]"
                        : "bg-[var(--primary)]"
                  }
                />
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Weekly Spending Overview</CardTitle>
            <CardDescription>
              Week-by-week expenses in {formatMonthYear(selectedMonth)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <WeeklySpendingChart
              data={weeklySpending}
              currency={settings.currency}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Budget vs Actual Spending</CardTitle>
            <CardDescription>
              Compare planned category limits against actual expenses
            </CardDescription>
          </CardHeader>
          <CardContent>
            <BudgetVsActualChart
              data={budgetVsActual}
              currency={settings.currency}
            />
          </CardContent>
        </Card>
      </div>

      {/* Category Budgets List */}
      <Card>
        <CardHeader>
          <CardTitle>Category Budgets</CardTitle>
          <CardDescription>
            Set individual spending limits for each expense category. You&apos;ll
            see a warning at 80% and an alert if exceeded.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="divide-y divide-[var(--border)]">
            {budgetSummary.categories.map((item) => {
              const isEditingThis = editingCategory === item.category;

              return (
                <div
                  key={item.category}
                  className="py-4 first:pt-1 last:pb-1 space-y-2.5"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-[var(--foreground)]">
                        {item.category}
                      </span>
                      {item.status === "exceeded" && (
                        <Badge variant="destructive">
                          Exceeded ({item.percentage}%)
                        </Badge>
                      )}
                      {item.status === "warning" && (
                        <Badge variant="warning">
                          Warning ({item.percentage}%)
                        </Badge>
                      )}
                      {item.status === "safe" && item.budget > 0 && (
                        <Badge variant="success">{item.percentage}% used</Badge>
                      )}
                    </div>

                    {isEditingThis ? (
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          min="0"
                          step="any"
                          placeholder="0"
                          value={categoryInput}
                          onChange={(e) => setCategoryInput(e.target.value)}
                          className="h-8 w-36 text-xs tabular-nums"
                          aria-label={`Budget for ${item.category}`}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              handleSaveCategory(item.category);
                            }
                            if (e.key === "Escape") {
                              setEditingCategory(null);
                            }
                          }}
                        />
                        <Button
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleSaveCategory(item.category)}
                          aria-label={`Save ${item.category} budget`}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => setEditingCategory(null)}
                          aria-label="Cancel"
                        >
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between sm:justify-end gap-3">
                        <div className="text-xs text-[var(--muted-foreground)] tabular-nums">
                          <span className="font-semibold text-[var(--foreground)]">
                            {formatCurrency(item.spent, settings.currency)}
                          </span>{" "}
                          {item.budget > 0 ? (
                            <>
                              of{" "}
                              {formatCurrency(item.budget, settings.currency)}
                            </>
                          ) : (
                            <span>spent (no limit)</span>
                          )}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 text-xs"
                          onClick={() =>
                            handleStartEditCategory(item.category, item.budget)
                          }
                        >
                          {item.budget > 0 ? "Edit" : "Set Limit"}
                        </Button>
                      </div>
                    )}
                  </div>

                  {item.budget > 0 && (
                    <div className="space-y-1">
                      <Progress
                        value={Math.min(100, item.percentage)}
                        className="h-2"
                        indicatorClassName={
                          item.status === "exceeded"
                            ? "bg-[var(--destructive)]"
                            : item.status === "warning"
                              ? "bg-[var(--warning)]"
                              : "bg-[var(--primary)]"
                        }
                      />
                      <p className="text-[11px] text-[var(--muted-foreground)] tabular-nums">
                        {item.remaining >= 0
                          ? `${formatCurrency(item.remaining, settings.currency)} remaining`
                          : `${formatCurrency(Math.abs(item.remaining), settings.currency)} over budget`}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
