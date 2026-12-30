import { prisma } from "@/lib/prisma";
import { getAdmin, unauthorized } from "@/lib/adminSession";
import { generateUniqueSlug } from "@/lib/slugify";
import { uploadImage, deleteImage, extractPublicId } from "@/lib/cloudinary";

export async function GET(req, { params }) {
  try {
    const { slug } = await params;
    const song = await prisma.song.findUnique({
      where: { slug: decodeURIComponent(slug) },
    });

    if (!song) {
      return Response.json(
        { success: false, message: "Song not found" },
        { status: 404 }
      );
    }

    return Response.json({ success: true, song });
  } catch (error) {
    console.error("[songs/[slug] GET] Error:", error);
    return Response.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(req, { params }) {
  try {
    if (!(await getAdmin())) return unauthorized();

    const { slug: rawSlug } = await params;
    const slug = decodeURIComponent(rawSlug);
    const formData = await req.formData();
    const title = formData.get("title");
    const lyrics = formData.get("lyrics");
    const artist = formData.get("artist") || "";
    const youtubeUrl = formData.get("youtubeUrl")?.trim() || null;
    let imageUrl = formData.get("image") || "";
    const imageFile = formData.get("imageFile");

    // Find the existing song by slug first
    const existing = await prisma.song.findUnique({
      where: { slug },
      select: { id: true, title: true, image: true },
    });

    if (!existing) {
      return Response.json(
        { success: false, message: "Song not found" },
        { status: 404 }
      );
    }

    // Upload to Cloudinary if an image file is provided
    if (imageFile && typeof imageFile === "object" && imageFile.name) {
      // Delete old Cloudinary image if it exists
      if (existing.image && existing.image.includes("res.cloudinary.com")) {
        try {
          const publicId = extractPublicId(existing.image);
          if (publicId) {
            await deleteImage(publicId);
          }
        } catch (err) {
          console.error("Failed to delete old image from Cloudinary:", err);
        }
      }

      const bytes = await imageFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const uploadResult = await uploadImage(buffer);
      imageUrl = uploadResult.secure_url;
    }

    // If the title changed, regenerate the slug
    let newSlug = slug;
    if (title && title !== existing.title) {
      newSlug = await generateUniqueSlug(title, existing.id);
    }

    const song = await prisma.song.update({
      where: { slug },
      data: {
        title: title || "",
        slug: newSlug,
        lyrics: lyrics || "",
        artist: artist,
        youtubeUrl,
        // Only update image if a new file or URL was supplied
        ...(imageUrl ? { image: imageUrl } : {}),
      },
    });

    return Response.json({ success: true, slug: song.slug });
  } catch (error) {
    console.error("[songs/[slug] PUT] Error:", error);
    return Response.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(req, { params }) {
  try {
    if (!(await getAdmin())) return unauthorized();

    const { slug: rawSlug } = await params;
    const slug = decodeURIComponent(rawSlug);

    // Find the song first to check for Cloudinary image
    const song = await prisma.song.findUnique({
      where: { slug },
      select: { image: true },
    });

    if (song && song.image && song.image.includes("res.cloudinary.com")) {
      try {
        const publicId = extractPublicId(song.image);
        if (publicId) {
          await deleteImage(publicId);
        }
      } catch (err) {
        console.error("Failed to delete image from Cloudinary on song deletion:", err);
      }
    }

    await prisma.song.delete({ where: { slug } });
    return Response.json({ success: true });
  } catch (error) {
    console.error("[songs/[slug] DELETE] Error:", error);
    return Response.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
