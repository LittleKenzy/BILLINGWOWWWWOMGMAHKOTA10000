import { requireAuth } from "@/lib/auth";
import { Card } from "@/components/ui/card";
import { BUSINESS } from "@/lib/constants";

export default async function SettingsPage() {
  await requireAuth();

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
      <Card className="p-6 max-w-xl">
        <h2 className="font-semibold mb-4">Informasi Rental</h2>
        <dl className="space-y-2 text-sm">
          <div>
            <dt className="text-muted-foreground">Nama</dt>
            <dd className="font-medium">{BUSINESS.name}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Alamat</dt>
            <dd>{BUSINESS.address}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Lokasi</dt>
            <dd>{BUSINESS.location}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">No. Telp</dt>
            <dd>{BUSINESS.phone}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Instagram</dt>
            <dd>{BUSINESS.instagram}</dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}
