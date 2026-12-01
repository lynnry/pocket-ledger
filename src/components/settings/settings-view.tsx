"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Download,
  FileJson,
  FileSpreadsheet,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useBudgets } from "@/hooks/use-budgets";
import { useSettings } from "@/hooks/use-settings";
import { useTransactions } from "@/hooks/use-transactions";
import {
  createBackupPayload,
  exportTransactionsToCsv,
  parseBackupJson,
  resetAllAppData,
  restoreBackupData,
} from "@/lib/storage";
import { getTodayDateString } from "@/lib/utils";
import {
  categoryNameSchema,
  settingsFormSchema,
  type BackupData,
  type SettingsFormValues,
} from "@/lib/validation";
import type { CurrencyCode } from "@/types/settings";
import { DEFAULT_EXPENSE_CATEGORIES } from "@/types/transaction";

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function SettingsView() {
  const { transactions, refreshTransactions } = useTransactions();
  const { refreshBudgets } = useBudgets();
  const {
    settings,
    isLoaded,
    updateSettings,
    addCustomCategory,
    removeCustomCategory,
    refreshSettings,
  } = useSettings();

  const [newCategory, setNewCategory] = useState("");
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [pendingBackup, setPendingBackup] = useState<BackupData | null>(null);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: {
      monthlyAllowance: settings.monthlyAllowance,
      defaultMonthlyBudget: settings.defaultMonthlyBudget,
      currency: settings.currency,
    },
  });

  useEffect(() => {
    if (!isLoaded) return;
    form.reset({
      monthlyAllowance: settings.monthlyAllowance,
      defaultMonthlyBudget: settings.defaultMonthlyBudget,
      currency: settings.currency,
    });
  }, [isLoaded, settings, form]);

  const handleSavePreferences = form.handleSubmit((values) => {
    updateSettings(values);
    toast.success("Preferences saved");
  });

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const result = categoryNameSchema.safeParse(newCategory);
    if (!result.success) {
      setCategoryError(result.error.issues[0]?.message ?? "Invalid category");
      return;
    }

    const added = addCustomCategory(result.data);
    if (!added) {
      setCategoryError("This category already exists");
      return;
    }

    setNewCategory("");
    setCategoryError(null);
    toast.success(`Added category "${result.data}"`);
  };

  const handleExportCsv = () => {
    if (transactions.length === 0) {
      toast.error("No transactions to export");
      return;
    }
    const csv = exportTransactionsToCsv(transactions);
    downloadFile(
      csv,
      `pocketledger-transactions-${getTodayDateString()}.csv`,
      "text/csv;charset=utf-8;"
    );
    toast.success("CSV exported");
  };

  const handleExportJson = () => {
    const payload = createBackupPayload();
    downloadFile(
      JSON.stringify(payload, null, 2),
      `pocketledger-backup-${getTodayDateString()}.json`,
      "application/json"
    );
    toast.success("JSON backup exported");
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    try {
      const text = await file.text();
      const result = parseBackupJson(text);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setPendingBackup(result.data);
    } catch {
      toast.error("Could not read the selected file.");
    }
  };

  const handleConfirmImport = () => {
    if (!pendingBackup) return;
    restoreBackupData(pendingBackup);
    refreshTransactions();
    refreshBudgets();
    refreshSettings();
    setPendingBackup(null);
    toast.success("Backup restored successfully");
  };

  const handleConfirmReset = () => {
    resetAllAppData();
    refreshTransactions();
    refreshBudgets();
    refreshSettings();
    setResetDialogOpen(false);
    toast.success("All application data has been reset");
  };

  const watchedCurrency = form.watch("currency");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
          Settings
        </h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Configure your monthly allowance, categories, and data backups.
        </p>
      </div>

      {/* Financial Preferences */}
      <Card>
        <CardHeader>
          <CardTitle>Financial Preferences</CardTitle>
          <CardDescription>
            Set your baseline monthly allowance, default budget, and display
            currency.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSavePreferences} className="space-y-4 max-w-xl">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="monthly-allowance">Monthly Allowance</Label>
                <Input
                  id="monthly-allowance"
                  type="number"
                  min="0"
                  step="any"
                  {...form.register("monthlyAllowance", {
                    valueAsNumber: true,
                  })}
                />
                {form.formState.errors.monthlyAllowance && (
                  <p className="text-xs text-[var(--destructive)]">
                    {form.formState.errors.monthlyAllowance.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="default-budget">Default Monthly Budget</Label>
                <Input
                  id="default-budget"
                  type="number"
                  min="0"
                  step="any"
                  {...form.register("defaultMonthlyBudget", {
                    valueAsNumber: true,
                  })}
                />
                {form.formState.errors.defaultMonthlyBudget && (
                  <p className="text-xs text-[var(--destructive)]">
                    {form.formState.errors.defaultMonthlyBudget.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5 sm:max-w-[220px]">
              <Label htmlFor="currency-select">Currency</Label>
              <Select
                value={watchedCurrency}
                onValueChange={(val) =>
                  form.setValue("currency", val as CurrencyCode, {
                    shouldDirty: true,
                  })
                }
              >
                <SelectTrigger id="currency-select">
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="IDR">IDR — Indonesian Rupiah</SelectItem>
                  <SelectItem value="USD">USD — US Dollar</SelectItem>
                  <SelectItem value="SGD">SGD — Singapore Dollar</SelectItem>
                  <SelectItem value="MYR">MYR — Malaysian Ringgit</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button type="submit">Save Preferences</Button>
          </form>
        </CardContent>
      </Card>

      {/* Category Management */}
      <Card>
        <CardHeader>
          <CardTitle>Expense Categories</CardTitle>
          <CardDescription>
            Manage default and custom categories for your daily expenses.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <p className="text-xs font-medium text-[var(--muted-foreground)] mb-2.5">
              Default Categories
            </p>
            <div className="flex flex-wrap gap-2">
              {DEFAULT_EXPENSE_CATEGORIES.map((cat) => (
                <Badge key={cat} variant="muted" className="px-3 py-1 text-xs">
                  {cat}
                </Badge>
              ))}
            </div>
          </div>

          <div className="border-t border-[var(--border)] pt-4 space-y-3">
            <p className="text-xs font-medium text-[var(--muted-foreground)]">
              Custom Categories
            </p>

            {settings.customCategories.length === 0 ? (
              <p className="text-xs text-[var(--muted-foreground)]">
                No custom categories added yet.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {settings.customCategories.map((cat) => (
                  <div
                    key={cat}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--secondary)]/60 pl-3 pr-1.5 py-1 text-xs font-medium text-[var(--foreground)]"
                  >
                    <span>{cat}</span>
                    <button
                      type="button"
                      onClick={() => {
                        removeCustomCategory(cat);
                        toast.success(`Removed "${cat}"`);
                      }}
                      className="rounded-full p-0.5 text-[var(--muted-foreground)] hover:bg-[var(--card)] hover:text-[var(--destructive)] cursor-pointer"
                      aria-label={`Remove ${cat}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={handleAddCategory}
              className="flex flex-col gap-2 sm:flex-row sm:items-start max-w-md pt-1"
            >
              <div className="flex-1 space-y-1">
                <Input
                  placeholder="e.g., Laundry, Coffee, Subscriptions"
                  value={newCategory}
                  onChange={(e) => {
                    setNewCategory(e.target.value);
                    if (categoryError) setCategoryError(null);
                  }}
                  aria-label="New custom category name"
                />
                {categoryError && (
                  <p className="text-xs text-[var(--destructive)]">
                    {categoryError}
                  </p>
                )}
              </div>
              <Button type="submit" variant="secondary">
                <Plus className="h-4 w-4" />
                Add Category
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>

      {/* Data Backup & Export */}
      <Card>
        <CardHeader>
          <CardTitle>Data Backup &amp; Export</CardTitle>
          <CardDescription>
            Export your transactions as CSV for spreadsheets, or download and
            restore full JSON backups.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Button
              variant="outline"
              onClick={handleExportCsv}
              className="justify-start h-auto py-3 px-4"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#4E7A5B] shrink-0" />
              <div className="text-left">
                <p className="text-sm font-medium">Export CSV</p>
                <p className="text-[11px] text-[var(--muted-foreground)] font-normal">
                  Transactions spreadsheet
                </p>
              </div>
              <Download className="h-3.5 w-3.5 ml-auto text-[var(--muted-foreground)]" />
            </Button>

            <Button
              variant="outline"
              onClick={handleExportJson}
              className="justify-start h-auto py-3 px-4"
            >
              <FileJson className="h-4 w-4 text-[#4E7A5B] shrink-0" />
              <div className="text-left">
                <p className="text-sm font-medium">Export JSON</p>
                <p className="text-[11px] text-[var(--muted-foreground)] font-normal">
                  Full app backup
                </p>
              </div>
              <Download className="h-3.5 w-3.5 ml-auto text-[var(--muted-foreground)]" />
            </Button>

            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              className="justify-start h-auto py-3 px-4"
            >
              <Upload className="h-4 w-4 text-[#4E7A5B] shrink-0" />
              <div className="text-left">
                <p className="text-sm font-medium">Import JSON</p>
                <p className="text-[11px] text-[var(--muted-foreground)] font-normal">
                  Restore from backup
                </p>
              </div>
            </Button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Import JSON backup file"
            />
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-[#E5B8B8]">
        <CardHeader>
          <CardTitle className="text-[#8F3A3A]">Reset Application Data</CardTitle>
          <CardDescription>
            Permanently clear all transactions, budgets, custom categories, and
            settings from this browser.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="destructive"
            onClick={() => setResetDialogOpen(true)}
          >
            <RotateCcw className="h-4 w-4" />
            Reset All Data
          </Button>
        </CardContent>
      </Card>

      {/* Import Confirmation Dialog */}
      <AlertDialog
        open={Boolean(pendingBackup)}
        onOpenChange={(open) => {
          if (!open) setPendingBackup(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Restore Backup Data?</AlertDialogTitle>
            <AlertDialogDescription>
              This will replace your current transactions, budgets, and settings
              with the selected backup file (
              <strong>{pendingBackup?.transactions.length ?? 0}</strong>{" "}
              transactions,{" "}
              <strong>
                {Object.keys(pendingBackup?.budgets ?? {}).length}
              </strong>{" "}
              monthly budget records). This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmImport}>
              Replace &amp; Restore
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reset Confirmation Dialog */}
      <AlertDialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset All Application Data?</AlertDialogTitle>
            <AlertDialogDescription>
              All your transactions, monthly budgets, custom categories, and
              preferences will be permanently deleted from localStorage. Consider
              exporting a JSON backup first.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmReset}
              className="bg-[var(--destructive)] text-white hover:bg-[#a34d4d]"
            >
              Yes, Reset Everything
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
