import { getAdmin, unauthorized } from "@/lib/adminSession";

export async function POST(req) {
  try {
    const { password } = await req.json();

    const admin = await getAdmin();
    if (!admin) return unauthorized();

    if (admin.password === password) {
      return Response.json({ success: true });
    }

    return Response.json({ success: false, message: "Invalid password" });
  } catch (error) {
    return Response.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
