"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { formatRupiah, formatDateTime } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { startOfDay, startOfWeek, startOfMonth } from "date-fns";

type Transaction = {
  id: string;
  tvNumber: number;
  psType: string;
  startTime: string;
  endTime: string;
  totalAmount: number;
  createdAt: string;
};

export function TransactionList({
  initialTransactions,
  todayTotal,
  weekTotal,
  monthTotal,
}: {
  initialTransactions: Transaction[];
  todayTotal: number;
  weekTotal: number;
  monthTotal: number;
}) {
  const [filter, setFilter] = useState<"all" | "today" | "week" | "month">("all");

  const filtered = useMemo(() => {
    if (filter === "all") return initialTransactions;
    const now = new Date();
    const todayStart = startOfDay(now);
    const weekStart = startOfWeek(now, { weekStartsOn: 1 });
    const monthStart = startOfMonth(now);
    return initialTransactions.filter((t) => {
      const d = new Date(t.createdAt);
      if (filter === "today") return d >= todayStart;
      if (filter === "week") return d >= weekStart;
      if (filter === "month") return d >= monthStart;
      return true;
    });
  }, [initialTransactions, filter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(["all", "today", "week", "month"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              filter === f
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
            {f === "all" ? "Semua" : f === "today" ? "Hari Ini" : f === "week" ? "Minggu Ini" : "Bulan Ini"}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Hari ini</p>
          <p className="text-xl font-bold text-primary">{formatRupiah(todayTotal)}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Minggu ini</p>
          <p className="text-xl font-bold text-primary">{formatRupiah(weekTotal)}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Bulan ini</p>
          <p className="text-xl font-bold text-primary">{formatRupiah(monthTotal)}</p>
        </Card>
      </div>

      <div className="space-y-2">
        {filtered.map((t, i) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.02 }}
            className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border/50 bg-card/50 px-4 py-3"
          >
            <div>
              <span className="font-medium">TV {t.tvNumber}</span>
              <span className="mx-2 text-muted-foreground">·</span>
              <span className="text-muted-foreground">{t.psType}</span>
            </div>
            <div className="text-sm text-muted-foreground">
              {formatDateTime(new Date(t.startTime))} — {formatDateTime(new Date(t.endTime))}
            </div>
            <div className="font-bold text-primary">{formatRupiah(t.totalAmount)}</div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
