import { formatIndonesianDate, formatRupiah } from '../../../lib/certificate';
import { computeAdminMetrics } from '../../../services/portalApi';
import type { IssuedCertificate, PortalStoreState, TransactionStatus } from '../../../types/portal';
import { PortalIcons } from '../PortalIcons';

interface AdminOverviewViewProps {
  state: PortalStoreState;
  onNavigate: (tab: 'courses' | 'students' | 'transactions' | 'certificates') => void;
  onUpdateTransactionStatus: (transactionId: string, status: TransactionStatus) => void;
  onPreviewCertificate: (cert: IssuedCertificate) => void;
}

export default function AdminOverviewView({
  state,
  onNavigate,
  onUpdateTransactionStatus,
  onPreviewCertificate,
}: AdminOverviewViewProps) {
  const metrics = computeAdminMetrics(state);
  const pendingTrx = state.transactions.filter((t) => t.status === 'pending');
  const recentCerts = state.certificates.slice(0, 5);

  const userName = (id: string) => state.users.find((u) => u.id === id)?.name ?? 'Peserta';
  const courseTitle = (id: string) => state.courses.find((c) => c.id === id)?.title ?? 'Kelas';

  return (
    <div className="space-y-7">
      <section aria-label="Ringkasan utama operasional">
        <div className="grid gap-4 md:grid-cols-3">
          <article className="rounded-[20px] bg-[#042c60] p-5 text-white">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-[0.08em] text-white/80">Total Pemasukan</p>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-[#ffd83d]">
                Simulasi
              </span>
            </div>
            <p className="font-display mt-3 text-[28px] leading-tight text-[#ffd83d] sm:text-[32px]">
              {formatRupiah(metrics.totalRevenue)}
            </p>
            <p className="mt-2 text-xs font-medium text-white/85">
              Terhitung dari {metrics.paidTransactions} transaksi berstatus Berhasil.
            </p>
          </article>

          <article className="rounded-[20px] border border-[#042c60]/12 bg-white p-5">
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#47617f]">Jumlah Transaksi</p>
            <p className="font-display mt-3 text-[30px] leading-tight text-[#042c60]">
              {metrics.totalTransactions}
            </p>
            <p className="mt-2 text-xs font-semibold text-[#47617f]">
              <span className="text-[#0e603b]">{metrics.paidTransactions} berhasil</span> ·{' '}
              <span className="text-[#854d0e]">{metrics.pendingTransactions} pending</span> ·{' '}
              <span className="text-[#991b1b]">{metrics.failedTransactions} gagal</span>
            </p>
          </article>

          <article className="rounded-[20px] border border-[#042c60]/12 bg-white p-5">
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#47617f]">Jumlah Peserta</p>
            <p className="font-display mt-3 text-[30px] leading-tight text-[#042c60]">
              {metrics.totalStudents}
            </p>
            <p className="mt-2 text-xs font-semibold text-[#47617f]">
              {metrics.activeEnrollments} kepemilikan kelas aktif · {metrics.issuedCertificates} sertifikat terbit
            </p>
          </article>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="pending-trx-heading"
          className="rounded-[20px] border border-[#042c60]/12 bg-white p-5"
        >
          <div className="flex items-center justify-between gap-3 border-b border-dashed border-[#042c60]/18 pb-3.5">
            <div>
              <h2 id="pending-trx-heading" className="text-base font-bold text-[#042c60]">
                Transaksi Pending ({pendingTrx.length})
              </h2>
              <p className="text-xs font-medium text-[#47617f]">
                Konfirmasi simulasi webhook gateway untuk membuka akses kelas peserta.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="inline-flex min-h-[44px] shrink-0 items-center px-2 text-xs font-bold text-[#0b5e8a] underline underline-offset-2"
            >
              Semua Transaksi
            </button>
          </div>

          {pendingTrx.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm font-bold text-[#042c60]">Tidak ada transaksi pending saat ini</p>
              <p className="mt-1 text-xs text-[#47617f]">
                Semua pembayaran masuk sudah berstatus Berhasil atau Gagal.
              </p>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-[#042c60]/10">
              {pendingTrx.map((trx) => (
                <li key={trx.id} className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#042c60]">
                      {userName(trx.userId)} · {courseTitle(trx.courseId)}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-[#47617f]">
                      {trx.invoiceCode} · {trx.paymentMethod} · {formatRupiah(trx.amount)}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdateTransactionStatus(trx.id, 'paid')}
                      className="inline-flex min-h-[44px] items-center rounded-full bg-[#042c60] px-4 text-xs font-bold text-[#ffd83d] hover:bg-[#032244]"
                    >
                      Tandai Berhasil
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateTransactionStatus(trx.id, 'failed')}
                      className="inline-flex min-h-[44px] items-center rounded-full border border-[#991b1b]/40 px-4 text-xs font-bold text-[#991b1b] hover:bg-[#fee2e2]"
                    >
                      Gagal
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          aria-labelledby="recent-certs-heading"
          className="rounded-[20px] border border-[#042c60]/12 bg-white p-5"
        >
          <div className="flex items-center justify-between gap-3 border-b border-dashed border-[#042c60]/18 pb-3.5">
            <div>
              <h2 id="recent-certs-heading" className="text-base font-bold text-[#042c60]">
                Sertifikat Terbit Terbaru ({state.certificates.length})
              </h2>
              <p className="text-xs font-medium text-[#47617f]">
                Otomatis tercatat saat progres video peserta mencapai 100%.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('certificates')}
              className="inline-flex min-h-[44px] shrink-0 items-center px-2 text-xs font-bold text-[#0b5e8a] underline underline-offset-2"
            >
              Pantau Semua
            </button>
          </div>

          {recentCerts.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm font-bold text-[#042c60]">Belum ada sertifikat yang terbit</p>
              <p className="mt-1 text-xs text-[#47617f]">
                Sertifikat muncul di sini segera setelah peserta menuntaskan 100% video kelasnya.
              </p>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-[#042c60]/10">
              {recentCerts.map((cert) => (
                <li key={cert.id} className="flex flex-col gap-2.5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#042c60]">{cert.participantName}</p>
                    <p className="mt-0.5 text-xs font-medium text-[#47617f]">
                      {cert.courseTitle} · {cert.certificateNumber} · {formatIndonesianDate(cert.issuedAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onPreviewCertificate(cert)}
                    className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#042c60]/30 bg-white px-4 text-xs font-bold text-[#042c60] hover:bg-[#edf5ff]"
                  >
                    {PortalIcons.eye({ className: 'h-4 w-4' })}
                    <span>Pratinjau</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section aria-label="Akses cepat kelola kelas" className="rounded-[20px] border border-[#042c60]/12 bg-[#edf5ff] p-5">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-[#042c60]">Katalog Kelas Aktif ({state.courses.length} kelas)</h2>
            <p className="mt-1 text-xs font-medium text-[#47617f]">
              Tambah kelas baru, perbarui harga, atau tempel link playlist dan video YouTube untuk tiap kelas.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#042c60] px-5 text-sm font-bold text-[#ffd83d] hover:bg-[#032244]"
            >
              {PortalIcons.book({ className: 'h-4 w-4' })}
              <span>Kelola Kelas</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('students')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border-2 border-[#042c60]/30 bg-white px-5 text-sm font-bold text-[#042c60] hover:bg-white/80"
            >
              {PortalIcons.users({ className: 'h-4 w-4' })}
              <span>Kelola Peserta</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
