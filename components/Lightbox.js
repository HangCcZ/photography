import { useEffect, useLayoutEffect, useState } from 'react';

export default function Lightbox({ photo, onClose, onPrev, onNext }) {
  const [loaded, setLoaded] = useState(false);
  // Prefetch image without resetting loaded state to avoid flicker
  useEffect(() => {
    if (!photo) return;
    const img = new Image();
    img.src = photo.lightboxUrl || photo.cloudinaryUrl;
    // Use decode() when available to avoid flicker on paint
    if (img.decode) {
      img
        .decode()
        .then(() => setLoaded(true))
        .catch(() => setLoaded(true));
    } else {
      img.onload = () => setLoaded(true);
      img.onerror = () => setLoaded(true);
    }
    return () => {
      // cleanup handlers
      img.onload = null;
      img.onerror = null;
    };
  }, [photo]);
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, onPrev, onNext]);

  if (!photo) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}>
      <div
        className="relative w-10/12 flex flex-col bg-white rounded-lg shadow-2xl overflow-hidden"
        style={{
          maxWidth: '95vw',
          maxHeight: '95vh',
        }}
        onClick={(e) => e.stopPropagation()}>
        {/* Image Container - Fixed size for smooth transitions */}
        <div
          className="flex-1 bg-white relative overflow-hidden"
          style={{
            flex: 1,
            padding: '3rem 2rem',
          }}>
          {/* Placeholder (low-res) */}
          <img
            src={photo.blurUrl || photo.previewUrl || photo.cloudinaryUrl}
            alt={photo.alt || photo.title}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              opacity: loaded ? 0 : 1,
              transition: 'opacity 1000ms ease-in-out',
            }}
            aria-hidden={loaded ? 'true' : 'false'}
          />
          {/* Full-quality image */}
          <img
            src={photo.lightboxUrl || photo.cloudinaryUrl}
            alt={photo.alt || photo.title}
            style={{
              position: 'absolute',
              top: '4rem',
              left: '2rem',
              right: '2rem',
              bottom: '4rem',
              width: 'calc(100% - 4rem)',
              height: 'calc(100% - 8rem)',
              objectFit: 'contain',
              opacity: loaded ? 1 : 0,
              transition: 'opacity 1000ms ease-in-out',
            }}
            loading="eager"
            fetchpriority="high"
            decoding="async"
            srcSet={[
              (photo.lightboxUrl || photo.cloudinaryUrl) + ' 1600w',
              (photo.lightboxUrl || photo.cloudinaryUrl).replace(
                'w_1600',
                'w_2400'
              ) + ' 2400w',
              (photo.lightboxUrl || photo.cloudinaryUrl).replace(
                'w_1600',
                'w_3200'
              ) + ' 3200w',
            ].join(', ')}
            sizes="100vw"
            onLoad={() => setLoaded(true)}
          />
        </div>

        {/* Info Section */}
        <div className="flex-shrink-0 px-6 py-4 border-t border-gray-200">
          {photo.title && (
            <div className="text-sm font-medium text-gray-900 mb-3">
              {photo.title}
            </div>
          )}

          <div className="flex items-center gap-6 text-xs text-gray-600">
            {photo.camera && (
              <div
                className="flex items-center gap-2"
                title={photo.camera}
                aria-label={`Camera: ${photo.camera}`}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="w-4 h-4 flex-shrink-0 text-gray-700"
                  aria-hidden="true">
                  <path d="M4 7.5h3.5l1.5-2A2 2 0 0 1 10.1 5h3.8a2 2 0 0 1 1.1.5l1.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" />
                  <circle cx="12" cy="13" r="3.25" />
                </svg>
                <span>{photo.camera}</span>
              </div>
            )}

            {photo.location && (
              <div
                className="flex items-center gap-2"
                title={photo.location}
                aria-label={`Location: ${photo.location}`}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-4 h-4 flex-shrink-0 text-gray-500"
                  aria-hidden="true">
                  <path d="M12 2a7 7 0 00-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 00-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z" />
                </svg>
                <span>{photo.location}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Close Button - Outside */}
      <button
        aria-label="Close lightbox"
        onClick={onClose}
        className="absolute top-4 right-4 text-white bg-black/50 hover:bg-black/80 rounded-full p-3 transition">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="w-6 h-6">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      {/* Previous Button - Outside */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onPrev();
        }}
        aria-label="Previous photo"
        className="absolute left-4 top-1/2 -translate-y-1/2 text-white bg-black/50 hover:bg-black/80 rounded-full p-3 transition">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-6 h-6">
          <path d="M15.75 19.5l-7.5-7.5 7.5-7.5" />
        </svg>
      </button>

      {/* Next Button - Outside */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onNext();
        }}
        aria-label="Next photo"
        className="absolute right-4 top-1/2 -translate-y-1/2 text-white bg-black/50 hover:bg-black/80 rounded-full p-3 transition">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-6 h-6">
          <path d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
      </button>
    </div>
  );
}
