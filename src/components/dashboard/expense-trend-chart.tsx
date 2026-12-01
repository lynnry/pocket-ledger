"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DailyTrendPoint } from "@/lib/calculations";
import { formatCompactCurrency, formatCurrency, formatDisplayDate } from "@/lib/utils";
import type { CurrencyCode } from "@/types/settings";

interface ExpenseTrendChartProps {
  data: DailyTrendPoint[];
  currency: CurrencyCode;
}

export function ExpenseTrendChart({ data, currency }: ExpenseTrendChartProps) {
  const hasExpenses = data.some((d) => d.expense > 0);

  if (data.length === 0 || !hasExpenses) {
    return (
      <div className="flex h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--background)]/50 px-4 text-center">
        <p className="text-sm font-medium text-[var(--foreground)]">
          No expense data for this month
        </p>
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
          Add an expense transaction to visualize your daily spending trend.
        </p>
      </div>
    );
  }

  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="sageExpenseFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8FAE96" stopOpacity={0.32} />
              <stop offset="95%" stopColor="#8FAE96" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#E3E7DF"
          />
          <XAxis
            dataKey="day"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#66776D", fontSize: 12 }}
            interval="preserveStartEnd"
            minTickGap={18}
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
            content={({ active, payload }) => {
              if (!active || !payload || payload.length === 0) return null;
              const point = payload[0].payload as DailyTrendPoint;
              return (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5 shadow-md text-xs">
                  <p className="font-medium text-[var(--foreground)]">
                    {formatDisplayDate(point.date)}
                  </p>
                  <p className="mt-1 text-[var(--muted-foreground)]">
                    Daily spent:{" "}
                    <span className="font-semibold text-[var(--foreground)] tabular-nums">
                      {formatCurrency(point.expense, currency)}
                    </span>
                  </p>
                  <p className="text-[var(--muted-foreground)]">
                    Cumulative:{" "}
                    <span className="font-semibold text-[#4E7A5B] tabular-nums">
                      {formatCurrency(point.cumulativeExpense, currency)}
                    </span>
                  </p>
                </div>
              );
            }}
          />
          <Area
            type="monotone"
            dataKey="expense"
            stroke="#6F9478"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#sageExpenseFill)"
            activeDot={{ r: 4, fill: "#4E7A5B", stroke: "#FFFFFF", strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
