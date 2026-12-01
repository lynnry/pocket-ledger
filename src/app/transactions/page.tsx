import { Suspense } from "react";
import { TransactionsView } from "@/components/transactions/transactions-view";

export default function TransactionsPage() {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-[var(--muted)]" />}>
      <TransactionsView />
    </Suspense>
  );
}
