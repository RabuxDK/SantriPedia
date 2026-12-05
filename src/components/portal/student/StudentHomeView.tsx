import { useCallback, useEffect, useRef, useState } from 'react';
import { formatRupiah } from '../../../lib/certificate';
import { getCourseProgress, hasPaidCourseAccess } from '../../../services/portalApi';
import type { PortalCourse, PortalStoreState, PromoBanner } from '../../../types/portal';
import HorizontalRail from '../HorizontalRail';
import { PortalIcons } from '../PortalIcons';

interface StudentHomeViewProps {
  state: PortalStoreState;
  userId: string;
  cartCourseIds: string[];
  onOpenCourse: (courseId: string) => void;
  onAddToCart: (courseId: string) => void;
  onRemoveFromCart: (courseId: string) => void;
  onBuyNow: (courseId: string) => void;
  onOpenCart: () => void;
  onGoMyCourses: () => void;
  onGoTransactions: () => void;
}

const AUTO_SLIDE_MS = 4500;

export default function StudentHomeView({
  state,
  userId,
  cartCourseIds,
  onOpenCourse,
  onAddToCart,
  onRemoveFromCart,
  onBuyNow,
  onOpenCart,
  onGoMyCourses,
  onGoTransactions,
}: StudentHomeViewProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedCourseId, setHighlightedCourseId] = useState<string | null>(null);
  const bannerTrackRef = useRef<HTMLDivElement>(null);

  const activeBanners: PromoBanner[] = [...(state.banners ?? [])]
    .filter((b) => b.active)
    .sort((a, b) => a.order - b.order);

  const bannerCount = activeBanners.length;

  useEffect(() => {
    if (activeSlide >= bannerCount && bannerCount > 0) {
      setActiveSlide(0);
    }
  }, [activeSlide, bannerCount]);

  const scrollBannerToIndex = useCallback((index: number) => {
    const track = bannerTrackRef.current;
    if (!track) return;
    const slides = track.querySelectorAll<HTMLElement>('[data-banner-slide]');
    const target = slides[index];
    if (!target) return;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const nextLeft = Math.min(target.offsetLeft, maxScroll);
    track.scrollTo({ left: nextLeft, behavior: 'smooth' });
    setActiveSlide(index);
  }, []);

  useEffect(() => {
    if (paused || bannerCount <= 1) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = window.setInterval(() => {
      const track = bannerTrackRef.current;
      if (!track) return;
      const slides = track.querySelectorAll<HTMLElement>('[data-banner-slide]');
      if (slides.length <= 1) return;

      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
      if (atEnd) {
        track.scrollTo({ left: 0, behavior: 'smooth' });
        setActiveSlide(0);
        return;
      }

      setActiveSlide((prev) => {
        const nextIdx = (prev + 1) % slides.length;
        const target = slides[nextIdx];
        if (target) {
          const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
          track.scrollTo({ left: Math.min(target.offsetLeft, maxScroll), behavior: 'smooth' });
        }
        return nextIdx;
      });
    }, AUTO_SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [paused, bannerCount]);

  useEffect(() => {
    if (!highlightedCourseId) return;
    const timer = window.setTimeout(() => setHighlightedCourseId(null), 2600);
    return () => window.clearTimeout(timer);
  }, [highlightedCourseId]);

  const handleBannerScroll = () => {
    const track = bannerTrackRef.current;
    if (!track) return;
    const slides = Array.from(track.querySelectorAll<HTMLElement>('[data-banner-slide]'));
    if (slides.length === 0) return;
    let closestIdx = 0;
    let minDist = Infinity;
    for (let i = 0; i < slides.length; i++) {
      const dist = Math.abs(slides[i].offsetLeft - track.scrollLeft);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = i;
      }
    }
    setActiveSlide(closestIdx);
  };

  const publishedCourses = state.courses.filter((c) => c.status === 'published');
  const paidCourses = publishedCourses
    .filter((c) => hasPaidCourseAccess(state, userId, c.id))
    .map((course) => {
      const enrollment = state.enrollments.find((e) => e.userId === userId && e.courseId === course.id);
      const progress = getCourseProgress(course, enrollment);
      const nextVideo =
        course.videos.find((v) => !enrollment?.watchedVideoIds.includes(v.id)) ?? course.videos[0] ?? null;
      return { course, progress, nextVideo };
    })
    .sort((a, b) => {
      const rank = (p: number) => (p > 0 && p < 100 ? 0 : p === 0 ? 1 : 2);
      return rank(a.progress.percent) - rank(b.progress.percent);
    });

  const categories = ['Semua', ...Array.from(new Set(publishedCourses.map((c) => c.category)))];

  const filteredProducts = publishedCourses.filter((course) => {
    if (selectedCategory !== 'Semua' && course.category !== selectedCategory) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      course.title.toLowerCase().includes(q) ||
      course.category.toLowerCase().includes(q) ||
      course.description.toLowerCase().includes(q)
    );
  });

  const getPendingTrx = (courseId: string) =>
    state.transactions.find((t) => t.userId === userId && t.courseId === courseId && t.status === 'pending');

  const scrollToProducts = () => {
    document.getElementById('produk-kelas')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleBannerCourseClick = (courseId: string | null) => {
    if (!courseId) {
      scrollToProducts();
      return;
    }
    if (hasPaidCourseAccess(state, userId, courseId)) {
      onOpenCourse(courseId);
      return;
    }
    setSelectedCategory('Semua');
    setSearchQuery('');
    setHighlightedCourseId(courseId);
    window.setTimeout(() => {
      const cardEl = document.getElementById(`product-card-${courseId}`);
      if (cardEl) {
        cardEl.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
      } else {
        scrollToProducts();
      }
    }, 60);
  };

  const prevBanner = () => {
    if (bannerCount <= 1) return;
    scrollBannerToIndex((activeSlide - 1 + bannerCount) % bannerCount);
  };

  const nextBanner = () => {
    if (bannerCount <= 1) return;
    scrollBannerToIndex((activeSlide + 1) % bannerCount);
  };

  return (
    <div className="space-y-7">
      {/* Section 1: Banner Promo Landscape Image-Only Clickable Auto-Slide */}
      {bannerCount > 0 && (
        <section
          aria-label="Banner promo"
          aria-roledescription="carousel"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
          onTouchStart={() => setPaused(true)}
          onTouchEnd={() => setPaused(false)}
          className="relative"
        >
          <div
            ref={bannerTrackRef}
            onScroll={handleBannerScroll}
            className="no-scrollbar flex snap-x snap-mandatory gap-3.5 overflow-x-auto scroll-smooth"
          >
            {activeBanners.map((banner) => {
              const sizeCls =
                bannerCount === 1
                  ? 'w-full max-w-[780px]'
                  : 'w-full sm:w-[82%] md:w-[68%] xl:w-[50%] 2xl:w-[46%]';
              const frameCls = `group relative block shrink-0 snap-start overflow-hidden rounded-[18px] border border-[#042c60]/12 bg-[#edf5ff] aspect-[16/7] sm:aspect-[21/8] max-h-[170px] sm:max-h-[195px] lg:max-h-[210px] ${sizeCls}`;

              const imgEl = (
                <img
                  src={banner.imageUrl}
                  alt={banner.title}
                  width="960"
                  height="365"
                  className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transition-none"
                />
              );

              if (banner.targetType === 'external' && banner.externalUrl.trim()) {
                return (
                  <a
                    key={banner.id}
                    data-banner-slide
                    href={banner.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={banner.title}
                    title={banner.title}
                    className={frameCls}
                  >
                    {imgEl}
                  </a>
                );
              }

              return (
                <button
                  key={banner.id}
                  data-banner-slide
                  type="button"
                  onClick={() => handleBannerCourseClick(banner.targetCourseId)}
                  aria-label={banner.title}
                  title={banner.title}
                  className={`${frameCls} p-0 text-left`}
                >
                  {imgEl}
                </button>
              );
            })}
          </div>

          {bannerCount > 1 && (
            <div className="mt-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1" role="tablist" aria-label="Indikator banner promo">
                {activeBanners.map((banner, idx) => {
                  const current = idx === activeSlide;
                  return (
                    <button
                      key={banner.id}
                      type="button"
                      role="tab"
                      aria-selected={current}
                      aria-label={`Banner ${idx + 1}: ${banner.title}`}
                      onClick={() => scrollBannerToIndex(idx)}
                      className="flex h-9 items-center justify-center px-1"
                    >
                      <span
                        className={`block h-2 rounded-full transition-all duration-300 ${
                          current ? 'w-6 bg-[#042c60]' : 'w-2 bg-[#042c60]/25 hover:bg-[#042c60]/50'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={prevBanner}
                  aria-label="Banner sebelumnya"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#042c60]/20 bg-white text-[#042c60] transition-colors hover:bg-[#edf5ff]"
                >
                  {PortalIcons.chevronLeft({ className: 'h-4 w-4' })}
                </button>
                <button
                  type="button"
                  onClick={nextBanner}
                  aria-label="Banner berikutnya"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#042c60]/20 bg-white text-[#042c60] transition-colors hover:bg-[#edf5ff]"
                >
                  {PortalIcons.chevronRight({ className: 'h-4 w-4' })}
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Section 2: Lanjutkan Kelas (Compact Horizontal Rail) */}
      <section aria-labelledby="continue-learning-heading">
        {paidCourses.length === 0 ? (
          <div>
            <h2 id="continue-learning-heading" className="font-display text-lg text-[#042c60] sm:text-xl">
              Lanjutkan Kelas
            </h2>
            <div className="mt-3 rounded-[18px] border border-dashed border-[#042c60]/25 bg-white p-6 text-center">
              <p className="text-sm font-bold text-[#042c60]">Belum ada kelas yang sedang dipelajari</p>
              <p className="mx-auto mt-1 max-w-md text-xs text-[#47617f]">
                Pilih kelas pada Produk Kelas di bawah, selesaikan pembayaran, lalu lanjutkan menonton materi video di sini.
              </p>
              <button
                type="button"
                onClick={scrollToProducts}
                className="mt-3.5 inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#042c60] px-5 text-xs font-bold text-[#ffe95c] transition-colors hover:bg-[#032244]"
              >
                Pilih Produk Kelas
              </button>
            </div>
          </div>
        ) : (
          <HorizontalRail
            ariaLabel="Lanjutkan Kelas"
            scrollStep={310}
            headerLeft={
              <h2 id="continue-learning-heading" className="font-display text-lg text-[#042c60] sm:text-xl">
                Lanjutkan Kelas
              </h2>
            }
            headerRight={
              <button
                type="button"
                onClick={onGoMyCourses}
                className="inline-flex min-h-[40px] items-center rounded-full border border-[#042c60]/20 bg-white px-3.5 text-xs font-bold text-[#042c60] transition-colors hover:bg-[#edf5ff]"
              >
                Semua ({paidCourses.length})
              </button>
            }
          >
            {paidCourses.map(({ course, progress, nextVideo }) => (
              <article
                key={course.id}
                className="flex w-[285px] shrink-0 snap-start overflow-hidden rounded-[16px] border border-[#042c60]/12 bg-white sm:w-[310px]"
              >
                <div className="relative w-[92px] shrink-0 overflow-hidden bg-[#edf5ff]">
                  <img
                    src={course.coverImage}
                    alt={`Sampul ${course.title}`}
                    width="184"
                    height="220"
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-between p-3">
                  <div>
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="truncate text-[11px] font-bold text-[#0b5e8a]">{course.category}</span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          progress.percent === 100
                            ? 'bg-[#dff7ec] text-[#0e603b]'
                            : 'bg-[#ddf4ff] text-[#0b5e8a]'
                        }`}
                      >
                        {progress.percent}%
                      </span>
                    </div>
                    <h3 className="mt-0.5 truncate text-sm font-bold text-[#042c60]">{course.title}</h3>
                    <p className="mt-0.5 truncate text-[11px] font-medium text-[#47617f]">
                      {progress.percent === 100
                        ? `${progress.totalCount} materi selesai`
                        : nextVideo
                          ? nextVideo.title
                          : `${progress.watchedCount}/${progress.totalCount} video`}
                    </p>
                  </div>

                  <div className="mt-2.5">
                    <div
                      className="h-1.5 w-full overflow-hidden rounded-full bg-[#edf5ff]"
                      role="progressbar"
                      aria-valuenow={progress.percent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`Progres ${course.title}`}
                    >
                      <div
                        className={`h-full rounded-full transition-[width] duration-300 ${
                          progress.percent === 100 ? 'bg-[#0e603b]' : 'bg-[#0b7ab8]'
                        }`}
                        style={{ width: `${progress.percent}%` }}
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#47617f]">
                        {progress.watchedCount}/{progress.totalCount} video
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenCourse(course.id)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#042c60] px-3.5 text-xs font-bold text-[#ffe95c] transition-colors hover:bg-[#032244]"
                      >
                        {PortalIcons.playCircle({ className: 'h-3.5 w-3.5' })}
                        <span>{progress.percent === 100 ? 'Ulangi' : 'Lanjut'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </HorizontalRail>
        )}
      </section>

      {/* Section 3: Produk Kelas (Compact Horizontal Rail) */}
      <section
        id="produk-kelas"
        aria-labelledby="course-products-heading"
        className="border-t border-dashed border-[#042c60]/15 pt-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter kategori produk kelas">
            {categories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`min-h-[38px] rounded-full border px-3.5 text-xs font-bold transition-colors ${
                    active
                      ? 'border-[#042c60] bg-[#042c60] text-[#ffe95c]'
                      : 'border-[#7a92ad]/65 bg-white text-[#042c60] hover:bg-[#edf5ff]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:max-w-[260px]">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#47617f]">
              {PortalIcons.search({ className: 'h-4 w-4' })}
            </span>
            <label htmlFor="home-product-search" className="sr-only">
              Cari produk kelas
            </label>
            <input
              id="home-product-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari produk kelas..."
              className="min-h-[40px] w-full rounded-full border border-[#647c99]/70 bg-white pl-9 pr-3.5 text-xs font-medium text-[#042c60] placeholder:text-[#47617f]/80 focus:border-[#042c60] focus:outline-none"
            />
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="mt-4 rounded-[18px] border border-dashed border-[#042c60]/25 bg-white p-6 text-center">
            <p className="text-sm font-bold text-[#042c60]">Produk kelas tidak ditemukan</p>
            <p className="mt-1 text-xs text-[#47617f]">
              Ubah kategori atau kata kunci pencarian untuk melihat seluruh katalog kelas Santri Pedia.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('Semua');
                setSearchQuery('');
              }}
              className="mt-3.5 inline-flex min-h-[40px] items-center rounded-full border border-[#042c60] bg-white px-4 text-xs font-bold text-[#042c60] hover:bg-[#edf5ff]"
            >
              Tampilkan Semua Kelas
            </button>
          </div>
        ) : (
          <HorizontalRail
            ariaLabel="Produk Kelas"
            scrollStep={270}
            className="mt-4"
            headerLeft={
              <h2 id="course-products-heading" className="font-display text-lg text-[#042c60] sm:text-xl">
                Produk Kelas
              </h2>
            }
          >
            {filteredProducts.map((course: PortalCourse) => {
              const owned = hasPaidCourseAccess(state, userId, course.id);
              const pendingTrx = getPendingTrx(course.id);
              const inCart = cartCourseIds.includes(course.id);
              const highlighted = highlightedCourseId === course.id;

              return (
                <article
                  key={course.id}
                  id={`product-card-${course.id}`}
                  className={`flex w-[242px] shrink-0 snap-start flex-col overflow-hidden rounded-[16px] border bg-white transition-shadow sm:w-[260px] ${
                    highlighted
                      ? 'border-[#042c60] ring-2 ring-[#ffe95c] ring-offset-2'
                      : 'border-[#042c60]/12'
                  }`}
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#edf5ff]">
                    <img
                      src={course.coverImage}
                      alt={`Sampul ${course.title}`}
                      width="520"
                      height="292"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-[#042c60] px-2.5 py-0.5 text-[10px] font-bold text-[#ffe95c]">
                      {course.category}
                    </span>
                    {owned && (
                      <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#dff7ec] px-2.5 py-0.5 text-[10px] font-bold text-[#0e603b]">
                        {PortalIcons.checkCircle({ className: 'h-3 w-3' })}
                        <span>Dimiliki</span>
                      </span>
                    )}
                    {!owned && pendingTrx && (
                      <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#fef3c7] px-2.5 py-0.5 text-[10px] font-bold text-[#854d0e]">
                        {PortalIcons.clock({ className: 'h-3 w-3' })}
                        <span>Pending</span>
                      </span>
                    )}
                    {!owned && !pendingTrx && inCart && (
                      <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#ddf4ff] px-2.5 py-0.5 text-[10px] font-bold text-[#0b5e8a]">
                        {PortalIcons.cart({ className: 'h-3 w-3' })}
                        <span>Di Keranjang</span>
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-3.5">
                    <p className="truncate text-[11px] font-semibold text-[#47617f]">
                      {course.videos.length} video · {course.level}
                    </p>
                    <h3 className="mt-0.5 line-clamp-1 text-[15px] font-bold text-[#042c60]">{course.title}</h3>
                    <p className="mt-1 line-clamp-2 flex-1 text-xs leading-relaxed text-[#47617f]">
                      {course.description}
                    </p>

                    <p className="mt-2.5 text-base font-extrabold text-[#042c60]">{formatRupiah(course.price)}</p>

                    <div className="mt-3 flex gap-1.5">
                      {owned ? (
                        <button
                          type="button"
                          onClick={() => onOpenCourse(course.id)}
                          className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#042c60] px-3 text-xs font-bold text-[#ffe95c] transition-colors hover:bg-[#032244]"
                        >
                          {PortalIcons.playCircle({ className: 'h-3.5 w-3.5' })}
                          <span>Lanjut Belajar</span>
                        </button>
                      ) : pendingTrx ? (
                        <button
                          type="button"
                          onClick={onGoTransactions}
                          className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[#042c60] bg-white px-3 text-xs font-bold text-[#042c60] transition-colors hover:bg-[#edf5ff]"
                        >
                          {PortalIcons.receipt({ className: 'h-3.5 w-3.5' })}
                          <span>Lihat Tagihan</span>
                        </button>
                      ) : inCart ? (
                        <>
                          <button
                            type="button"
                            onClick={onOpenCart}
                            className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#042c60] px-3 text-xs font-bold text-[#ffe95c] transition-colors hover:bg-[#032244]"
                          >
                            {PortalIcons.cart({ className: 'h-3.5 w-3.5' })}
                            <span>Keranjang</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveFromCart(course.id)}
                            aria-label={`Keluarkan ${course.title} dari keranjang`}
                            className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-[#991b1b]/35 bg-white px-3 text-xs font-bold text-[#991b1b] transition-colors hover:bg-[#fee2e2]"
                          >
                            Hapus
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => onAddToCart(course.id)}
                            aria-label={`Tambah ${course.title} ke keranjang`}
                            className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-full border border-[#042c60] bg-white px-3 text-xs font-bold text-[#042c60] transition-colors hover:bg-[#edf5ff]"
                          >
                            {PortalIcons.cart({ className: 'h-3.5 w-3.5' })}
                            <span>+</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onBuyNow(course.id)}
                            className="inline-flex min-h-[40px] flex-1 items-center justify-center rounded-full bg-[#042c60] px-3 text-xs font-bold text-[#ffe95c] transition-colors hover:bg-[#032244]"
                          >
                            Beli Sekarang
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </HorizontalRail>
        )}
      </section>
    </div>
  );
}
