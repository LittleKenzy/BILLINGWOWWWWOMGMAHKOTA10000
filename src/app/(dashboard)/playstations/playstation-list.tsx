"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, Gamepad2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import {
  createPlaystation,
  updatePlaystation,
  deletePlaystation,
  setPsStatus,
} from "@/app/actions/playstations";
import type { Playstation, Tv } from "@prisma/client";

type PsWithTv = Playstation & { tv: Tv | null };

export function PlaystationList({
  playstations: initial,
  tvs,
}: {
  playstations: PsWithTv[];
  tvs: Tv[];
}) {
  const [playstations, setPlaystations] = useState(initial);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const handleCreate = async (formData: FormData) => {
    try {
      await createPlaystation(formData);
      const res = await fetch("/api/playstations");
      if (res.ok) {
        const data = await res.json();
        setPlaystations(data);
      }
      setShowForm(false);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Gagal");
    }
  };

  const handleUpdate = async (id: string, formData: FormData) => {
    try {
      await updatePlaystation(id, formData);
      const res = await fetch("/api/playstations");
      if (res.ok) {
        const data = await res.json();
        setPlaystations(data);
      }
      setEditingId(null);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Gagal");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus PS ini?")) return;
    try {
      await deletePlaystation(id);
      setPlaystations((prev) => prev.filter((p) => p.id !== id));
    } catch (e) {
      alert(e instanceof Error ? e.message : "Gagal");
    }
  };

  const handleStatusChange = async (id: string, status: "AVAILABLE" | "IN_USE" | "MAINTENANCE") => {
    try {
      await setPsStatus(id, status);
      setPlaystations((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status } : p))
      );
    } catch (e) {
      alert(e instanceof Error ? e.message : "Gagal");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setShowForm(!showForm)} className="gap-2">
          <Plus className="h-4 w-4" />
          Tambah PS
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
              <h3 className="font-semibold mb-3">Tambah PS Baru</h3>
              <form
                action={handleCreate}
                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
              >
                <div>
                  <label className="text-sm font-medium">Nomor PS</label>
                  <Input name="psNumber" type="number" min={1} required className="mt-1" />
                </div>
                <div>
                  <label className="text-sm font-medium">Jenis</label>
                  <Select name="psType" required className="mt-1">
                    <option value="PS3">PS3</option>
                    <option value="PS4">PS4</option>
                    <option value="PS5">PS5</option>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">TV</label>
                  <Select name="tvId" className="mt-1">
                    <option value="">—</option>
                    {tvs.map((tv) => (
                      <option key={tv.id} value={tv.id}>
                        {tv.name || `TV ${tv.tvNumber}`}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Status</label>
                  <Select name="status" className="mt-1">
                    <option value="AVAILABLE">Available</option>
                    <option value="IN_USE">In Use</option>
                    <option value="MAINTENANCE">Maintenance</option>
                  </Select>
                </div>
                <div className="sm:col-span-2 flex gap-2">
                  <Button type="submit">Simpan</Button>
                  <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                    Batal
                  </Button>
                </div>
              </form>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {playstations.map((ps) => (
          <motion.div
            key={ps.id}
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Gamepad2 className="h-5 w-5 text-primary" />
                <span className="font-bold">{ps.psType}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    ps.status === "AVAILABLE"
                      ? "bg-green-500/20 text-green-500"
                      : ps.status === "IN_USE"
                        ? "bg-red-500/20 text-red-500"
                        : "bg-yellow-500/20 text-yellow-500"
                  }`}
                >
                  {ps.status.replace("_", " ")}
                </span>
              </div>
              <div className="flex gap-1">
                <Button
                  size="icon-sm"
                  variant="ghost"
                  onClick={() => setEditingId(editingId === ps.id ? null : ps.id)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button size="icon-sm" variant="ghost" onClick={() => handleDelete(ps.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Rp {ps.hourlyRate.toLocaleString("id-ID")}/jam
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Nomor: {ps.psNumber} · TV: {ps.tv ? (ps.tv.name || `TV ${ps.tv.tvNumber}`) : "—"}
            </p>

            {editingId === ps.id ? (
              <form
                action={(fd) => handleUpdate(ps.id, fd)}
                className="mt-4 space-y-3 rounded-lg border border-border/50 p-3"
              >
                <Input name="psNumber" defaultValue={ps.psNumber} type="number" min={1} />
                <Select name="psType" defaultValue={ps.psType}>
                  <option value="PS3">PS3</option>
                  <option value="PS4">PS4</option>
                  <option value="PS5">PS5</option>
                </Select>
                <Select name="tvId" defaultValue={ps.tvId || ""}>
                  <option value="">—</option>
                  {tvs.map((tv) => (
                    <option key={tv.id} value={tv.id}>
                      {tv.name || `TV ${tv.tvNumber}`}
                    </option>
                  ))}
                </Select>
                <Select name="status" defaultValue={ps.status}>
                  <option value="AVAILABLE">Available</option>
                  <option value="IN_USE">In Use</option>
                  <option value="MAINTENANCE">Maintenance</option>
                </Select>
                <div className="flex gap-2">
                  <Button type="submit" size="sm">Simpan</Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => setEditingId(null)}>
                    Batal
                  </Button>
                </div>
              </form>
            ) : (
              <div className="mt-3 flex flex-wrap gap-1">
                {(["AVAILABLE", "IN_USE", "MAINTENANCE"] as const).map((s) => (
                  <Button
                    key={s}
                    size="sm"
                    variant={ps.status === s ? "default" : "outline"}
                    className="text-xs"
                    onClick={() => handleStatusChange(ps.id, s)}
                  >
                    {s.replace("_", " ")}
                  </Button>
                ))}
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
