import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const billings = await prisma.billing.findMany({
    where: { status: "ACTIVE" },
    include: {
      tv: true,
      playstation: true,
      billingOrders: { include: { product: true } },
    },
    orderBy: { startTime: "asc" },
  });
  return NextResponse.json(billings);
}
