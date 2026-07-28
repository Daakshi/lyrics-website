/**
 * Extract YouTube video ID from various URL formats.
 * Supports:
 *   - https://www.youtube.com/watch?v=VIDEO_ID
 *   - https://youtube.com/watch?v=VIDEO_ID
 *   - https://youtu.be/VIDEO_ID
 *   - https://www.youtube.com/embed/VIDEO_ID
 *
 * @param {string} url - A YouTube URL
 * @returns {string|null} The video ID, or null if invalid
 */
export function extractYouTubeId(url) {
  if (!url || typeof url !== "string") return null;

  try {
    const trimmed = url.trim();

    // youtu.be/VIDEO_ID
    const shortMatch = trimmed.match(
      /(?:https?:\/\/)?(?:www\.)?youtu\.be\/([a-zA-Z0-9_-]{11})/
    );
    if (shortMatch) return shortMatch[1];

    // youtube.com/watch?v=VIDEO_ID or youtube.com/embed/VIDEO_ID
    const longMatch = trimmed.match(
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/(?:watch\?.*v=|embed\/)([a-zA-Z0-9_-]{11})/
    );
    if (longMatch) return longMatch[1];

    return null;
  } catch {
    return null;
  }
}
