import { prisma } from "@/lib/prisma";
import { BillingView } from "@/app/(dashboard)/billing/billing-view";
import { StartBillingForm } from "@/app/(dashboard)/billing/start-billing-form";

export default async function BillingPage() {
  const [billings, tvs, products] = await Promise.all([
    prisma.billing.findMany({
      where: { status: "ACTIVE" },
      include: {
        tv: true,
        playstation: true,
        billingOrders: { include: { product: true } },
      },
      orderBy: { startTime: "asc" },
    }),
    prisma.tv.findMany({ orderBy: { tvNumber: "asc" } }),
    prisma.product.findMany({ include: { category: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Billing</h1>
        <StartBillingForm tvs={tvs} />
      </div>

      <BillingView
        initialBillings={JSON.parse(JSON.stringify(billings))}
        products={products}
      />
    </div>
  );
}
