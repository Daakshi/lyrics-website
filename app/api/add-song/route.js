export const dynamic = "force-dynamic";
export const runtime = "nodejs";
import { prisma } from "@/lib/prisma";
import { getAdmin, unauthorized } from "@/lib/adminSession";
import { generateUniqueSlug } from "@/lib/slugify";
import { uploadImage } from "@/lib/cloudinary";

export async function POST(req) {
  try {
    if (!(await getAdmin())) return unauthorized();

    const formData = await req.formData();
    const title = formData.get("title");
    const lyrics = formData.get("lyrics");
    const artist = formData.get("artist") || "";
    const youtubeUrl = formData.get("youtubeUrl")?.trim() || null;
    let imageUrl = formData.get("image") || "";
    const imageFile = formData.get("imageFile");

    // Upload to Cloudinary if an image file is provided
    if (imageFile && typeof imageFile === "object" && imageFile.name) {
      const bytes = await imageFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const uploadResult = await uploadImage(buffer);
      imageUrl = uploadResult.secure_url;
    }

    // Auto-generate a unique slug from the title
    const slug = await generateUniqueSlug(title || "untitled");

    const song = await prisma.song.create({
      data: {
        title: title || "",
        slug,
        lyrics: lyrics || "",
        artist: artist,
        image: imageUrl,
        youtubeUrl,
      },
    });

    return Response.json({ success: true, slug: song.slug });
  } catch (error) {
    console.error("[add-song] Error:", error);
    return Response.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
