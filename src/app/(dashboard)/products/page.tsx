import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { ProductList } from "./product-list";

export default async function ProductsPage() {
  await requireAuth();
  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      include: { category: true },
      orderBy: [{ category: { name: "asc" } }, { name: "asc" }],
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Produk & Kategori</h1>
      <ProductList products={products} categories={categories} />
    </div>
  );
}
