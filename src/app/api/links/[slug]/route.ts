import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const link = await prisma.link.findUnique({
    where: { slug },
    include: { clicks: { orderBy: { createdAt: "desc" } } },
  });

  if (!link) {
    return NextResponse.json({ error: "link not found" }, { status: 404 });
  }

  return NextResponse.json(link);
}
