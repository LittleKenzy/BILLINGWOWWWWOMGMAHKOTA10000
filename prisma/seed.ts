import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/auth";

const prisma = new PrismaClient();

async function main() {
  const email = "owner@mahkota.com";
  const existing = await prisma.user.findUnique({ where: { email } });
  if (!existing) {
    const hashed = await hashPassword("admin123");
    await prisma.user.create({
      data: { email, password: hashed, name: "Owner Mahkota" },
    });
    console.log("User created:", email, "password: admin123");
  } else {
    console.log("User already exists:", email);
  }

  const catNames = ["Minuman", "Makanan", "Snack"];
  for (const name of catNames) {
    const found = await prisma.category.findFirst({ where: { name } });
    if (!found) {
      await prisma.category.create({ data: { name } });
    }
  }

  const categories = await prisma.category.findMany();
  if (categories.length > 0 && (await prisma.product.count()) === 0) {
    const minuman = categories.find((c) => c.name === "Minuman") ?? categories[0];
    const makanan = categories.find((c) => c.name === "Makanan") ?? categories[0];
    const snack = categories.find((c) => c.name === "Snack") ?? categories[0];
    await prisma.product.createMany({
      data: [
        { name: "Es Teh", price: 3000, categoryId: minuman.id },
        { name: "Es Jeruk", price: 4000, categoryId: minuman.id },
        { name: "Kopi", price: 5000, categoryId: minuman.id },
        { name: "Indomie", price: 8000, categoryId: makanan.id },
        { name: "Nasi Goreng", price: 12000, categoryId: makanan.id },
        { name: "Keripik", price: 5000, categoryId: snack.id },
      ],
    });
    console.log("Sample products created.");
  }

  if ((await prisma.tv.count()) === 0) {
    await prisma.tv.createMany({
      data: [
        { tvNumber: 1, name: "TV 1" },
        { tvNumber: 2, name: "TV 2" },
        { tvNumber: 3, name: "TV 3" },
      ],
    });
    console.log("Sample TVs created.");
  }

  if ((await prisma.playstation.count()) === 0) {
    const tvs = await prisma.tv.findMany({ take: 3 });
    await prisma.playstation.createMany({
      data: [
        { psNumber: 1, psType: "PS5", status: "AVAILABLE", tvId: tvs[0]?.id ?? null, hourlyRate: 12000 },
        { psNumber: 2, psType: "PS4", status: "AVAILABLE", tvId: tvs[1]?.id ?? null, hourlyRate: 8000 },
        { psNumber: 3, psType: "PS3", status: "AVAILABLE", tvId: tvs[2]?.id ?? null, hourlyRate: 5000 },
      ],
    });
    console.log("Sample Playstations created.");
  }

  console.log("Seed done.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
