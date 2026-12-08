import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { verifyToken, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
  if (!verifyToken(req)) return unauthorizedResponse();

  try {
    const reviews = await prisma.review.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(reviews);
  } catch (error) {
    console.error("Failed to fetch reviews:", error);
    return NextResponse.json({ error: "Failed to fetch reviews" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!verifyToken(req)) return unauthorizedResponse();

  try {
    const body = await req.json();
    const review = await prisma.review.create({
      data: {
        name: body.name,
        quote: body.quote,
        trip: body.trip,
        avatar: body.avatar,
        source: body.source || "Google",
        rating: parseFloat(body.rating) || 5.0,
        isFeatured: body.isFeatured || false,
      },
    });
    revalidatePath("/", "layout");
    return NextResponse.json(review);
  } catch (error) {
    console.error("Failed to create review:", error);
    return NextResponse.json({ error: "Failed to create review" }, { status: 500 });
  }
}
