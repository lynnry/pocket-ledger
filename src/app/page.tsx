import { Suspense } from "react";
import { DashboardView } from "@/components/dashboard/dashboard-view";

export default function HomePage() {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-[var(--muted)]" />}>
      <DashboardView />
    </Suspense>
  );
}
