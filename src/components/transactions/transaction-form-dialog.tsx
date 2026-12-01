"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn, getTodayDateString } from "@/lib/utils";
import {
  transactionFormSchema,
  type TransactionFormValues,
} from "@/lib/validation";
import type { Transaction } from "@/types/transaction";

interface TransactionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  expenseCategories: string[];
  incomeCategories: string[];
  initialTransaction?: Transaction | null;
  onSubmit: (values: TransactionFormValues) => void;
}

export function TransactionFormDialog({
  open,
  onOpenChange,
  expenseCategories,
  incomeCategories,
  initialTransaction,
  onSubmit,
}: TransactionFormDialogProps) {
  const isEditing = Boolean(initialTransaction);

  const form = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: {
      title: "",
      amount: 0,
      type: "expense",
      category: expenseCategories[0] ?? "Food & Groceries",
      date: "",
      note: "",
    },
  });

  const watchedType = form.watch("type");
  const watchedCategory = form.watch("category");
  const activeCategories =
    watchedType === "income" ? incomeCategories : expenseCategories;

  useEffect(() => {
    if (!open) return;
    if (initialTransaction) {
      form.reset({
        title: initialTransaction.title,
        amount: initialTransaction.amount,
        type: initialTransaction.type,
        category: initialTransaction.category,
        date: initialTransaction.date,
        note: initialTransaction.note ?? "",
      });
    } else {
      form.reset({
        title: "",
        amount: undefined as unknown as number,
        type: "expense",
        category: expenseCategories[0] ?? "Food & Groceries",
        date: getTodayDateString(),
        note: "",
      });
    }
  }, [open, initialTransaction, expenseCategories, form]);

  const handleTypeChange = (nextType: "income" | "expense") => {
    form.setValue("type", nextType, { shouldValidate: true });
    const list = nextType === "income" ? incomeCategories : expenseCategories;
    if (!list.includes(form.getValues("category"))) {
      form.setValue("category", list[0] ?? "Other", { shouldValidate: true });
    }
  };

  const handleFormSubmit = form.handleSubmit((values) => {
    onSubmit(values);
    onOpenChange(false);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Transaction" : "Add Transaction"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the details of your transaction below."
              : "Record an expense or income entry to keep your ledger up to date."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleFormSubmit} className="space-y-4 mt-1">
          {/* Type Switcher */}
          <div className="space-y-1.5">
            <Label>Transaction Type</Label>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-[var(--muted)] p-1">
              <button
                type="button"
                onClick={() => handleTypeChange("expense")}
                className={cn(
                  "rounded-lg py-2 text-sm font-medium transition-colors cursor-pointer",
                  watchedType === "expense"
                    ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                )}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange("income")}
                className={cn(
                  "rounded-lg py-2 text-sm font-medium transition-colors cursor-pointer",
                  watchedType === "income"
                    ? "bg-[var(--card)] text-[#4E7A5B] shadow-xs"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                )}
              >
                Income
              </button>
            </div>
          </div>

          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="tx-title">Title</Label>
            <Input
              id="tx-title"
              placeholder={
                watchedType === "expense"
                  ? "e.g., Warteg lunch, Gojek to campus"
                  : "e.g., Monthly allowance, Freelance design"
              }
              {...form.register("title")}
            />
            {form.formState.errors.title && (
              <p className="text-xs text-[var(--destructive)]">
                {form.formState.errors.title.message}
              </p>
            )}
          </div>

          {/* Amount & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <Label htmlFor="tx-amount">Amount</Label>
              <Input
                id="tx-amount"
                type="number"
                inputMode="numeric"
                min="1"
                step="any"
                placeholder="25000"
                {...form.register("amount", { valueAsNumber: true })}
              />
              {form.formState.errors.amount && (
                <p className="text-xs text-[var(--destructive)]">
                  {form.formState.errors.amount.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tx-date">Date</Label>
              <Input id="tx-date" type="date" {...form.register("date")} />
              {form.formState.errors.date && (
                <p className="text-xs text-[var(--destructive)]">
                  {form.formState.errors.date.message}
                </p>
              )}
            </div>
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <Label htmlFor="tx-category">Category</Label>
            <Select
              value={watchedCategory}
              onValueChange={(val) =>
                form.setValue("category", val, { shouldValidate: true })
              }
            >
              <SelectTrigger id="tx-category">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {activeCategories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.category && (
              <p className="text-xs text-[var(--destructive)]">
                {form.formState.errors.category.message}
              </p>
            )}
          </div>

          {/* Note */}
          <div className="space-y-1.5">
            <Label htmlFor="tx-note">
              Note <span className="text-[var(--muted-foreground)] font-normal">(optional)</span>
            </Label>
            <Textarea
              id="tx-note"
              rows={2}
              placeholder="Add any extra context..."
              {...form.register("note")}
            />
            {form.formState.errors.note && (
              <p className="text-xs text-[var(--destructive)]">
                {form.formState.errors.note.message}
              </p>
            )}
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              {isEditing ? "Save Changes" : "Add Transaction"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
