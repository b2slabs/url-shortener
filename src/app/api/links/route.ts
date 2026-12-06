import { randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const links = await prisma.link.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { clicks: true } } },
  });

  return NextResponse.json(links);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const url = body.url;

  if (typeof url !== "string" || url.length === 0) {
    return NextResponse.json({ error: "url is required" }, { status: 400 });
  }

  const slug = randomBytes(4).toString("base64url");

  const link = await prisma.link.create({
    data: { slug, url },
  });

  return NextResponse.json(link, { status: 201 });
}
