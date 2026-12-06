import { useEffect, useRef, useState } from 'react';
import type { PromoBanner } from '../../types/portal';
import { PortalIcons } from './PortalIcons';

// Durasi tiap slide. Titik aktif terisi selama durasi ini, lalu slide maju (onAnimationEnd),
// jadi bar progres dan perpindahan slide selalu sinkron, termasuk saat dijeda.
const SLIDE_MS = 5000;
// Rasio banner: 4:1 di tablet/desktop, 2:1 di mobile (sisi kiri-kanan terpotong). Ukuran anjuran untuk admin ada di BANNER_SPEC.
export const BANNER_SPEC = { width: 1600, height: 400, safeWidth: 800 };

interface BannerCarouselProps {
  banners: PromoBanner[];
  /** Dipanggil saat banner bertujuan produk kelas diklik. Banner eksternal membuka tab baru sendiri. */
  onCourseBanner: (banner: PromoBanner) => void;
  className?: string;
}

export default function BannerCarousel({ banners, onCourseBanner, className = '' }: BannerCarouselProps) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const count = banners.length;

  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    if (count > 0 && active >= count) setActive(0);
  }, [active, count]);

  if (count === 0) return null;

  const goTo = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const idx = (i + count) % count;
    track.scrollTo({ left: idx * track.clientWidth, behavior: reduced ? 'auto' : 'smooth' });
    setActive(idx);
  };

  const onScroll = () => {
    const track = trackRef.current;
    if (!track || !track.clientWidth) return;
    const idx = Math.round(track.scrollLeft / track.clientWidth);
    if (idx !== active) setActive(idx);
  };

  const slideCls =
    'relative block aspect-[2/1] w-full shrink-0 snap-start overflow-hidden bg-[#d3e7fb] p-0 sm:aspect-[4/1]';

  return (
    <section
      aria-label="Banner promo"
      aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className={`relative ${className}`}
    >
      <div ref={trackRef} onScroll={onScroll} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto">
        {banners.map((banner, i) => {
          const img = (
            <img
              src={banner.imageUrl}
              alt={banner.title}
              width="1600"
              height="400"
              loading={i === 0 ? 'eager' : 'lazy'}
              className="h-full w-full object-cover"
            />
          );
          const common = {
            'aria-roledescription': 'slide',
            'aria-label': `${i + 1} dari ${count}: ${banner.title}`,
            tabIndex: i === active ? 0 : -1,
            className: slideCls,
          };
          return banner.targetType === 'external' && banner.externalUrl.trim() ? (
            <a key={banner.id} {...common} href={banner.externalUrl} target="_blank" rel="noopener noreferrer">
              {img}
            </a>
          ) : (
            <button key={banner.id} {...common} type="button" onClick={() => onCourseBanner(banner)}>
              {img}
            </button>
          );
        })}
      </div>

      {count > 1 && (
        <>
          {/* Panah hanya di layar besar; di mobile cukup geser */}
          {[
            { dir: -1, label: 'Banner sebelumnya', icon: PortalIcons.chevronLeft, pos: 'left-4' },
            { dir: 1, label: 'Banner berikutnya', icon: PortalIcons.chevronRight, pos: 'right-4' },
          ].map(({ dir, label, icon, pos }) => (
            <button
              key={label}
              type="button"
              onClick={() => goTo(active + dir)}
              aria-label={label}
              className={`absolute top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[10px] border-2 border-[#042c60] bg-[#fbfdff] text-[#042c60] transition-colors hover:bg-[#ffd83d] sm:flex ${pos}`}
            >
              {icon({ className: 'h-5 w-5' })}
            </button>
          ))}

          {/* Titik progres: tengah bawah gambar */}
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-[#042c60]/60 px-2 backdrop-blur-sm sm:bottom-4">
            {banners.map((banner, i) => {
              const current = i === active;
              return (
                <button
                  key={banner.id}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Tampilkan banner ${i + 1}: ${banner.title}`}
                  aria-current={current ? 'true' : undefined}
                  className="flex h-7 items-center px-1"
                >
                  <span
                    className={`relative block h-2 overflow-hidden rounded-full transition-[width] duration-300 ${
                      current ? 'w-8 bg-white/35' : 'w-2 bg-white/70 hover:bg-white'
                    }`}
                  >
                    {current && (
                      <span
                        key={active}
                        className="banner-progress absolute inset-0 rounded-full bg-[#ffd83d]"
                        style={{
                          animationDuration: `${SLIDE_MS}ms`,
                          animationPlayState: paused ? 'paused' : 'running',
                        }}
                        onAnimationEnd={() => goTo(active + 1)}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
