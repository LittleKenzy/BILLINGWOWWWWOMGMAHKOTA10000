import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { TvList } from "./tv-list";

export default async function TvsPage() {
  await requireAuth();
  const [tvs, playstations] = await Promise.all([
    prisma.tv.findMany({
      include: { playstations: true },
      orderBy: { tvNumber: "asc" },
    }),
    prisma.playstation.findMany({ orderBy: { psNumber: "asc" } }),
  ]);

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">TV Management</h1>
      <TvList tvs={tvs} playstations={playstations} />
    </div>
  );
}
