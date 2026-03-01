import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRupiah } from "@/lib/utils";
import { BUSINESS } from "@/lib/constants";
import { startOfDay, startOfMonth, startOfWeek } from "date-fns";
import { RevenueChart } from "@/app/(dashboard)/dashboard/revenue-chart";

export default async function DashboardPage() {
  const now = new Date();
  const todayStart = startOfDay(now);
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const monthStart = startOfMonth(now);

  const [todayRevenue, monthRevenue, activeBillings, totalPs, availablePs, weekTransactions] =
    await Promise.all([
      prisma.transaction.aggregate({
        where: { createdAt: { gte: todayStart } },
        _sum: { totalAmount: true },
      }),
      prisma.transaction.aggregate({
        where: { createdAt: { gte: monthStart } },
        _sum: { totalAmount: true },
      }),
      prisma.billing.count({ where: { status: "ACTIVE" } }),
      prisma.playstation.count(),
      prisma.playstation.count({ where: { status: "AVAILABLE" } }),
      prisma.transaction.findMany({
        where: { createdAt: { gte: weekStart } },
        select: { createdAt: true, totalAmount: true },
      }),
    ]);

  const todayTotal = todayRevenue._sum.totalAmount ?? 0;
  const monthTotal = monthRevenue._sum.totalAmount ?? 0;

  const byDay: Record<string, number> = {};
  weekTransactions.forEach((t) => {
    const date = t.createdAt.toISOString().slice(0, 10);
    byDay[date] = (byDay[date] ?? 0) + t.totalAmount;
  });
  const chartData = Object.entries(byDay)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, total]) => ({ date, total }));

  return (
    <div className="p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">{BUSINESS.name} · Sidoarjo</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pendapatan Hari Ini
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-primary">{formatRupiah(todayTotal)}</p>
          </CardContent>
        </Card>
        <Card className="border-green-500/20 bg-green-500/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pendapatan Bulan Ini
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-500">{formatRupiah(monthTotal)}</p>
          </CardContent>
        </Card>
        <Card className="border-yellow-500/20 bg-yellow-500/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              PS Aktif
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-yellow-500">{activeBillings}</p>
          </CardContent>
        </Card>
        <Card className="border-cyan-500/20 bg-cyan-500/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              PS Tersedia
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-cyan-500">
              {availablePs} / {totalPs}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Statistik Pendapatan (Minggu Ini)</CardTitle>
        </CardHeader>
        <CardContent>
          <RevenueChart data={chartData} />
        </CardContent>
      </Card>
    </div>
  );
}
