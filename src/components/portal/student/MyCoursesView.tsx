import { useState } from 'react';
import { formatRupiah } from '../../../lib/certificate';
import { getCourseProgress, hasPaidCourseAccess } from '../../../services/portalApi';
import type { PaymentMethod, PortalCourse, PortalStoreState } from '../../../types/portal';
import { PortalIcons } from '../PortalIcons';

interface MyCoursesViewProps {
  state: PortalStoreState;
  userId: string;
  onOpenCourse: (courseId: string) => void;
  onStartCheckout: (courseId: string, method: PaymentMethod, payImmediately: boolean) => void;
  onGoTransactions: () => void;
}

const PAYMENT_METHODS: PaymentMethod[] = ['QRIS', 'Virtual Account', 'E-Wallet', 'Transfer Bank'];

export default function MyCoursesView({
  state,
  userId,
  onOpenCourse,
  onStartCheckout,
  onGoTransactions,
}: MyCoursesViewProps) {
  const [checkoutCourse, setCheckoutCourse] = useState<PortalCourse | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('QRIS');

  const publishedCourses = state.courses.filter((c) => c.status === 'published');
  const paidCourses = publishedCourses.filter((c) => hasPaidCourseAccess(state, userId, c.id));
  const lockedCourses = publishedCourses.filter((c) => !hasPaidCourseAccess(state, userId, c.id));

  const getPendingTrx = (courseId: string) =>
    state.transactions.find((t) => t.userId === userId && t.courseId === courseId && t.status === 'pending');

  return (
    <div className="space-y-8">
      <section aria-labelledby="owned-courses-heading">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="owned-courses-heading" className="font-display text-xl text-[#042c60] sm:text-2xl">
              Kelas Aktif Saya ({paidCourses.length})
            </h2>
            <p className="mt-1 text-sm text-[#47617f]">
              Pilih kelas untuk menonton video pembelajaran dan melacak progres hingga sertifikat terbit di 100%.
            </p>
          </div>
        </div>

        {paidCourses.length === 0 ? (
          <div className="mt-4 rounded-[20px] border border-dashed border-[#042c60]/25 bg-white p-7 text-center">
            <p className="text-base font-bold text-[#042c60]">Belum ada kelas berbayar yang aktif</p>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[#47617f]">
              Setelah pembayaran kelas berstatus Berhasil, seluruh video pembelajaran di kelas tersebut otomatis terbuka di sini.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid gap-5 md:grid-cols-2">
            {paidCourses.map((course) => {
              const enrollment = state.enrollments.find((e) => e.userId === userId && e.courseId === course.id);
              const progress = getCourseProgress(course, enrollment);
              const cert = state.certificates.find((c) => c.userId === userId && c.courseId === course.id);
              return (
                <article
                  key={course.id}
                  className="flex flex-col overflow-hidden rounded-[20px] border border-[#042c60]/12 bg-white"
                >
                  <div className="relative aspect-[16/7] w-full overflow-hidden bg-[#edf5ff]">
                    <img
                      src={course.coverImage}
                      alt={`Sampul ${course.title}`}
                      width="640"
                      height="280"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-[#042c60] px-3 py-1 text-xs font-bold text-[#ffe95c]">
                      {course.category}
                    </span>
                    {cert && (
                      <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#dff7ec] px-3 py-1 text-xs font-bold text-[#0e603b]">
                        {PortalIcons.award({ className: 'h-3.5 w-3.5' })}
                        <span>Sertifikat Terbit</span>
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-xs font-semibold text-[#47617f]">
                      {course.format} · {course.level}
                    </p>
                    <h3 className="mt-1 text-lg font-bold leading-snug text-[#042c60]">{course.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#47617f]">{course.description}</p>

                    <div className="mt-5">
                      <div className="flex items-center justify-between text-xs font-bold text-[#042c60]">
                        <span>
                          Progres: {progress.watchedCount} dari {progress.totalCount} video
                        </span>
                        <span>{progress.percent}%</span>
                      </div>
                      <div
                        className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#edf5ff]"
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
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => onOpenCourse(course.id)}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-[#042c60] px-5 text-sm font-bold text-[#ffe95c] transition-colors hover:bg-[#032244]"
                      >
                        {PortalIcons.playCircle({ className: 'h-4 w-4' })}
                        <span>{progress.watchedCount > 0 ? 'Lanjut Belajar' : 'Mulai Tonton Video'}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {lockedCourses.length > 0 && (
        <section aria-labelledby="locked-courses-heading" className="border-t border-dashed border-[#042c60]/18 pt-7">
          <h2 id="locked-courses-heading" className="font-display text-xl text-[#042c60] sm:text-2xl">
            Kelas Tersedia & Menunggu Pembayaran
          </h2>
          <p className="mt-1 text-sm text-[#47617f]">
            Video pembelajaran pada kelas di bawah terkunci sampai transaksi pembayaran berstatus Berhasil.
          </p>

          <div className="mt-4 grid gap-5 md:grid-cols-2">
            {lockedCourses.map((course) => {
              const pendingTrx = getPendingTrx(course.id);
              return (
                <article
                  key={course.id}
                  className="flex flex-col rounded-[20px] border border-[#042c60]/12 bg-white p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                          pendingTrx ? 'bg-[#fef3c7] text-[#854d0e]' : 'bg-[#edf5ff] text-[#47617f]'
                        }`}
                      >
                        {pendingTrx
                          ? PortalIcons.clock({ className: 'h-3.5 w-3.5' })
                          : PortalIcons.lock({ className: 'h-3.5 w-3.5' })}
                        <span>{pendingTrx ? 'Menunggu Pembayaran' : 'Terkunci'}</span>
                      </span>
                      <h3 className="mt-2.5 text-lg font-bold text-[#042c60]">{course.title}</h3>
                      <p className="mt-1 text-xs font-medium text-[#47617f]">
                        {course.videos.length} video materi · {course.level}
                      </p>
                    </div>
                    <p className="shrink-0 text-lg font-extrabold text-[#042c60]">{formatRupiah(course.price)}</p>
                  </div>

                  <p className="mt-3 flex-1 text-sm leading-relaxed text-[#47617f]">{course.description}</p>

                  <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                    {pendingTrx ? (
                      <button
                        type="button"
                        onClick={onGoTransactions}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full border-2 border-[#042c60] bg-white px-5 text-sm font-bold text-[#042c60] transition-colors hover:bg-[#edf5ff]"
                      >
                        {PortalIcons.receipt({ className: 'h-4 w-4' })}
                        <span>Lihat Tagihan ({pendingTrx.invoiceCode})</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setCheckoutCourse(course)}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full border-2 border-[#042c60] bg-white px-5 text-sm font-bold text-[#042c60] transition-colors hover:bg-[#042c60] hover:text-[#ffe95c]"
                      >
                        <span>Beli Kelas (Simulasi Gateway)</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenCourse(course.id)}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#7a92ad]/70 px-4 text-xs font-bold text-[#47617f] hover:bg-[#f4f9ff]"
                    >
                      Cek Status Akses
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {checkoutCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-dialog-title"
        >
          <button
            type="button"
            aria-label="Tutup jendela pembelian"
            onClick={() => setCheckoutCourse(null)}
            className="fixed inset-0 bg-[#042c60]/50"
          />
          <div className="relative z-10 w-full max-w-md rounded-[24px] border border-[#042c60]/15 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 id="checkout-dialog-title" className="font-display text-xl text-[#042c60]">
                  Simulasi Pembelian Kelas
                </h3>
                <p className="mt-1 text-xs font-medium text-[#47617f]">
                  Akan dihubungkan ke payment gateway saat backend aktif.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutCourse(null)}
                aria-label="Tutup modal pembelian"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#7a92ad]/60 text-[#042c60] hover:bg-[#edf5ff]"
              >
                {PortalIcons.close({ className: 'h-5 w-5' })}
              </button>
            </div>

            <div className="mt-4 rounded-[14px] bg-[#f4f9ff] p-4">
              <p className="text-sm font-bold text-[#042c60]">{checkoutCourse.title}</p>
              <p className="mt-1 text-lg font-extrabold text-[#042c60]">{formatRupiah(checkoutCourse.price)}</p>
            </div>

            <fieldset className="mt-4">
              <legend className="text-sm font-bold text-[#042c60]">Pilih Metode Pembayaran</legend>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                {PAYMENT_METHODS.map((method) => (
                  <label
                    key={method}
                    className={`flex min-h-[44px] items-center gap-2 rounded-[12px] border px-3 py-2 text-xs font-bold transition-colors ${
                      selectedMethod === method
                        ? 'border-[#042c60] bg-[#ddf4ff] text-[#042c60]'
                        : 'border-[#7a92ad]/60 bg-white text-[#47617f]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment-method"
                      checked={selectedMethod === method}
                      onChange={() => setSelectedMethod(method)}
                      className="accent-[#042c60]"
                    />
                    <span>{method}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onStartCheckout(checkoutCourse.id, selectedMethod, true);
                  setCheckoutCourse(null);
                }}
                className="inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-[#042c60] px-5 text-sm font-bold text-[#ffe95c] hover:bg-[#032244]"
              >
                Simulasikan Bayar Berhasil Sekarang
              </button>
              <button
                type="button"
                onClick={() => {
                  onStartCheckout(checkoutCourse.id, selectedMethod, false);
                  setCheckoutCourse(null);
                }}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border-2 border-[#042c60]/30 bg-white px-5 text-sm font-bold text-[#042c60] hover:bg-[#edf5ff]"
              >
                Buat Tagihan Pending Dulu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
