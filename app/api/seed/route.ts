import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST() {
  const defaults = [
    { code: "EREM", name: "Erembodegem", type: "plant" },
    { code: "OFFIDA", name: "Offida", type: "plant" },
    { code: "CHEB", name: "Cheb (Warehouse/Shipping)", type: "warehouse" },
    { code: "HOF", name: "Hof", type: "plant" },
    { code: "DONCHERY", name: "Donchery", type: "plant" }
  ];

  for (const p of defaults) {
    await prisma.plant.upsert({
      where: { code: p.code },
      update: { name: p.name, type: p.type },
      create: p
    });
  }

  return NextResponse.json({ ok: true, seeded: defaults.length });
}
