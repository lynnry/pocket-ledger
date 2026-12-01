export type TransactionType = "income" | "expense";

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string; // YYYY-MM-DD
  note?: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface TransactionFilters {
  search: string;
  type: "all" | TransactionType;
  category: string; // "all" or category name
  startDate: string; // YYYY-MM-DD or ""
  endDate: string; // YYYY-MM-DD or ""
  sortBy: "newest" | "oldest";
}

export const DEFAULT_EXPENSE_CATEGORIES = [
  "Food & Groceries",
  "Transportation",
  "Boarding House",
  "Education",
  "Skincare & Personal Care",
  "Entertainment",
  "Shopping",
  "Health",
  "Other",
] as const;

export const DEFAULT_INCOME_CATEGORIES = [
  "Monthly Allowance",
  "Part-time & Freelance",
  "Scholarship",
  "Gift",
  "Other Income",
] as const;
