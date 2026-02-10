import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

async function readBody(req: Request) {
  const ct = req.headers.get("content-type") || "";
  if (ct.includes("application/json")) return await req.json();
  const fd = await req.formData();
  return Object.fromEntries(fd.entries());
}


export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const body: any = await readBody(req);
  const month = String(body.month);
  const status = String(body.status);
  const comment = String(body.comment ?? "");

  const upd = await prisma.actionUpdate.upsert({
    where: { actionId_month: { actionId: params.id, month } },
    update: { status, comment },
    create: { actionId: params.id, month, status, comment }
  });

  await prisma.actionItem.update({
    where: { id: params.id },
    data: { status, comment }
  });

  return NextResponse.json(upd);
}

export async function POST(req: Request, ctx: { params: { id: string } }) {
  await PATCH(req, ctx);
  const ref = req.headers.get("referer") || "/dashboard";
  return NextResponse.redirect(ref);
}
