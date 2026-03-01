"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { formatRupiah } from "@/lib/utils";

type Point = { date: string; total: number };

export function RevenueChart({ data }: { data: Point[] }) {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="fillTotal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(187 100% 50%)" stopOpacity={0.4} />
              <stop offset="100%" stopColor="hsl(187 100% 50%)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
          <XAxis dataKey="date" className="text-xs" stroke="hsl(var(--muted-foreground))" />
          <YAxis
            className="text-xs"
            stroke="hsl(var(--muted-foreground))"
            tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "8px",
            }}
            formatter={(value: number) => [formatRupiah(value), "Total"]}
            labelFormatter={(label) => `Tanggal: ${label}`}
          />
          <Area
            type="monotone"
            dataKey="total"
            stroke="hsl(187 100% 50%)"
            strokeWidth={2}
            fill="url(#fillTotal)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
