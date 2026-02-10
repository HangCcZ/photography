import { useState, useMemo } from 'react';
import Lightbox from './Lightbox';

export default function Gallery({ photos }) {
  const [filter, setFilter] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(photos.map((p) => p.category)))],
    [photos]
  );

  const filtered = photos.filter((p) =>
    filter === 'All' ? true : p.category === filter
  );

  const openLightbox = (index) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);
  const prev = () =>
    setLightboxIndex((i) => (i === 0 ? filtered.length - 1 : i - 1));
  const next = () =>
    setLightboxIndex((i) => (i === filtered.length - 1 ? 0 : i + 1));

  return (
    <section className="max-w-[var(--max-w)] mx-auto px-6 py-12">
      <div className="mb-6 flex flex-wrap gap-3">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-3 py-1 rounded-full text-sm ${
              filter === cat
                ? 'bg-black text-white'
                : 'bg-gray-100 text-slate-700'
            }`}>
            {cat}
          </button>
        ))}
      </div>

      {filtered.length <= 3 ? (
        <div key={filter} className="flex flex-wrap gap-6">
          {filtered.map((p, idx) => {
            const itemClasses =
              'fade-up w-full sm:max-w-[calc((100%-24px)/2)] lg:max-w-[calc((100%-48px)/3)]';
            return (
              <div key={p.id} className={itemClasses}>
                <button
                  className="block w-full text-left"
                  onClick={() => openLightbox(idx)}
                  onMouseEnter={() => {
                    const img = new Image();
                    img.src = p.lightboxUrl || p.cloudinaryUrl;
                  }}
                  onFocus={() => {
                    const img = new Image();
                    img.src = p.lightboxUrl || p.cloudinaryUrl;
                  }}>
                  <div
                    className="photo-surface"
                    style={{
                      position: 'relative',
                      aspectRatio:
                        p.width && p.height
                          ? `${p.width} / ${p.height}`
                          : undefined,
                    }}>
                    <img
                      loading="lazy"
                      src={p.previewUrl || p.cloudinaryUrl}
                      alt={p.alt || 'Photo'}
                      style={{ width: '100%', height: 'auto' }}
                      srcSet={[
                        (p.previewUrl || p.cloudinaryUrl) + ' 600w',
                        p.cloudinaryUrl + ' 1200w',
                      ].join(', ')}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div key={filter} className="masonry-columns">
          {filtered.map((p, idx) => {
            const itemClasses = 'fade-up';

            return (
              <div key={p.id} className={`masonry-item ${itemClasses}`}>
                <button
                  className="block w-full text-left"
                  onClick={() => openLightbox(idx)}
                  onMouseEnter={() => {
                    // Warm up the lightbox image in browser cache
                    const img = new Image();
                    img.src = p.lightboxUrl || p.cloudinaryUrl;
                  }}
                  onFocus={() => {
                    const img = new Image();
                    img.src = p.lightboxUrl || p.cloudinaryUrl;
                  }}>
                  <div
                    className="photo-surface"
                    style={{
                      position: 'relative',
                      aspectRatio:
                        p.width && p.height
                          ? `${p.width} / ${p.height}`
                          : undefined,
                    }}>
                    <img
                      loading="lazy"
                      src={p.previewUrl || p.cloudinaryUrl}
                      alt={p.alt || 'Photo'}
                      style={{ width: '100%', height: 'auto' }}
                      srcSet={[
                        (p.previewUrl || p.cloudinaryUrl) + ' 600w',
                        p.cloudinaryUrl + ' 1200w',
                      ].join(', ')}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {lightboxIndex !== null && (
        <Lightbox
          photo={filtered[lightboxIndex]}
          onClose={closeLightbox}
          onPrev={prev}
          onNext={next}
        />
      )}
    </section>
  );
}
