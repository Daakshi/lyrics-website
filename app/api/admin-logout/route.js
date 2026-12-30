import { endSession } from "@/lib/adminSession";

export async function POST() {
  await endSession();
  return Response.json({ success: true });
}
