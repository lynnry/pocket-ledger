export interface MonthlyBudget {
  monthKey: string; // YYYY-MM
  totalBudget: number;
  categoryBudgets: Record<string, number>;
}

export type BudgetStatus = "safe" | "warning" | "exceeded" | "unset";

export interface CategoryBudgetProgress {
  category: string;
  budget: number;
  spent: number;
  remaining: number;
  percentage: number;
  status: BudgetStatus;
}

export interface MonthlyBudgetSummary {
  monthKey: string;
  totalBudget: number;
  totalSpent: number;
  remaining: number;
  percentage: number;
  status: BudgetStatus;
  categories: CategoryBudgetProgress[];
}
