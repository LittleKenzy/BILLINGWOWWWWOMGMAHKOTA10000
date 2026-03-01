import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { TransactionList } from "./transaction-list";
import { startOfDay, startOfWeek, startOfMonth } from "date-fns";

export default async function TransactionsPage() {
  await requireAuth();
  const now = new Date();
  const todayStart = startOfDay(now);
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const monthStart = startOfMonth(now);

  const [transactions, todayTotal, weekTotal, monthTotal] = await Promise.all([
    prisma.transaction.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    prisma.transaction.aggregate({
      where: { createdAt: { gte: todayStart } },
      _sum: { totalAmount: true },
    }),
    prisma.transaction.aggregate({
      where: { createdAt: { gte: weekStart } },
      _sum: { totalAmount: true },
    }),
    prisma.transaction.aggregate({
      where: { createdAt: { gte: monthStart } },
      _sum: { totalAmount: true },
    }),
  ]);

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Riwayat Transaksi</h1>
      <TransactionList
        initialTransactions={JSON.parse(JSON.stringify(transactions))}
        todayTotal={todayTotal._sum.totalAmount ?? 0}
        weekTotal={weekTotal._sum.totalAmount ?? 0}
        monthTotal={monthTotal._sum.totalAmount ?? 0}
      />
    </div>
  );
}
