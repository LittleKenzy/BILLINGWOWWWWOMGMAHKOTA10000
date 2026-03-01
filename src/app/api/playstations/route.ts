import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const playstations = await prisma.playstation.findMany({
    include: { tv: true },
    orderBy: { psNumber: "asc" },
  });
  return NextResponse.json(playstations);
}
