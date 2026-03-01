"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function createCategory(formData: FormData) {
  await requireAuth();
  const name = (formData.get("name") as string)?.trim();
  if (!name) throw new Error("Nama kategori wajib diisi.");
  await prisma.category.create({ data: { name } });
  revalidatePath("/products");
}

export async function updateCategory(id: string, formData: FormData) {
  await requireAuth();
  const name = (formData.get("name") as string)?.trim();
  if (!name) throw new Error("Nama kategori wajib diisi.");
  await prisma.category.update({ where: { id }, data: { name } });
  revalidatePath("/products");
}

export async function deleteCategory(id: string) {
  await requireAuth();
  await prisma.category.delete({ where: { id } });
  revalidatePath("/products");
}

export async function createProduct(formData: FormData) {
  await requireAuth();
  const name = (formData.get("name") as string)?.trim();
  const price = parseInt(formData.get("price") as string, 10);
  const categoryId = formData.get("categoryId") as string;
  if (!name || !categoryId) throw new Error("Nama dan kategori wajib diisi.");
  if (isNaN(price) || price < 0) throw new Error("Harga tidak valid.");
  await prisma.product.create({
    data: { name, price, categoryId },
  });
  revalidatePath("/products");
  revalidatePath("/billing");
}

export async function updateProduct(id: string, formData: FormData) {
  await requireAuth();
  const name = (formData.get("name") as string)?.trim();
  const price = formData.get("price") ? parseInt(formData.get("price") as string, 10) : undefined;
  const categoryId = formData.get("categoryId") as string | undefined;
  if (price !== undefined && (isNaN(price) || price < 0)) throw new Error("Harga tidak valid.");
  await prisma.product.update({
    where: { id },
    data: {
      ...(name && { name }),
      ...(price !== undefined && { price }),
      ...(categoryId && { categoryId }),
    },
  });
  revalidatePath("/products");
  revalidatePath("/billing");
}

export async function deleteProduct(id: string) {
  await requireAuth();
  await prisma.product.delete({ where: { id } });
  revalidatePath("/products");
  revalidatePath("/billing");
}
