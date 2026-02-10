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

  const where: any = {};
  if (plantCode) where.plant = { code: plantCode };

  const data = await prisma.actionItem.findMany({
    where,
    include: { plant: true, updates: true },
    orderBy: [{ critical: "desc" }, { dueDate: "asc" }]
  });

  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const body: any = await readBody(req);
  const plantCode = String(body.plantCode);
  const monthCreated = String(body.monthCreated);
  const title = String(body.title);
  const department = String(body.department);
  const owner = String(body.owner);
  const dueDate = new Date(String(body.dueDate));
  const kpiImpact = String(body.kpiImpact);
  const critical = body.critical === "on" || body.critical === true;
  const comment = String(body.comment ?? "");

  const plant = await prisma.plant.findUnique({ where: { code: plantCode } });
  if (!plant) return NextResponse.json({ error: "Plant not found" }, { status: 404 });

  await prisma.actionItem.create({
    data: {
      plantId: plant.id,
      monthCreated,
      title,
      department,
      owner,
      dueDate,
      kpiImpact,
      critical,
      comment,
      status: "NOT_STARTED"
    }
  });

  return NextResponse.redirect(new URL(`/plant/${plantCode}/monthly/${monthCreated}`, req.url));
}
