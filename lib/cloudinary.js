import { v2 as cloudinary } from "cloudinary";

// Configure the Cloudinary SDK using environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

/**
 * Uploads a file buffer to Cloudinary via upload_stream.
 * @param {Buffer} fileBuffer - The buffer of the image file to upload.
 * @param {string} [folder="lyrics-website"] - The folder in Cloudinary to store the image in.
 * @returns {Promise<object>} - Resolves with the Cloudinary upload result object.
 */
export function uploadImage(fileBuffer, folder = "lyrics-website") {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder },
      (error, result) => {
        if (error) {
          return reject(error);
        }
        resolve(result);
      }
    );
    uploadStream.end(fileBuffer);
  });
}

/**
 * Deletes an image from Cloudinary using its public_id.
 * @param {string} publicId - The public ID of the image to destroy.
 * @returns {Promise<object>} - Resolves with the Cloudinary deletion result.
 */
export async function deleteImage(publicId) {
  return cloudinary.uploader.destroy(publicId);
}

/**
 * Parses a Cloudinary secure_url and extracts the public_id.
 * Strips everything before "/upload/", strips any leading version segment (v123456/),
 * and strips the file extension.
 * @param {string} url - The secure Cloudinary URL.
 * @returns {string} - The extracted public_id.
 */
export function extractPublicId(url) {
  if (!url || typeof url !== "string") return "";
  const parts = url.split("/upload/");
  if (parts.length < 2) return "";
  
  // Get everything after '/upload/'
  const publicIdWithVersion = parts.slice(1).join("/upload/");
  
  // Remove version prefix if present (e.g., 'v123456789/')
  const cleanPublicId = publicIdWithVersion.replace(/^v\d+\//, "");
  
  // Remove file extension
  const lastDotIndex = cleanPublicId.lastIndexOf(".");
  if (lastDotIndex !== -1) {
    return cleanPublicId.substring(0, lastDotIndex);
  }
  return cleanPublicId;
}
