import { Suspense } from "react";
import { BudgetsView } from "@/components/budgets/budgets-view";

export default function BudgetsPage() {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-[var(--muted)]" />}>
      <BudgetsView />
    </Suspense>
  );
}
