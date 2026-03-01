"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function createTv(formData: FormData) {
  await requireAuth();
  const tvNumber = parseInt(formData.get("tvNumber") as string, 10);
  const name = (formData.get("name") as string)?.trim() || `TV ${tvNumber}`;
  if (!tvNumber) throw new Error("Nomor TV wajib diisi.");
  await prisma.tv.create({ data: { tvNumber, name } });
  revalidatePath("/dashboard");
  revalidatePath("/tvs");
  revalidatePath("/billing");
}

export async function updateTv(id: string, formData: FormData) {
  await requireAuth();
  const tvNumber = formData.get("tvNumber") ? parseInt(formData.get("tvNumber") as string, 10) : undefined;
  const name = (formData.get("name") as string)?.trim();
  await prisma.tv.update({
    where: { id },
    data: { ...(tvNumber && { tvNumber }), ...(name !== undefined && { name }) },
  });
  revalidatePath("/dashboard");
  revalidatePath("/tvs");
  revalidatePath("/billing");
}

export async function deleteTv(id: string) {
  await requireAuth();
  await prisma.tv.delete({ where: { id } });
  revalidatePath("/dashboard");
  revalidatePath("/tvs");
  revalidatePath("/billing");
}

export async function assignPsToTv(tvId: string, playstationId: string | null) {
  await requireAuth();
  if (playstationId) {
    await prisma.playstation.updateMany({
      where: { tvId },
      data: { tvId: null },
    });
    await prisma.playstation.update({
      where: { id: playstationId },
      data: { tvId },
    });
  } else {
    await prisma.playstation.updateMany({
      where: { tvId },
      data: { tvId: null },
    });
  }
  revalidatePath("/tvs");
  revalidatePath("/billing");
}
