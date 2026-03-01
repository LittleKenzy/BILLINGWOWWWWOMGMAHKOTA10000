"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, Package, FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  createCategory,
  updateCategory,
  deleteCategory,
  createProduct,
  updateProduct,
  deleteProduct,
} from "@/app/actions/products";
import { formatRupiah } from "@/lib/utils";
import type { Product, Category } from "@prisma/client";

type ProductWithCat = Product & { category: Category };

export function ProductList({
  products: initialProducts,
  categories: initialCategories,
}: {
  products: ProductWithCat[];
  categories: Category[];
}) {
  const [products, setProducts] = useState(initialProducts);
  const [categories, setCategories] = useState(initialCategories);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);

  const refresh = async () => {
    const [pRes, cRes] = await Promise.all([
      fetch("/api/products"),
      fetch("/api/categories"),
    ]);
    if (pRes.ok) setProducts(await pRes.json());
    if (cRes.ok) setCategories(await cRes.json());
  };

  const handleCreateCategory = async (formData: FormData) => {
    try {
      await createCategory(formData);
      await refresh();
      setShowCategoryForm(false);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Gagal");
    }
  };

  const handleUpdateCategory = async (id: string, formData: FormData) => {
    try {
      await updateCategory(id, formData);
      await refresh();
      setEditingCategoryId(null);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Gagal");
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm("Hapus kategori? Produk di dalamnya juga akan terpengaruh.")) return;
    try {
      await deleteCategory(id);
      await refresh();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Gagal");
    }
  };

  const handleCreateProduct = async (formData: FormData) => {
    try {
      await createProduct(formData);
      await refresh();
      setShowProductForm(false);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Gagal");
    }
  };

  const handleUpdateProduct = async (id: string, formData: FormData) => {
    try {
      await updateProduct(id, formData);
      await refresh();
      setEditingProductId(null);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Gagal");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Hapus produk?")) return;
    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (e) {
      alert(e instanceof Error ? e.message : "Gagal");
    }
  };

  return (
    <div className="space-y-8">
      {/* Categories */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <FolderOpen className="h-5 w-5 text-primary" />
            Kategori
          </h2>
          <Button size="sm" onClick={() => setShowCategoryForm(!showCategoryForm)} className="gap-1">
            <Plus className="h-4 w-4" />
            Kategori
          </Button>
        </div>
        <AnimatePresence>
          {showCategoryForm && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              action={handleCreateCategory}
              className="mb-4 flex gap-2"
            >
              <Input name="name" placeholder="Nama kategori (Minuman, Makanan, Snack)" className="max-w-xs" required />
              <Button type="submit">Tambah</Button>
              <Button type="button" variant="outline" onClick={() => setShowCategoryForm(false)}>Batal</Button>
            </motion.form>
          )}
        </AnimatePresence>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <motion.div
              key={cat.id}
              layout
              className="flex items-center gap-2 rounded-lg border border-border/50 bg-secondary/30 px-3 py-2"
            >
              {editingCategoryId === cat.id ? (
                <form
                  action={(fd) => handleUpdateCategory(cat.id, fd)}
                  className="flex gap-2"
                >
                  <Input name="name" defaultValue={cat.name} className="h-8 w-32" />
                  <Button type="submit" size="sm">Simpan</Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setEditingCategoryId(null)}>Batal</Button>
                </form>
              ) : (
                <>
                  <span className="font-medium">{cat.name}</span>
                  <Button size="icon-sm" variant="ghost" onClick={() => setEditingCategoryId(cat.id)}>
                    <Pencil className="h-3 w-3" />
                  </Button>
                  <Button size="icon-sm" variant="ghost" onClick={() => handleDeleteCategory(cat.id)}>
                    <Trash2 className="h-3 w-3 text-destructive" />
                  </Button>
                </>
              )}
            </motion.div>
          ))}
        </div>
      </Card>

      {/* Products */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Package className="h-5 w-5 text-primary" />
            Produk
          </h2>
          <Button size="sm" onClick={() => setShowProductForm(!showProductForm)} className="gap-1">
            <Plus className="h-4 w-4" />
            Produk
          </Button>
        </div>
        <AnimatePresence>
          {showProductForm && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              action={handleCreateProduct}
              className="mb-4 grid gap-4 sm:grid-cols-3"
            >
              <Input name="name" placeholder="Nama produk" required />
              <Input name="price" type="number" placeholder="Harga" min={0} required />
              <select name="categoryId" required className="flex h-10 rounded-lg border border-input bg-background/80 px-3 py-2 text-sm">
                <option value="">Pilih kategori</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <div className="flex gap-2">
                <Button type="submit">Tambah</Button>
                <Button type="button" variant="outline" onClick={() => setShowProductForm(false)}>Batal</Button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
        <div className="space-y-2">
          {products.map((p) => (
            <motion.div
              key={p.id}
              layout
              className="flex items-center justify-between rounded-lg border border-border/50 px-4 py-3"
            >
              {editingProductId === p.id ? (
                <form
                  action={(fd) => handleUpdateProduct(p.id, fd)}
                  className="flex w-full flex-wrap items-center gap-3"
                >
                  <Input name="name" defaultValue={p.name} className="w-40" />
                  <Input name="price" type="number" defaultValue={p.price} className="w-28" />
                  <select name="categoryId" defaultValue={p.categoryId} className="h-10 rounded-lg border border-input bg-background/80 px-3 py-2 text-sm w-32">
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                  <Button type="submit" size="sm">Simpan</Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setEditingProductId(null)}>Batal</Button>
                </form>
              ) : (
                <>
                  <div>
                    <span className="font-medium">{p.name}</span>
                    <span className="ml-2 text-sm text-muted-foreground">({p.category.name})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-primary">{formatRupiah(p.price)}</span>
                    <Button size="icon-sm" variant="ghost" onClick={() => setEditingProductId(p.id)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button size="icon-sm" variant="ghost" onClick={() => handleDeleteProduct(p.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </>
              )}
            </motion.div>
          ))}
        </div>
      </Card>
    </div>
  );
}
