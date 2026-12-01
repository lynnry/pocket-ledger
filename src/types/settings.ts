export type CurrencyCode = "IDR" | "USD" | "SGD" | "MYR";

export interface UserSettings {
  monthlyAllowance: number;
  defaultMonthlyBudget: number;
  currency: CurrencyCode;
  customCategories: string[];
  incomeCategories: string[];
}

export const DEFAULT_SETTINGS: UserSettings = {
  monthlyAllowance: 2500000,
  defaultMonthlyBudget: 2000000,
  currency: "IDR",
  customCategories: [],
  incomeCategories: [],
};
