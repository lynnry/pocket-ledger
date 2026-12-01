import { z } from "zod";

export const transactionFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(100, "Title must be 100 characters or fewer"),
  amount: z
    .number({ message: "Enter a valid amount" })
    .positive("Amount must be greater than 0")
    .max(1_000_000_000, "Amount is too large"),
  type: z.enum(["income", "expense"]),
  category: z.string().trim().min(1, "Category is required"),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a valid date"),
  note: z.string().trim().max(300, "Note must be 300 characters or fewer").optional(),
});

export type TransactionFormValues = z.infer<typeof transactionFormSchema>;

export const settingsFormSchema = z.object({
  monthlyAllowance: z
    .number({ message: "Enter a valid allowance" })
    .min(0, "Allowance cannot be negative")
    .max(1_000_000_000, "Amount is too large"),
  defaultMonthlyBudget: z
    .number({ message: "Enter a valid budget" })
    .min(0, "Budget cannot be negative")
    .max(1_000_000_000, "Amount is too large"),
  currency: z.enum(["IDR", "USD", "SGD", "MYR"]),
});

export type SettingsFormValues = z.infer<typeof settingsFormSchema>;

export const categoryNameSchema = z
  .string()
  .trim()
  .min(2, "Category name must be at least 2 characters")
  .max(40, "Category name must be 40 characters or fewer");

export const storedTransactionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  amount: z.number().positive(),
  type: z.enum(["income", "expense"]),
  category: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  note: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const monthlyBudgetSchema = z.object({
  monthKey: z.string().regex(/^\d{4}-\d{2}$/),
  totalBudget: z.number().min(0),
  categoryBudgets: z.record(z.string(), z.number().min(0)),
});

export const userSettingsSchema = z.object({
  monthlyAllowance: z.number().min(0),
  defaultMonthlyBudget: z.number().min(0),
  currency: z.enum(["IDR", "USD", "SGD", "MYR"]),
  customCategories: z.array(z.string()),
  incomeCategories: z.array(z.string()).default([]),
});

export const backupDataSchema = z.object({
  version: z.number().int().positive(),
  exportedAt: z.string(),
  transactions: z.array(storedTransactionSchema),
  budgets: z.record(z.string(), monthlyBudgetSchema),
  settings: userSettingsSchema,
});

export type BackupData = z.infer<typeof backupDataSchema>;
