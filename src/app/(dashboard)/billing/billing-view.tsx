"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BillingCard } from "./billing-card";
import type { Product } from "@prisma/client";

type BillingOrderWithProduct = {
  id: string;
  quantity: number;
  totalPrice: number;
  product: Product & { category: { name: string } };
};

type BillingWithRelations = {
  id: string;
  startTime: string;
  endTime: string | null;
  isOpenTime: boolean;
  durationMinutes: number | null;
  status: string;
  totalAmount: number;
  tv: { id: string; tvNumber: number; name: string | null };
  playstation: { id: string; psNumber: number; psType: string; hourlyRate: number };
  billingOrders: BillingOrderWithProduct[];
};

type ProductWithCategory = Product & { category: { name: string } };

export function BillingView({
  initialBillings,
  products,
}: {
  initialBillings: BillingWithRelations[];
  products: ProductWithCategory[];
}) {
  const [billings, setBillings] = useState<BillingWithRelations[]>(initialBillings);

  useEffect(() => {
    const fetchActive = () => {
      fetch("/api/billings/active")
        .then((res) => res.ok ? res.json() : [])
        .then((data: BillingWithRelations[]) => setBillings(data))
        .catch(() => {});
    };
    const interval = setInterval(fetchActive, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleStopped = (id: string) => {
    setBillings((prev) => prev.filter((b) => b.id !== id));
  };

  const handleOrderAdded = () => {
    fetch("/api/billings/active")
      .then((res) => res.ok ? res.json() : [])
      .then((data: BillingWithRelations[]) => setBillings(data))
      .catch(() => {});
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <AnimatePresence mode="popLayout">
        {billings.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="col-span-full rounded-xl border border-dashed border-border/50 bg-muted/10 py-12 text-center text-muted-foreground"
          >
            Tidak ada billing aktif. Klik &quot;Start Billing&quot; untuk mulai.
          </motion.div>
        ) : (
          billings.map((billing) => (
            <BillingCard
              key={billing.id}
              billing={billing}
              products={products}
              onStopped={() => handleStopped(billing.id)}
              onOrderAdded={handleOrderAdded}
            />
          ))
        )}
      </AnimatePresence>
    </div>
  );
}
