import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

async function readBody(req: Request) {
  const ct = req.headers.get("content-type") || "";
  if (ct.includes("application/json")) return await req.json();
  const fd = await req.formData();
  return Object.fromEntries(fd.entries());
}


export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const plantCode = searchParams.get("plantCode") || undefined;
  const month = searchParams.get("month") || undefined;

  const where: any = {};
  if (plantCode) where.plant = { code: plantCode };
  if (month) where.month = month;

  const data = await prisma.monthlyKpi.findMany({
    where,
    include: { plant: true },
    orderBy: [{ month: "asc" }]
  });

  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const body: any = await readBody(req);
  const plantCode = String(body.plantCode);
  const month = String(body.month);
  const otif = Number(body.otif);
  const leadTimeDays = Number(body.leadTimeDays);
  const otifTarget = Number(body.otifTarget ?? 98);
  const ltTargetDays = Number(body.ltTargetDays ?? 14);

  const plant = await prisma.plant.findUnique({ where: { code: plantCode } });
  if (!plant) return NextResponse.json({ error: "Plant not found" }, { status: 404 });

  await prisma.monthlyKpi.upsert({
    where: { plantId_month: { plantId: plant.id, month } },
    update: { otif, leadTimeDays, otifTarget, ltTargetDays },
    create: { plantId: plant.id, month, otif, leadTimeDays, otifTarget, ltTargetDays }
  });

  return NextResponse.redirect(new URL(`/plant/${plantCode}/monthly/${month}`, req.url));
}
