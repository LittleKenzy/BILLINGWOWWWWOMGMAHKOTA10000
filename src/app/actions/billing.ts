"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function startBilling(formData: FormData) {
  await requireAuth();
  const tvId = formData.get("tvId") as string;
  const durationMinutes = formData.get("durationMinutes") ? parseInt(formData.get("durationMinutes") as string, 10) : null;
  const isOpenTime = !durationMinutes;
  if (!tvId) throw new Error("TV wajib dipilih.");
  const tv = await prisma.tv.findUnique({
    where: { id: tvId },
    include: { playstations: true },
  });
  if (!tv) throw new Error("TV tidak ditemukan.");
  const ps = tv.playstations[0];
  if (!ps) throw new Error("TV ini belum di-assign PS. Assign PS di menu TV Management.");
  if (ps.status !== "AVAILABLE") throw new Error("PS di TV ini sedang digunakan atau maintenance.");
  const active = await prisma.billing.findFirst({
    where: { tvId, status: "ACTIVE" },
  });
  if (active) throw new Error("TV ini sudah ada billing aktif.");
  const startTime = new Date();
  await prisma.billing.create({
    data: {
      tvId,
      playstationId: ps.id,
      startTime,
      isOpenTime: !!isOpenTime,
      durationMinutes: durationMinutes ?? null,
      status: "ACTIVE",
      totalAmount: 0,
    },
  });
  await prisma.playstation.update({
    where: { id: ps.id },
    data: { status: "IN_USE" },
  });
  revalidatePath("/billing");
  revalidatePath("/dashboard");
}

export async function stopBilling(billingId: string) {
  await requireAuth();
  const billing = await prisma.billing.findUnique({
    where: { id: billingId },
    include: { billingOrders: true, playstation: true, tv: true },
  });
  if (!billing || billing.status !== "ACTIVE") throw new Error("Billing tidak ditemukan atau sudah selesai.");
  const endTime = new Date();
  const start = billing.startTime.getTime();
  const end = endTime.getTime();
  const elapsedMinutes = Math.ceil((end - start) / (60 * 1000));
  const hourlyRate = billing.playstation.hourlyRate;
  const timeAmount = Math.ceil((elapsedMinutes / 60) * hourlyRate);
  const ordersAmount = billing.billingOrders.reduce((s, o) => s + o.totalPrice, 0);
  const totalAmount = timeAmount + ordersAmount;
  await prisma.billing.update({
    where: { id: billingId },
    data: {
      endTime,
      status: "COMPLETED",
      totalAmount,
    },
  });
  await prisma.playstation.update({
    where: { id: billing.playstationId },
    data: { status: "AVAILABLE" },
  });
  await prisma.transaction.create({
    data: {
      billingId,
      tvNumber: billing.tv.tvNumber,
      psType: billing.playstation.psType,
      startTime: billing.startTime,
      endTime,
      totalAmount,
    },
  });
  revalidatePath("/billing");
  revalidatePath("/dashboard");
  revalidatePath("/transactions");
}

export async function addOrderToBilling(billingId: string, formData: FormData) {
  await requireAuth();
  const productId = formData.get("productId") as string;
  const quantity = parseInt(formData.get("quantity") as string, 10) || 1;
  if (!productId) throw new Error("Produk wajib dipilih.");
  const billing = await prisma.billing.findUnique({
    where: { id: billingId },
    include: { playstation: true },
  });
  if (!billing || billing.status !== "ACTIVE") throw new Error("Billing tidak aktif.");
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new Error("Produk tidak ditemukan.");
  const totalPrice = product.price * quantity;
  await prisma.billingOrder.create({
    data: { billingId, productId, quantity, totalPrice },
  });
  revalidatePath("/billing");
  revalidatePath("/dashboard");
}

export async function startBillingFormAction(formData: FormData) {
  await startBilling(formData);
  revalidatePath("/billing");
  revalidatePath("/dashboard");
}
