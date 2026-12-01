"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { CategoryBreakdownPoint } from "@/lib/calculations";
import { formatCurrency } from "@/lib/utils";
import type { CurrencyCode } from "@/types/settings";

const SAGE_PALETTE = [
  "#5D8066",
  "#8FAE96",
  "#A9C2AE",
  "#C4D6C7",
  "#DCE8DC",
  "#7B9382",
  "#9BA89E",
  "#B8BFA8",
  "#D2D6C8",
];

interface CategoryBreakdownChartProps {
  data: CategoryBreakdownPoint[];
  currency: CurrencyCode;
}

export function CategoryBreakdownChart({
  data,
  currency,
}: CategoryBreakdownChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--background)]/50 px-4 text-center">
        <p className="text-sm font-medium text-[var(--foreground)]">
          No category breakdown yet
        </p>
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
          Record expenses across categories to see where your allowance goes.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="h-[210px] w-full sm:w-1/2">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="amount"
              nameKey="category"
              cx="50%"
              cy="50%"
              innerRadius={54}
              outerRadius={82}
              paddingAngle={2}
              stroke="#FFFFFF"
              strokeWidth={2}
            >
              {data.map((entry, index) => (
                <Cell
                  key={entry.category}
                  fill={SAGE_PALETTE[index % SAGE_PALETTE.length]}
                />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const item = payload[0].payload as CategoryBreakdownPoint;
                return (
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 shadow-md text-xs">
                    <p className="font-medium text-[var(--foreground)]">
                      {item.category}
                    </p>
                    <p className="mt-0.5 text-[var(--muted-foreground)] tabular-nums">
                      {formatCurrency(item.amount, currency)} ({item.percentage}%)
                    </p>
                  </div>
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="w-full sm:w-1/2 space-y-2 max-h-[210px] overflow-y-auto pr-1">
        {data.map((item, index) => (
          <div
            key={item.category}
            className="flex items-center justify-between gap-2 text-xs"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{
                  backgroundColor: SAGE_PALETTE[index % SAGE_PALETTE.length],
                }}
              />
              <span className="truncate text-[var(--foreground)]">
                {item.category}
              </span>
            </div>
            <div className="shrink-0 text-right tabular-nums">
              <span className="font-medium text-[var(--foreground)]">
                {item.percentage}%
              </span>
              <span className="ml-1.5 text-[var(--muted-foreground)]">
                {formatCurrency(item.amount, currency)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
