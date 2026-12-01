"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { BudgetVsActualPoint } from "@/lib/calculations";
import { formatCompactCurrency, formatCurrency } from "@/lib/utils";
import type { CurrencyCode } from "@/types/settings";

interface BudgetVsActualChartProps {
  data: BudgetVsActualPoint[];
  currency: CurrencyCode;
}

export function BudgetVsActualChart({
  data,
  currency,
}: BudgetVsActualChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--background)]/50 px-4 text-center">
        <p className="text-sm font-medium text-[var(--foreground)]">
          No budget comparison yet
        </p>
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
          Set category budgets or log expenses to compare planned vs actual.
        </p>
      </div>
    );
  }

  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#E3E7DF"
          />
          <XAxis
            dataKey="category"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#66776D", fontSize: 11 }}
            interval={0}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#66776D", fontSize: 11 }}
            width={62}
            tickFormatter={(value: number) =>
              formatCompactCurrency(value, currency)
            }
          />
          <Tooltip
            cursor={{ fill: "#F0F2EC" }}
            content={({ active, payload }) => {
              if (!active || !payload || payload.length === 0) return null;
              const point = payload[0].payload as BudgetVsActualPoint;
              return (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5 shadow-md text-xs">
                  <p className="font-medium text-[var(--foreground)]">
                    {point.category}
                  </p>
                  <p className="mt-1 text-[var(--muted-foreground)] tabular-nums">
                    Budget:{" "}
                    <span className="font-semibold text-[var(--foreground)]">
                      {formatCurrency(point.budget, currency)}
                    </span>
                  </p>
                  <p className="text-[var(--muted-foreground)] tabular-nums">
                    Actual:{" "}
                    <span className="font-semibold text-[#4E7A5B]">
                      {formatCurrency(point.actual, currency)}
                    </span>
                  </p>
                </div>
              );
            }}
          />
          <Legend
            wrapperStyle={{ fontSize: "12px", color: "#66776D" }}
            iconType="circle"
          />
          <Bar
            dataKey="budget"
            name="Budget"
            fill="#DCE8DC"
            radius={[6, 6, 0, 0]}
            maxBarSize={28}
          />
          <Bar
            dataKey="actual"
            name="Actual"
            fill="#5D8066"
            radius={[6, 6, 0, 0]}
            maxBarSize={28}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
