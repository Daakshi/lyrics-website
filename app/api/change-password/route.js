import { prisma } from "@/lib/prisma";
import { getAdmin, startSession, unauthorized } from "@/lib/adminSession";

export async function POST(req) {
  try {
    const { oldPassword, newPassword } = await req.json();

    const admin = await getAdmin();
    if (!admin) return unauthorized();

    if (admin.password !== oldPassword) {
      return Response.json({ success: false, message: "Invalid old password" });
    }

    if (typeof newPassword !== "string" || newPassword.length < 4) {
      return Response.json(
        { success: false, message: "Password must be at least 4 characters" },
        { status: 400 }
      );
    }

    const updated = await prisma.admin.update({
      where: { id: admin.id },
      data: { password: newPassword },
    });

    // The change ended every session; keep this one going
    await startSession(updated);

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
