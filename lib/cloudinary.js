import { v2 as cloudinary } from 'cloudinary';

const configured = (() => {
  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    return false;
  }
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  return true;
})();

export const isConfigured = configured;

// Helper: build a Cloudinary URL with width transform (auto format/quality)
export function buildPreviewUrl(publicId, width) {
  return cloudinary.url(publicId, {
    secure: true,
    transformation: [
      { width, crop: 'scale' },
      // Fixed quality for consistency
      { fetch_format: 'auto', quality: 85 },
      // Slight sharpening helps small previews
      { effect: 'sharpen:50' },
    ],
  });
}

// Helper: ultra-low-res blurred placeholder
export function buildBlurPreviewUrl(publicId, width = 40) {
  return cloudinary.url(publicId, {
    secure: true,
    transformation: [
      { width, crop: 'scale' },
      { fetch_format: 'auto', quality: 30 },
      { effect: 'blur:1000' },
    ],
  });
}

// Helper: larger image for Lightbox
export function buildLightboxUrl(publicId, width = 1600) {
  return cloudinary.url(publicId, {
    secure: true,
    transformation: [
      { width, crop: 'scale' },
      // Serve optimal format and sharpness across DPRs
      { fetch_format: 'auto', quality: 85, dpr: 'auto' },
      // Progressive rendering for perceived speed
      { flags: 'progressive' },
    ],
  });
}

// Fetch latest photos; optionally filter by tag/category
export async function listPhotos({ tag, folder, max = 50 } = {}) {
  if (!configured) return [];
  let resources;
  const folderExpr =
    folder || process.env.CLOUDINARY_FOLDER
      ? `folder=${folder || process.env.CLOUDINARY_FOLDER}`
      : '';
  if (tag || folderExpr) {
    const exprParts = [];
    if (tag) exprParts.push(`tags=${tag}`);
    if (folderExpr) exprParts.push(folderExpr);
    const expr = exprParts.join(' AND ') || 'resource_type:image';
    resources = await cloudinary.search
      .expression(expr)
      .with_field('context')
      .with_field('image_metadata')
      .with_field('metadata')
      .max_results(max)
      .execute()
      .then((r) => r.resources);
  } else {
    // By default pull from all images
    resources = await cloudinary.search
      .expression('resource_type:image')
      .with_field('metadata')
      .max_results(max)
      .execute()
      .then((r) => r.resources);
  }

  return resources.map((r) => {
    return {
      id: r.public_id,
      category: r?.context?.photoCategory || 'Uncategorized',
      cloudinaryUrl: cloudinary.url(r.public_id, { secure: true }),
      previewUrl: buildPreviewUrl(r.public_id, 600),
      blurUrl: buildBlurPreviewUrl(r.public_id, 40),
      lightboxUrl: buildLightboxUrl(r.public_id, 1600),
      width: r.width,
      height: r.height,
      alt: r?.context?.alt || r.public_id,
      title: r?.context?.caption || '',
      camera: r?.context?.camera || '',
      location: r?.context?.location || '',
    };
  });
}
