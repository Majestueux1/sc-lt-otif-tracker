import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const plants = await prisma.plant.findMany({ orderBy: { code: "asc" } });
  return NextResponse.json(plants);
}
