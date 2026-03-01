"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Tv, Gamepad2, Clock, StopCircle, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatRupiah, formatTime } from "@/lib/utils";
import { stopBilling, addOrderToBilling } from "@/app/actions/billing";
import { BILLING_WARNING_MINUTES } from "@/lib/constants";
import { AddOrderDialog } from "./add-order-dialog";
import type { Product } from "@prisma/client";

type BillingOrderWithProduct = {
  id: string;
  quantity: number;
  totalPrice: number;
  product: Product & { category: { name: string } };
};

type Billing = {
  id: string;
  startTime: string;
  isOpenTime: boolean;
  durationMinutes: number | null;
  status: string;
  totalAmount: number;
  tv: { tvNumber: number; name: string | null };
  playstation: { psNumber: number; psType: string; hourlyRate: number };
  billingOrders: BillingOrderWithProduct[];
};

type ProductWithCategory = Product & { category: { name: string } };

export function BillingCard({
  billing,
  products,
  onStopped,
  onOrderAdded,
}: {
  billing: Billing;
  products: ProductWithCategory[];
  onStopped: () => void;
  onOrderAdded: () => void;
}) {
  const [now, setNow] = useState(() => new Date());
  const [stopping, setStopping] = useState(false);
  const [addOrderOpen, setAddOrderOpen] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const start = new Date(billing.startTime);
  const elapsedMs = now.getTime() - start.getTime();
  const elapsedMinutes = Math.floor(elapsedMs / (60 * 1000));
  const hourlyRate = billing.playstation.hourlyRate;
  const timeAmount = Math.ceil((elapsedMinutes / 60) * hourlyRate);
  const ordersAmount = billing.billingOrders.reduce((s, o) => s + o.totalPrice, 0);
  const totalPrice = timeAmount + ordersAmount;

  const durationMinutes = billing.durationMinutes;
  const isOpenTime = billing.isOpenTime;
  const remainingMinutes = isOpenTime ? null : durationMinutes !== null ? durationMinutes - elapsedMinutes : null;
  const isWarning = remainingMinutes !== null && remainingMinutes <= BILLING_WARNING_MINUTES && remainingMinutes > 0;
  const isOverdue = remainingMinutes !== null && remainingMinutes <= 0;

  const statusColor = isOverdue
    ? "border-red-500/50 bg-red-500/10 shadow-red-500/20"
    : isWarning
      ? "border-yellow-500/50 bg-yellow-500/10 shadow-yellow-500/20"
      : "border-primary/30 bg-primary/5 shadow-primary/20";

  const handleStop = async () => {
    setStopping(true);
    try {
      await stopBilling(billing.id);
      onStopped();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Gagal stop billing");
    } finally {
      setStopping(false);
    }
  };

  const formatRunning = () => {
    const h = Math.floor(elapsedMinutes / 60);
    const m = elapsedMinutes % 60;
    return `${h}j ${m}m`;
  };

  return (
    <>
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className={`rounded-xl border p-4 transition-all duration-300 ${statusColor}`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <Tv className="h-5 w-5 text-primary" />
            <span className="font-bold text-foreground">
              {billing.tv.name || `TV ${billing.tv.tvNumber}`}
            </span>
          </div>
          <span className="rounded-full bg-primary/20 px-2 py-0.5 text-xs font-medium text-primary">
            {billing.playstation.psType}
          </span>
        </div>

        <div className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Jam mulai</span>
            <span className="font-mono">{formatTime(start)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Berjalan</span>
            <span className="font-mono font-medium">{formatRunning()}</span>
          </div>
          {!isOpenTime && remainingMinutes !== null && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Sisa</span>
              <span className={isWarning || isOverdue ? "font-bold text-yellow-500" : "font-mono"}>
                {remainingMinutes} menit
              </span>
            </div>
          )}
          <div className="flex justify-between border-t border-border/50 pt-2">
            <span className="text-muted-foreground">Total</span>
            <span className="text-lg font-bold text-primary">{formatRupiah(totalPrice)}</span>
          </div>
        </div>

        {billing.billingOrders.length > 0 && (
          <div className="mt-3 rounded-lg bg-background/50 p-2 text-xs">
            <p className="text-muted-foreground mb-1">Pesanan:</p>
            <ul className="space-y-0.5">
              {billing.billingOrders.map((o) => (
                <li key={o.id}>
                  {o.product.name} x{o.quantity} — {formatRupiah(o.totalPrice)}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-4 flex gap-2">
          <Button
            variant="destructive"
            size="sm"
            className="flex-1 gap-1.5"
            onClick={handleStop}
            disabled={stopping}
          >
            <StopCircle className="h-4 w-4" />
            Stop
          </Button>
          <Button
            variant="secondary"
            size="sm"
            className="gap-1.5"
            onClick={() => setAddOrderOpen(true)}
          >
            <ShoppingCart className="h-4 w-4" />
            Pesan
          </Button>
        </div>
      </motion.div>

      <AddOrderDialog
        open={addOrderOpen}
        onOpenChange={setAddOrderOpen}
        billingId={billing.id}
        products={products}
        onAdded={onOrderAdded}
      />
    </>
  );
}
