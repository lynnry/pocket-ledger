import type {
  BudgetStatus,
  CategoryBudgetProgress,
  MonthlyBudget,
  MonthlyBudgetSummary,
} from "@/types/budget";
import type { UserSettings } from "@/types/settings";
import type { Transaction } from "@/types/transaction";

export interface DashboardSummary {
  monthKey: string;
  monthlyIncome: number;
  isUsingAllowanceFallback: boolean;
  monthlyExpenses: number;
  remainingBalance: number;
  totalSavings: number;
  monthlyBudget: number;
  budgetUsagePercent: number;
  budgetStatus: BudgetStatus;
}

export interface DailyTrendPoint {
  day: string;
  date: string;
  expense: number;
  income: number;
  cumulativeExpense: number;
}

export interface WeeklySpendingPoint {
  week: string;
  expense: number;
  income: number;
}

export interface CategoryBreakdownPoint {
  category: string;
  amount: number;
  percentage: number;
}

export interface BudgetVsActualPoint {
  category: string;
  budget: number;
  actual: number;
}

export function getBudgetStatus(spent: number, budget: number): BudgetStatus {
  if (budget <= 0) return "unset";
  const ratio = spent / budget;
  if (ratio > 1) return "exceeded";
  if (ratio >= 0.8) return "warning";
  return "safe";
}

export function getMonthTransactions(
  transactions: Transaction[],
  monthKey: string
): Transaction[] {
  return transactions.filter((tx) => tx.date.startsWith(monthKey));
}

export function calculateDashboardSummary(
  transactions: Transaction[],
  budgets: Record<string, MonthlyBudget>,
  settings: UserSettings,
  monthKey: string
): DashboardSummary {
  const monthTxs = getMonthTransactions(transactions, monthKey);

  const recordedMonthlyIncome = monthTxs
    .filter((tx) => tx.type === "income")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const isUsingAllowanceFallback =
    recordedMonthlyIncome === 0 && settings.monthlyAllowance > 0;

  const monthlyIncome = isUsingAllowanceFallback
    ? settings.monthlyAllowance
    : recordedMonthlyIncome;

  const monthlyExpenses = monthTxs
    .filter((tx) => tx.type === "expense")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const remainingBalance = monthlyIncome - monthlyExpenses;

  const allTimeIncome = transactions
    .filter((tx) => tx.type === "income")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const allTimeExpenses = transactions
    .filter((tx) => tx.type === "expense")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalSavings =
    allTimeIncome > 0
      ? allTimeIncome - allTimeExpenses
      : settings.monthlyAllowance > 0
        ? settings.monthlyAllowance - allTimeExpenses
        : 0;

  const monthBudgetRecord = budgets[monthKey];
  const monthlyBudget =
    monthBudgetRecord?.totalBudget ?? settings.defaultMonthlyBudget;

  const budgetUsagePercent =
    monthlyBudget > 0
      ? Math.round((monthlyExpenses / monthlyBudget) * 100)
      : 0;

  const budgetStatus = getBudgetStatus(monthlyExpenses, monthlyBudget);

  return {
    monthKey,
    monthlyIncome,
    isUsingAllowanceFallback,
    monthlyExpenses,
    remainingBalance,
    totalSavings,
    monthlyBudget,
    budgetUsagePercent,
    budgetStatus,
  };
}

export function calculateBudgetSummary(
  transactions: Transaction[],
  budgets: Record<string, MonthlyBudget>,
  settings: UserSettings,
  monthKey: string,
  allCategories: string[]
): MonthlyBudgetSummary {
  const monthTxs = getMonthTransactions(transactions, monthKey);
  const expenseTxs = monthTxs.filter((tx) => tx.type === "expense");

  const spentByCategory: Record<string, number> = {};
  for (const tx of expenseTxs) {
    spentByCategory[tx.category] =
      (spentByCategory[tx.category] ?? 0) + tx.amount;
  }

  const totalSpent = expenseTxs.reduce((sum, tx) => sum + tx.amount, 0);
  const monthBudget = budgets[monthKey];
  const totalBudget =
    monthBudget?.totalBudget ?? settings.defaultMonthlyBudget;
  const categoryBudgets = monthBudget?.categoryBudgets ?? {};

  const categorySet = new Set<string>([
    ...allCategories,
    ...Object.keys(categoryBudgets),
    ...Object.keys(spentByCategory),
  ]);

  const categories: CategoryBudgetProgress[] = Array.from(categorySet).map(
    (category) => {
      const budget = categoryBudgets[category] ?? 0;
      const spent = spentByCategory[category] ?? 0;
      const remaining = budget - spent;
      const percentage =
        budget > 0 ? Math.round((spent / budget) * 100) : 0;
      const status = getBudgetStatus(spent, budget);

      return {
        category,
        budget,
        spent,
        remaining,
        percentage,
        status,
      };
    }
  );

  // Sort: exceeded/warning first, then configured budgets, then by spent desc
  categories.sort((a, b) => {
    const score = (item: CategoryBudgetProgress) => {
      if (item.status === "exceeded") return 4;
      if (item.status === "warning") return 3;
      if (item.budget > 0) return 2;
      if (item.spent > 0) return 1;
      return 0;
    };
    const diff = score(b) - score(a);
    if (diff !== 0) return diff;
    return b.spent - a.spent;
  });

  const percentage =
    totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  return {
    monthKey,
    totalBudget,
    totalSpent,
    remaining: totalBudget - totalSpent,
    percentage,
    status: getBudgetStatus(totalSpent, totalBudget),
    categories,
  };
}

export function calculateExpenseTrend(
  transactions: Transaction[],
  monthKey: string
): DailyTrendPoint[] {
  const monthTxs = getMonthTransactions(transactions, monthKey);
  if (monthTxs.length === 0) return [];

  const [yearStr, monthStr] = monthKey.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const daysInMonth = new Date(year, month, 0).getDate();

  const dailyMap: Record<string, { expense: number; income: number }> = {};
  for (const tx of monthTxs) {
    if (!dailyMap[tx.date]) {
      dailyMap[tx.date] = { expense: 0, income: 0 };
    }
    if (tx.type === "expense") {
      dailyMap[tx.date].expense += tx.amount;
    } else {
      dailyMap[tx.date].income += tx.amount;
    }
  }

  const points: DailyTrendPoint[] = [];
  let cumulativeExpense = 0;

  for (let d = 1; d <= daysInMonth; d++) {
    const dayStr = String(d).padStart(2, "0");
    const date = `${monthKey}-${dayStr}`;
    const entry = dailyMap[date] ?? { expense: 0, income: 0 };
    cumulativeExpense += entry.expense;

    points.push({
      day: String(d),
      date,
      expense: entry.expense,
      income: entry.income,
      cumulativeExpense,
    });
  }

  return points;
}

export function calculateWeeklySpending(
  transactions: Transaction[],
  monthKey: string
): WeeklySpendingPoint[] {
  const monthTxs = getMonthTransactions(transactions, monthKey);
  if (monthTxs.length === 0) return [];

  const weeks: WeeklySpendingPoint[] = [
    { week: "Week 1", expense: 0, income: 0 },
    { week: "Week 2", expense: 0, income: 0 },
    { week: "Week 3", expense: 0, income: 0 },
    { week: "Week 4", expense: 0, income: 0 },
    { week: "Week 5", expense: 0, income: 0 },
  ];

  for (const tx of monthTxs) {
    const day = Number(tx.date.split("-")[2]);
    const weekIndex = Math.min(4, Math.floor((day - 1) / 7));
    if (tx.type === "expense") {
      weeks[weekIndex].expense += tx.amount;
    } else {
      weeks[weekIndex].income += tx.amount;
    }
  }

  // Only include Week 5 if there are transactions in it
  if (weeks[4].expense === 0 && weeks[4].income === 0) {
    return weeks.slice(0, 4);
  }
  return weeks;
}

export function calculateCategoryBreakdown(
  transactions: Transaction[],
  monthKey: string
): CategoryBreakdownPoint[] {
  const expenseTxs = getMonthTransactions(transactions, monthKey).filter(
    (tx) => tx.type === "expense"
  );

  const total = expenseTxs.reduce((sum, tx) => sum + tx.amount, 0);
  if (total === 0) return [];

  const totals: Record<string, number> = {};
  for (const tx of expenseTxs) {
    totals[tx.category] = (totals[tx.category] ?? 0) + tx.amount;
  }

  return Object.entries(totals)
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: Math.round((amount / total) * 100),
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function calculateBudgetVsActual(
  summary: MonthlyBudgetSummary
): BudgetVsActualPoint[] {
  return summary.categories
    .filter((item) => item.budget > 0 || item.spent > 0)
    .slice(0, 8)
    .map((item) => ({
      category:
        item.category.length > 14
          ? `${item.category.slice(0, 12)}…`
          : item.category,
      budget: item.budget,
      actual: item.spent,
    }));
}
