import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { verifyToken, unauthorizedResponse } from "@/lib/auth";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!verifyToken(req)) return unauthorizedResponse();

  try {
    const { id } = await params;
    const body = await req.json();

    const review = await prisma.review.update({
      where: { id },
      data: {
        name: body.name,
        quote: body.quote,
        trip: body.trip,
        avatar: body.avatar,
        source: body.source,
        rating: body.rating ? parseFloat(body.rating) : undefined,
        isFeatured: body.isFeatured,
      },
    });

    revalidatePath("/", "layout");
    return NextResponse.json(review);
  } catch (error) {
    console.error("Failed to update review:", error);
    return NextResponse.json({ error: "Failed to update review" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!verifyToken(req)) return unauthorizedResponse();

  try {
    const { id } = await params;
    await prisma.review.delete({
      where: { id },
    });
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete review:", error);
    return NextResponse.json({ error: "Failed to delete review" }, { status: 500 });
  }
}
