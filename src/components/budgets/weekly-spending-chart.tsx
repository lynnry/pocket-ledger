"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { WeeklySpendingPoint } from "@/lib/calculations";
import { formatCompactCurrency, formatCurrency } from "@/lib/utils";
import type { CurrencyCode } from "@/types/settings";

interface WeeklySpendingChartProps {
  data: WeeklySpendingPoint[];
  currency: CurrencyCode;
}

export function WeeklySpendingChart({
  data,
  currency,
}: WeeklySpendingChartProps) {
  const hasSpending = data.some((d) => d.expense > 0);

  if (data.length === 0 || !hasSpending) {
    return (
      <div className="flex h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--background)]/50 px-4 text-center">
        <p className="text-sm font-medium text-[var(--foreground)]">
          No weekly spending data
        </p>
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
          Expenses logged this month will be grouped by week here.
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
            dataKey="week"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#66776D", fontSize: 12 }}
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
              const point = payload[0].payload as WeeklySpendingPoint;
              return (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5 shadow-md text-xs">
                  <p className="font-medium text-[var(--foreground)]">
                    {point.week}
                  </p>
                  <p className="mt-1 text-[var(--muted-foreground)] tabular-nums">
                    Spent:{" "}
                    <span className="font-semibold text-[var(--foreground)]">
                      {formatCurrency(point.expense, currency)}
                    </span>
                  </p>
                </div>
              );
            }}
          />
          <Bar
            dataKey="expense"
            fill="#8FAE96"
            radius={[8, 8, 0, 0]}
            maxBarSize={44}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
