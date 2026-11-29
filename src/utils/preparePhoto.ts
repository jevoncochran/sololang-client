// Matches the longest side the AI service shrinks photos to, so nothing is lost by doing it here.
export const MAX_PHOTO_SIDE = 2048;
const JPEG_QUALITY = 0.9;

export class PhotoReadError extends Error {}

// Chrome and Firefox can't decode HEIC, the format iPhones save photos in by default, so those
// files go through a converter. It is large (a WebAssembly decoder), so it is only downloaded
// when someone actually picks a HEIC file.
async function decodeHeic(file: File): Promise<ImageBitmap> {
  const { heicTo } = await import('heic-to');
  return heicTo({
    blob: file,
    type: 'bitmap',
    options: { imageOrientation: 'from-image' },
  });
}

async function decodePhoto(file: File): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    // The browser couldn't read it directly. If it is a HEIC, convert it; anything else
    // really isn't a photo we can use.
    try {
      const { isHeic } = await import('heic-to');
      if (await isHeic(file)) return await decodeHeic(file);
    } catch {
      throw new PhotoReadError(
        "We couldn't convert that HEIC photo. Try a JPEG or PNG image instead.",
      );
    }
    throw new PhotoReadError(
      "We couldn't read that file as a photo. Try a JPEG or PNG image.",
    );
  }
}

/**
 * Shrinks a photo on the device before it is uploaded. Phone photos are often 5-10 MB; at
 * 2048 px they are a few hundred KB, which uploads far faster on mobile data. The photo is
 * also turned upright and re-encoded as a plain JPEG, which drops its metadata (including GPS
 * location) so that never leaves the device. A photo already smaller than the limit is never
 * enlarged. The result is a new in-memory file; the original is left untouched.
 */
export async function preparePhoto(file: File): Promise<File> {
  const bitmap = await decodePhoto(file);

  try {
    const scale = Math.min(
      1,
      MAX_PHOTO_SIDE / Math.max(bitmap.width, bitmap.height),
    );
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new PhotoReadError('Your browser could not process that photo.');
    }
    // Transparent pixels would turn black in a JPEG, so put them on white paper.
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
    context.drawImage(bitmap, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY),
    );
    if (!blob) {
      throw new PhotoReadError('Your browser could not process that photo.');
    }
    // The original file name is dropped: it can contain personal details and isn't needed.
    return new File([blob], 'photo.jpg', { type: 'image/jpeg' });
  } finally {
    bitmap.close();
  }
}
