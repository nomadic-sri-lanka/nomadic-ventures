import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { verifyToken, unauthorizedResponse } from "@/lib/auth";

const ALLOWED_ROLES = new Set(["admin", "superadmin", "editor"]);
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// PUT update an admin user
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!verifyToken(req)) return unauthorizedResponse();

  try {
    const { id } = await params;
    const body = await req.json();
    const { name, email, role, password } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "User ID is required" }, { status: 400 });
    }

    const dataToUpdate: Record<string, string> = {};
    if (name) dataToUpdate.name = String(name).trim();
    if (email) {
      const normalizedEmail = String(email).toLowerCase().trim();
      if (!EMAIL_PATTERN.test(normalizedEmail)) {
        return NextResponse.json(
          { success: false, error: "Please provide a valid email address" },
          { status: 400 }
        );
      }
      dataToUpdate.email = normalizedEmail;
    }
    if (role) {
      const normalizedRole = String(role).toLowerCase().trim();
      if (!ALLOWED_ROLES.has(normalizedRole)) {
        return NextResponse.json(
          { success: false, error: "Invalid role specified" },
          { status: 400 }
        );
      }
      dataToUpdate.role = normalizedRole;
    }

    // Only update password if provided
    if (password && password.trim() !== "") {
      if (password.length < 8) {
        return NextResponse.json(
          { success: false, error: "Password must be at least 8 characters" },
          { status: 400 }
        );
      }
      const salt = await bcrypt.genSalt(10);
      dataToUpdate.password_hash = await bcrypt.hash(password, salt);
    }

    const updatedUser = await prisma.admin_users.update({
      where: { id },
      data: dataToUpdate,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        created_at: true,
      }
    });

    return NextResponse.json({ success: true, user: updatedUser });
  } catch (error: any) {
    console.error("Error updating admin user:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update admin user" },
      { status: 500 }
    );
  }
}

// DELETE an admin user
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = verifyToken(req);
  if (!admin) return unauthorizedResponse();

  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json({ success: false, error: "User ID is required" }, { status: 400 });
    }

    if (admin.id === id) {
      return NextResponse.json(
        { success: false, error: "You cannot delete your own active admin account" },
        { status: 400 }
      );
    }

    await prisma.admin_users.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting admin user:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete admin user" },
      { status: 500 }
    );
  }
}
