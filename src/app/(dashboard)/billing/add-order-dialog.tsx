"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { addOrderToBilling } from "@/app/actions/billing";
import type { Product } from "@prisma/client";

type ProductWithCategory = Product & { category: { name: string } };

export function AddOrderDialog({
  open,
  onOpenChange,
  billingId,
  products,
  onAdded,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  billingId: string;
  products: ProductWithCategory[];
  onAdded: () => void;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  async function submit(formData: FormData) {
    setLoading(true);
    try {
      await addOrderToBilling(billingId, formData);
      onAdded();
      onOpenChange(false);
      router.refresh();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Gagal tambah pesanan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="glass-card w-full max-w-sm p-6 shadow-2xl">
        <h3 className="text-lg font-semibold">Tambah Pesanan</h3>
        <form action={submit} className="mt-4 space-y-4">
          <div>
            <label className="text-sm font-medium">Produk</label>
            <Select name="productId" required className="mt-1.5">
              <option value="">Pilih produk</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.category.name} ({new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(p.price)})
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium">Jumlah</label>
            <Input name="quantity" type="number" min={1} defaultValue={1} className="mt-1.5" />
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Batal
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? "..." : "Tambah"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
