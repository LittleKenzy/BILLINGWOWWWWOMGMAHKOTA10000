import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { Card } from "@/components/ui/card";
import { formatRupiah } from "@/lib/utils";
import { startOfDay } from "date-fns";

export default async function SaldoPage() {
  await requireAuth();
  const now = new Date();
  const todayStart = startOfDay(now);

  const [todaySum, totalSum] = await Promise.all([
    prisma.transaction.aggregate({
      where: { createdAt: { gte: todayStart } },
      _sum: { totalAmount: true },
    }),
    prisma.transaction.aggregate({
      _sum: { totalAmount: true },
    }),
  ]);

  const todaySaldo = todaySum._sum.totalAmount ?? 0;
  const totalSaldo = totalSum._sum.totalAmount ?? 0;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Saldo</h1>
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-8 border-primary/20 bg-primary/5">
          <p className="text-muted-foreground">Total Saldo Hari Ini</p>
          <p className="mt-2 text-4xl font-bold text-primary">{formatRupiah(todaySaldo)}</p>
        </Card>
        <Card className="p-8 border-green-500/20 bg-green-500/5">
          <p className="text-muted-foreground">Total Saldo Keseluruhan</p>
          <p className="mt-2 text-4xl font-bold text-green-500">{formatRupiah(totalSaldo)}</p>
        </Card>
      </div>
    </div>
  );
}
