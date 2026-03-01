import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { PlaystationList } from "./playstation-list";

export default async function PlaystationsPage() {
  await requireAuth();
  const [playstations, tvs] = await Promise.all([
    prisma.playstation.findMany({
      include: { tv: true },
      orderBy: { psNumber: "asc" },
    }),
    prisma.tv.findMany({ orderBy: { tvNumber: "asc" } }),
  ]);

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">PS Management</h1>
      <PlaystationList playstations={playstations} tvs={tvs} />
    </div>
  );
}
