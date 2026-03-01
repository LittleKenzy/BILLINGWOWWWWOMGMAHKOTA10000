"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { PS_HOURLY_RATES } from "@/lib/constants";

type PsTypeStr = "PS3" | "PS4" | "PS5";
type PsStatusStr = "AVAILABLE" | "IN_USE" | "MAINTENANCE";

export async function createPlaystation(formData: FormData) {
  await requireAuth();
  const psNumber = parseInt(formData.get("psNumber") as string, 10);
  const psType = formData.get("psType") as PsTypeStr;
  const status = (formData.get("status") as PsStatusStr) || "AVAILABLE";
  const tvId = (formData.get("tvId") as string) || undefined;
  if (!psNumber || !psType) throw new Error("Nomor PS dan jenis wajib diisi.");
  const hourlyRate = PS_HOURLY_RATES[psType] ?? 5000;
  await prisma.playstation.create({
    data: { psNumber, psType, status, tvId: tvId || null, hourlyRate },
  });
  revalidatePath("/dashboard");
  revalidatePath("/playstations");
  revalidatePath("/billing");
}

export async function updatePlaystation(id: string, formData: FormData) {
  await requireAuth();
  const psNumber = parseInt(formData.get("psNumber") as string, 10);
  const psType = formData.get("psType") as PsTypeStr;
  const status = formData.get("status") as PsStatusStr;
  const tvId = (formData.get("tvId") as string) || null;
  const hourlyRate = psType ? (PS_HOURLY_RATES[psType] ?? 5000) : undefined;
  await prisma.playstation.update({
    where: { id },
    data: {
      ...(psNumber && { psNumber }),
      ...(psType && { psType, hourlyRate }),
      ...(status && { status }),
      tvId: tvId === "" ? null : tvId || undefined,
    },
  });
  revalidatePath("/dashboard");
  revalidatePath("/playstations");
  revalidatePath("/billing");
}

export async function deletePlaystation(id: string) {
  await requireAuth();
  await prisma.playstation.delete({ where: { id } });
  revalidatePath("/dashboard");
  revalidatePath("/playstations");
  revalidatePath("/billing");
}

export async function setPsStatus(id: string, status: PsStatusStr) {
  await requireAuth();
  await prisma.playstation.update({ where: { id }, data: { status } });
  revalidatePath("/dashboard");
  revalidatePath("/playstations");
  revalidatePath("/billing");
}
