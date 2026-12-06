import { useState } from 'react';
import { formatRupiah } from '../../../lib/certificate';
import { getCourseProgress, hasPaidCourseAccess } from '../../../services/portalApi';
import type { PortalCourse, PortalStoreState } from '../../../types/portal';
import { PortalIcons } from '../PortalIcons';

interface CourseDetailViewProps {
  state: PortalStoreState;
  userId: string;
  course: PortalCourse;
  inCart: boolean;
  hasPendingTransaction: boolean;
  onBack: () => void;
  onOpenCourse: (courseId: string) => void;
  onAddToCart: (courseId: string) => void;
  onBuyNow: (courseId: string) => void;
  onOpenCart: () => void;
  onGoTransactions: () => void;
}

export default function CourseDetailView({
  state,
  userId,
  course,
  inCart,
  hasPendingTransaction,
  onBack,
  onOpenCourse,
  onAddToCart,
  onBuyNow,
  onOpenCart,
  onGoTransactions,
}: CourseDetailViewProps) {
  const [copied, setCopied] = useState(false);
  const owned = hasPaidCourseAccess(state, userId, course.id);
  const enrollment = state.enrollments.find((e) => e.userId === userId && e.courseId === course.id);
  const progress = getCourseProgress(course, enrollment);
  const enrolledCount = state.users.filter(
    (u) => u.role === 'student' && hasPaidCourseAccess(state, u.id, course.id),
  ).length;

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareData = { title: course.title, text: `Yuk ikut ${course.title} di Santri Pedia!`, url: shareUrl };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // User cancelled or share failed; fall back to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div className="space-y-6">
      <div className="fixed top-20 z-30">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-full border-2 border-[#042c60] bg-white/95 px-4 py-2 text-xs font-bold text-[#042c60] shadow-md backdrop-blur-sm transition-colors hover:bg-[#edf5ff]"
        >
          <span>←</span>
          <span>Kembali ke Katalog</span>
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-5">
          <div className="overflow-hidden rounded-[18px] border border-[#042c60]/15 bg-white">
            <img
              src={course.coverImage}
              alt={`Sampul ${course.title}`}
              className="aspect-[16/9] w-full object-cover"
            />
          </div>

          <div className="rounded-[18px] border border-[#042c60]/15 bg-white p-5 sm:p-6">
            <h2 className="text-base font-bold text-[#042c60]">Tentang Kelas</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#47617f]">{course.description}</p>
          </div>

          <div className="rounded-[18px] border border-[#042c60]/15 bg-white p-5 sm:p-6">
            <h2 className="text-base font-bold text-[#042c60]">
              Daftar Video Pembelajaran ({course.videos.length})
            </h2>
            <ul className="mt-3 divide-y divide-[#042c60]/10 rounded-[12px] border border-[#042c60]/15 bg-[#fbfdff]">
              {course.videos.map((v, idx) => (
                <li key={v.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                  <span className="font-semibold text-[#042c60]">
                    {idx + 1}. {v.title}
                  </span>
                  <span className="shrink-0 font-mono text-xs text-[#47617f]">{v.durationLabel}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="flex flex-col justify-between rounded-[18px] border-2 border-[#042c60] bg-white p-5 sm:p-6 lg:sticky lg:top-20 lg:h-[calc(100vh-6.5rem)]">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-block rounded-full bg-[#042c60] px-3 py-1 text-[11px] font-bold text-[#ffd83d]">
                {course.category}
              </span>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#042c60]/30 bg-[#edf5ff] px-3.5 py-1.5 text-xs font-bold text-[#042c60] transition-colors hover:bg-[#d3e7fb]"
              >
                {copied ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
                    <circle cx="18" cy="5" r="3" />
                    <circle cx="6" cy="12" r="3" />
                    <circle cx="18" cy="19" r="3" />
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                  </svg>
                )}
                <span>{copied ? 'Tersalin!' : 'Bagikan'}</span>
              </button>
            </div>
            <h1 className="mt-3 text-2xl font-bold text-[#042c60]">{course.title}</h1>
            <p className="mt-1 text-xs font-semibold text-[#47617f]">
              {course.format} · {course.level}
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2 rounded-[12px] bg-[#edf5ff] p-3 text-center">
              <div>
                <p className="text-sm font-bold text-[#b45309]">★ 4.9</p>
                <p className="text-[11px] font-medium text-[#47617f]">Rating</p>
              </div>
              <div>
                <p className="text-sm font-bold text-[#042c60]">{enrolledCount}</p>
                <p className="text-[11px] font-medium text-[#47617f]">Peserta</p>
              </div>
              <div>
                <p className="text-sm font-bold text-[#042c60]">{course.videos.length}</p>
                <p className="text-[11px] font-medium text-[#47617f]">Video</p>
              </div>
            </div>

            <div className="mt-5 space-y-2 border-t border-[#042c60]/10 pt-4 text-xs font-medium text-[#47617f]">
              <p className="font-bold text-[#042c60]">Fasilitas Kelas:</p>
              <p>✓ Akses penuh {course.videos.length} video pembelajaran</p>
              <p>✓ E-sertifikat otomatis setelah selesai 100%</p>
              <p>✓ Bisa diputar ulang kapan saja</p>
            </div>
          </div>

          <div className="mt-6 border-t border-[#042c60]/10 pt-4">
            <p className="text-xs font-semibold text-[#47617f]">Harga Kelas</p>
            <p className="mt-0.5 text-2xl font-extrabold text-[#042c60]">{formatRupiah(course.price)}</p>

            <div className="mt-4 flex flex-col gap-2.5">
            {owned ? (
              <button
                type="button"
                onClick={() => onOpenCourse(course.id)}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#042c60] px-5 text-sm font-bold text-[#ffd83d] transition-colors hover:bg-[#032244]"
              >
                {PortalIcons.playCircle({ className: 'h-4 w-4' })}
                <span>{progress.percent === 100 ? 'Tonton Ulang' : 'Lanjut Belajar'}</span>
              </button>
            ) : hasPendingTransaction ? (
              <button
                type="button"
                onClick={onGoTransactions}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[#042c60] bg-white px-5 text-sm font-bold text-[#042c60] transition-colors hover:bg-[#edf5ff]"
              >
                {PortalIcons.receipt({ className: 'h-4 w-4' })}
                <span>Lihat Tagihan</span>
              </button>
            ) : inCart ? (
              <button
                type="button"
                onClick={onOpenCart}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#042c60] px-5 text-sm font-bold text-[#ffd83d] transition-colors hover:bg-[#032244]"
              >
                {PortalIcons.cart({ className: 'h-4 w-4' })}
                <span>Buka Keranjang</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onBuyNow(course.id)}
                  className="inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-[#042c60] px-5 text-sm font-bold text-[#ffd83d] transition-colors hover:bg-[#032244]"
                >
                  Beli Sekarang
                </button>
                <button
                  type="button"
                  onClick={() => onAddToCart(course.id)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#042c60] bg-white px-5 text-sm font-bold text-[#042c60] transition-colors hover:bg-[#edf5ff]"
                >
                  {PortalIcons.cart({ className: 'h-4 w-4' })}
                  <span>Tambah ke Keranjang</span>
                </button>
              </>
            )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
