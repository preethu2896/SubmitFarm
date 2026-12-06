export type AllowedImageMime = 'image/png' | 'image/jpeg' | 'image/webp' | 'image/avif';
export type AllowedImageExt = 'png' | 'jpg' | 'webp' | 'avif';

export const MAX_DRAFT_ASSET_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_DRAFT_LOGOS = 1;
export const MAX_DRAFT_SCREENSHOTS = 4;

export interface InspectedImage {
  mimeType: AllowedImageMime;
  extension: AllowedImageExt;
  byteSize: number;
}

export class InvalidImageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidImageError';
  }
}

function matchesAscii(bytes: Uint8Array, offset: number, ascii: string): boolean {
  if (bytes.length < offset + ascii.length) return false;
  for (let i = 0; i < ascii.length; i += 1) {
    if (bytes[offset + i] !== ascii.charCodeAt(i)) return false;
  }
  return true;
}

export function inspectImageUpload(bytes: Uint8Array): InspectedImage {
  if (bytes.byteLength === 0) {
    throw new InvalidImageError('The selected file is empty.');
  }
  if (bytes.byteLength > MAX_DRAFT_ASSET_BYTES) {
    throw new InvalidImageError('Images must be 5 MB or smaller.');
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { mimeType: 'image/png', extension: 'png', byteSize: bytes.byteLength };
  }

  // JPEG: FF D8 FF
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mimeType: 'image/jpeg', extension: 'jpg', byteSize: bytes.byteLength };
  }

  // WebP: RIFF....WEBP
  if (bytes.length >= 12 && matchesAscii(bytes, 0, 'RIFF') && matchesAscii(bytes, 8, 'WEBP')) {
    return { mimeType: 'image/webp', extension: 'webp', byteSize: bytes.byteLength };
  }

  // AVIF: ....ftypavif or ....ftypavis
  if (
    bytes.length >= 12 &&
    matchesAscii(bytes, 4, 'ftyp') &&
    (matchesAscii(bytes, 8, 'avif') || matchesAscii(bytes, 8, 'avis'))
  ) {
    return { mimeType: 'image/avif', extension: 'avif', byteSize: bytes.byteLength };
  }

  throw new InvalidImageError('Only PNG, JPEG, WebP, or AVIF images are allowed.');
}

export function buildDraftAssetPath(
  profileId: string,
  draftId: string,
  assetId: string,
  extension: AllowedImageExt,
): string {
  return `${profileId}/${draftId}/${assetId}.${extension}`;
}
