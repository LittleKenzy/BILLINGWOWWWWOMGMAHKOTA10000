"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, Tv } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { createTv, updateTv, deleteTv, assignPsToTv } from "@/app/actions/tvs";
import type { Playstation } from "@prisma/client";

type TvWithPs = {
  id: string;
  tvNumber: number;
  name: string | null;
  playstations: Playstation[];
};

export function TvList({
  tvs: initial,
  playstations,
}: {
  tvs: TvWithPs[];
  playstations: Playstation[];
}) {
  const [tvs, setTvs] = useState(initial);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const handleCreate = async (formData: FormData) => {
    try {
      await createTv(formData);
      const res = await fetch("/api/tvs");
      if (res.ok) {
        const data = await res.json();
        setTvs(data);
      }
      setShowForm(false);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Gagal");
    }
  };

  const handleUpdate = async (id: string, formData: FormData) => {
    try {
      await updateTv(id, formData);
      const res = await fetch("/api/tvs");
      if (res.ok) {
        const data = await res.json();
        setTvs(data);
      }
      setEditingId(null);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Gagal");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus TV ini?")) return;
    try {
      await deleteTv(id);
      setTvs((prev) => prev.filter((t) => t.id !== id));
    } catch (e) {
      alert(e instanceof Error ? e.message : "Gagal");
    }
  };

  const handleAssignPs = async (tvId: string, playstationId: string | null) => {
    try {
      await assignPsToTv(tvId, playstationId);
      const res = await fetch("/api/tvs");
      if (res.ok) {
        const data = await res.json();
        setTvs(data);
      }
    } catch (e) {
      alert(e instanceof Error ? e.message : "Gagal");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setShowForm(!showForm)} className="gap-2">
          <Plus className="h-4 w-4" />
          Tambah TV
        </Button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Card className="p-4">
              <h3 className="font-semibold mb-3">Tambah TV Baru</h3>
              <form action={handleCreate} className="flex flex-wrap gap-4">
                <div>
                  <label className="text-sm font-medium">Nomor TV</label>
                  <Input name="tvNumber" type="number" min={1} required className="mt-1 w-32" />
                </div>
                <div>
                  <label className="text-sm font-medium">Nama (opsional)</label>
                  <Input name="name" placeholder="TV 1" className="mt-1 w-40" />
                </div>
                <div className="flex items-end">
                  <Button type="submit">Simpan</Button>
                  <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="ml-2">
                    Batal
                  </Button>
                </div>
              </form>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tvs.map((tv) => (
          <motion.div
            key={tv.id}
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Tv className="h-5 w-5 text-primary" />
                <span className="font-bold">{tv.name || `TV ${tv.tvNumber}`}</span>
              </div>
              <div className="flex gap-1">
                <Button
                  size="icon-sm"
                  variant="ghost"
                  onClick={() => setEditingId(editingId === tv.id ? null : tv.id)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button size="icon-sm" variant="ghost" onClick={() => handleDelete(tv.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>

            <div className="mt-3">
              <label className="text-xs text-muted-foreground">Assign PS</label>
              <select
                className="mt-1 w-full rounded-lg border border-input bg-background/80 px-3 py-2 text-sm"
                value={tv.playstations[0]?.id ?? ""}
                onChange={(e) => handleAssignPs(tv.id, e.target.value || null)}
              >
                <option value="">— Tidak ada —</option>
                {playstations.map((ps) => (
                  <option key={ps.id} value={ps.id}>
                    {ps.psType}
                  </option>
                ))}
              </select>
            </div>

            {editingId === tv.id && (
              <form
                action={(fd) => handleUpdate(tv.id, fd)}
                className="mt-4 space-y-3 rounded-lg border border-border/50 p-3"
              >
                <div>
                  <label className="text-sm font-medium">Nomor TV</label>
                  <Input name="tvNumber" defaultValue={tv.tvNumber} type="number" min={1} className="mt-1" />
                </div>
                <div>
                  <label className="text-sm font-medium">Nama</label>
                  <Input name="name" defaultValue={tv.name ?? ""} className="mt-1" />
                </div>
                <div className="flex gap-2">
                  <Button type="submit" size="sm">Simpan</Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => setEditingId(null)}>
                    Batal
                  </Button>
                </div>
              </form>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
