"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { Tv as TvModel } from "@prisma/client";
import { startBillingFormAction } from "@/app/actions/billing";

export function StartBillingForm({ tvs }: { tvs: TvModel[] }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <Button onClick={() => setOpen(!open)} className="gap-2">
        <Plus className="h-4 w-4" />
        Start Billing
      </Button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="mt-4"
          >
            <div className="rounded-xl border border-border/60 bg-card/80 p-5 shadow-lg backdrop-blur-sm">
              <p className="text-sm font-medium text-foreground mb-4">Mulai billing baru</p>
              <form
                action={async (formData) => {
                  try {
                    await startBillingFormAction(formData);
                    setOpen(false);
                  } catch (e) {
                    console.error(e);
                    alert(e instanceof Error ? e.message : "Gagal start billing");
                  }
                }}
                className="flex flex-wrap items-end gap-4"
              >
                <div className="min-w-[180px]">
                  <label className="text-xs font-medium text-muted-foreground block mb-1.5">
                    TV
                  </label>
                  <Select name="tvId" required className="h-10 w-full">
                    <option value="">Pilih TV</option>
                    {tvs.map((tv) => (
                      <option key={tv.id} value={tv.id}>
                        {tv.name || `TV ${tv.tvNumber}`}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="min-w-[160px]">
                  <label className="text-xs font-medium text-muted-foreground block mb-1.5">
                    Durasi (opsional)
                  </label>
                  <Input
                    name="durationMinutes"
                    type="number"
                    placeholder="Kosong = open time"
                    min={1}
                    className="h-10 w-full"
                  />
                </div>
                <div className="flex gap-2">
                  <Button type="submit" className="h-10 px-5">
                    Mulai
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-10 px-5"
                    onClick={() => setOpen(false)}
                  >
                    Batal
                  </Button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
