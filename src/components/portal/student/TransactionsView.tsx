import { useState } from 'react';
import { formatIndonesianDate, formatRupiah } from '../../../lib/certificate';
import type { PortalStoreState, TransactionStatus } from '../../../types/portal';
import { PortalIcons } from '../PortalIcons';

interface TransactionsViewProps {
  state: PortalStoreState;
  userId: string;
  onSimulatePayment: (transactionId: string, nextStatus: TransactionStatus) => void;
  onOpenCourse: (courseId: string) => void;
}

const STATUS_FILTERS: Array<{ id: 'all' | TransactionStatus; label: string }> = [
  { id: 'all', label: 'Semua' },
  { id: 'paid', label: 'Berhasil' },
  { id: 'pending', label: 'Pending' },
  { id: 'failed', label: 'Gagal' },
];

function StatusBadge({ status }: { status: TransactionStatus }) {
  if (status === 'paid') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dff7ec] px-3 py-1 text-xs font-bold text-[#0e603b]">
        {PortalIcons.checkCircle({ className: 'h-3.5 w-3.5' })}
        <span>Berhasil</span>
      </span>
    );
  }
  if (status === 'pending') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef3c7] px-3 py-1 text-xs font-bold text-[#854d0e]">
        {PortalIcons.clock({ className: 'h-3.5 w-3.5' })}
        <span>Pending</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fee2e2] px-3 py-1 text-xs font-bold text-[#991b1b]">
      {PortalIcons.xCircle({ className: 'h-3.5 w-3.5' })}
      <span>Gagal</span>
    </span>
  );
}

export default function TransactionsView({
  state,
  userId,
  onSimulatePayment,
  onOpenCourse,
}: TransactionsViewProps) {
  const [filter, setFilter] = useState<'all' | TransactionStatus>('all');
  const [invoiceTrx, setInvoiceTrx] = useState<PortalStoreState['transactions'][number] | null>(null);
  const myTrx = state.transactions.filter((t) => t.userId === userId);
  const filtered = filter === 'all' ? myTrx : myTrx.filter((t) => t.status === filter);

  const courseName = (courseId: string) =>
    state.courses.find((c) => c.id === courseId)?.title ?? 'Kelas tidak ditemukan';

  const buyer = state.users.find((u) => u.id === userId);

  const handleDownloadInvoice = (trx: PortalStoreState['transactions'][number]) => {
    const canvas = document.createElement('canvas');
    const w = 900;
    const h = 620;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const triggerDownload = () => {
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `Invoice-${trx.invoiceCode}.png`;
      a.click();
    };

    // Background & card
    ctx.fillStyle = '#f4f9ff';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#042c60';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(32, 32, w - 64, h - 64, 20);
    ctx.fill();
    ctx.stroke();

    // Header text
    ctx.fillStyle = '#042c60';
    ctx.font = '800 28px system-ui, -apple-system, sans-serif';
    ctx.fillText('Santri Pedia', 136, 94);
    ctx.fillStyle = '#47617f';
    ctx.font = '500 15px system-ui, -apple-system, sans-serif';
    ctx.fillText('Bukti Pembayaran Resmi · santripedia.rabux.id', 136, 118);

    // Invoice code & dates (right)
    ctx.textAlign = 'right';
    ctx.fillStyle = '#042c60';
    ctx.font = '700 18px monospace';
    ctx.fillText(trx.invoiceCode, w - 68, 90);
    ctx.fillStyle = '#47617f';
    ctx.font = '500 14px system-ui, -apple-system, sans-serif';
    ctx.fillText(`Terbit: ${formatIndonesianDate(trx.createdAt)}`, w - 68, 114);
    if (trx.paidAt) {
      ctx.fillText(`Lunas: ${formatIndonesianDate(trx.paidAt)}`, w - 68, 134);
    }
    ctx.textAlign = 'left';

    // Dashed divider
    ctx.strokeStyle = 'rgba(4, 44, 96, 0.2)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(68, 158);
    ctx.lineTo(w - 68, 158);
    ctx.stroke();
    ctx.setLineDash([]);

    // Meta box
    ctx.fillStyle = '#edf5ff';
    ctx.beginPath();
    ctx.roundRect(68, 182, w - 136, 96, 12);
    ctx.fill();

    ctx.fillStyle = '#47617f';
    ctx.font = '700 12px system-ui, -apple-system, sans-serif';
    ctx.fillText('DITAGIHKAN KEPADA', 90, 210);
    ctx.fillText('METODE PEMBAYARAN', 470, 210);

    ctx.fillStyle = '#042c60';
    ctx.font = '700 16px system-ui, -apple-system, sans-serif';
    ctx.fillText(buyer?.name ?? 'Peserta Santri Pedia', 90, 234);
    ctx.fillText(`${trx.paymentMethod} (${trx.gatewayProvider})`, 470, 234);

    ctx.fillStyle = '#47617f';
    ctx.font = '500 14px system-ui, -apple-system, sans-serif';
    ctx.fillText(buyer?.email ?? '-', 90, 256);
    ctx.fillText(`Ref: ${trx.gatewayRef}`, 470, 256);

    // Table header
    ctx.fillStyle = '#47617f';
    ctx.font = '700 12px system-ui, -apple-system, sans-serif';
    ctx.fillText('DESKRIPSI KELAS', 68, 322);
    ctx.textAlign = 'right';
    ctx.fillText('QTY', 580, 322);
    ctx.fillText('HARGA', 710, 322);
    ctx.fillText('SUBTOTAL', w - 68, 322);
    ctx.textAlign = 'left';

    ctx.strokeStyle = 'rgba(4, 44, 96, 0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(68, 336);
    ctx.lineTo(w - 68, 336);
    ctx.stroke();

    // Table row
    ctx.fillStyle = '#042c60';
    ctx.font = '700 16px system-ui, -apple-system, sans-serif';
    ctx.fillText(courseName(trx.courseId), 68, 372);
    ctx.textAlign = 'right';
    ctx.font = '500 15px system-ui, -apple-system, sans-serif';
    ctx.fillText('1', 580, 372);
    ctx.fillText(formatRupiah(trx.amount), 710, 372);
    ctx.font = '700 16px system-ui, -apple-system, sans-serif';
    ctx.fillText(formatRupiah(trx.amount), w - 68, 372);
    ctx.textAlign = 'left';

    ctx.beginPath();
    ctx.moveTo(68, 400);
    ctx.lineTo(w - 68, 400);
    ctx.stroke();

    // Status badge + Total
    ctx.fillStyle = '#dff7ec';
    ctx.beginPath();
    ctx.roundRect(68, 432, 168, 36, 999);
    ctx.fill();
    ctx.fillStyle = '#0e603b';
    ctx.font = '700 13px system-ui, -apple-system, sans-serif';
    ctx.fillText('LUNAS (BERHASIL)', 88, 455);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#042c60';
    ctx.font = '800 24px system-ui, -apple-system, sans-serif';
    ctx.fillText(`Total: ${formatRupiah(trx.amount)}`, w - 68, 458);

    // Footer
    ctx.textAlign = 'center';
    ctx.fillStyle = '#47617f';
    ctx.font = '500 13px system-ui, -apple-system, sans-serif';
    ctx.fillText('Dokumen ini dicetak dari Portal Peserta Santri Pedia sebagai bukti pembayaran yang sah.', w / 2, 540);

    // Draw logo if loaded, then download
    const logo = new Image();
    logo.crossOrigin = 'anonymous';
    logo.onload = () => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(96, 100, 28, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(logo, 68, 72, 56, 56);
      ctx.restore();
      triggerDownload();
    };
    logo.onerror = triggerDownload;
    logo.src = '/images/logo.png';
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Filter status transaksi" className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={filter === item.id}
              onClick={() => setFilter(item.id)}
              className={`min-h-[44px] rounded-full border px-4 text-sm font-bold transition-colors ${
                filter === item.id
                  ? 'border-[#042c60] bg-[#042c60] text-[#ffd83d]'
                  : 'border-[#7a92ad]/70 bg-white text-[#042c60] hover:bg-[#edf5ff]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="text-xs font-semibold text-[#47617f]">Menampilkan {filtered.length} transaksi</p>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[20px] border border-dashed border-[#042c60]/25 bg-white p-7 text-center">
          <p className="text-base font-bold text-[#042c60]">
            {myTrx.length === 0 ? 'Belum ada riwayat pembelian kelas' : 'Tidak ada transaksi dengan status ini'}
          </p>
          <p className="mt-1.5 text-sm text-[#47617f]">
            {myTrx.length === 0
              ? 'Pembelian kelas yang Anda lakukan akan tercatat otomatis beserta kode invoice dan status pembayarannya.'
              : 'Pilih filter status lain untuk melihat seluruh riwayat transaksi Anda.'}
          </p>
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-[20px] border border-[#042c60]/12 bg-white md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#042c60]/12 bg-[#f4f9ff] text-xs font-bold uppercase tracking-wider text-[#47617f]">
                  <th className="px-5 py-3.5">Invoice</th>
                  <th className="px-5 py-3.5">Kelas</th>
                  <th className="px-5 py-3.5">Metode</th>
                  <th className="px-5 py-3.5">Nominal</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#042c60]/10">
                {filtered.map((trx) => (
                  <tr key={trx.id} className="hover:bg-[#f4f9ff]/60">
                    <td className="px-5 py-4 align-top">
                      <p className="font-bold text-[#042c60]">{trx.invoiceCode}</p>
                      <p className="mt-0.5 text-xs text-[#47617f]">{formatIndonesianDate(trx.createdAt)}</p>
                    </td>
                    <td className="px-5 py-4 align-top font-semibold text-[#042c60]">{courseName(trx.courseId)}</td>
                    <td className="px-5 py-4 align-top text-xs font-medium text-[#47617f]">
                      <p className="font-semibold text-[#042c60]">{trx.paymentMethod}</p>
                      <p>{trx.gatewayProvider}</p>
                    </td>
                    <td className="px-5 py-4 align-top font-bold text-[#042c60]">{formatRupiah(trx.amount)}</td>
                    <td className="px-5 py-4 align-top">
                      <StatusBadge status={trx.status} />
                    </td>
                    <td className="px-5 py-4 text-right align-top">
                      {trx.status === 'paid' && (
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setInvoiceTrx(trx)}
                            className="inline-flex min-h-[44px] items-center rounded-full border border-[#042c60]/30 bg-[#edf5ff] px-4 text-xs font-bold text-[#042c60] hover:bg-[#d3e7fb]"
                          >
                            Invoice
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenCourse(trx.courseId)}
                            className="inline-flex min-h-[44px] items-center rounded-full border border-[#042c60] px-4 text-xs font-bold text-[#042c60] hover:bg-[#042c60] hover:text-[#ffd83d]"
                          >
                            Buka Kelas
                          </button>
                        </div>
                      )}
                      {trx.status === 'pending' && (
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => onSimulatePayment(trx.id, 'paid')}
                            className="inline-flex min-h-[44px] items-center rounded-full bg-[#042c60] px-4 text-xs font-bold text-[#ffd83d] hover:bg-[#032244]"
                          >
                            Simulasikan Bayar
                          </button>
                          <button
                            type="button"
                            onClick={() => onSimulatePayment(trx.id, 'failed')}
                            className="inline-flex min-h-[44px] items-center rounded-full border border-[#991b1b]/40 px-3 text-xs font-bold text-[#991b1b] hover:bg-[#fee2e2]"
                          >
                            Batalkan
                          </button>
                        </div>
                      )}
                      {trx.status === 'failed' && (
                        <span className="text-xs font-medium text-[#47617f]">Transaksi tidak aktif</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {filtered.map((trx) => (
              <article key={trx.id} className="rounded-[18px] border border-[#042c60]/12 bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#47617f]">{trx.invoiceCode}</p>
                    <h3 className="mt-0.5 text-base font-bold text-[#042c60]">{courseName(trx.courseId)}</h3>
                  </div>
                  <StatusBadge status={trx.status} />
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[#042c60]/15 pt-3 text-xs font-medium text-[#47617f]">
                  <span>
                    {trx.paymentMethod} · {formatIndonesianDate(trx.createdAt)}
                  </span>
                  <span className="text-sm font-extrabold text-[#042c60]">{formatRupiah(trx.amount)}</span>
                </div>
                {trx.status === 'paid' && (
                  <button
                    type="button"
                    onClick={() => onOpenCourse(trx.courseId)}
                    className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center rounded-full border-2 border-[#042c60] text-sm font-bold text-[#042c60]"
                  >
                    Buka Video Kelas
                  </button>
                )}
                {trx.status === 'pending' && (
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => onSimulatePayment(trx.id, 'paid')}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full bg-[#042c60] px-4 text-xs font-bold text-[#ffd83d]"
                    >
                      Simulasikan Bayar
                    </button>
                    <button
                      type="button"
                      onClick={() => onSimulatePayment(trx.id, 'failed')}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#991b1b]/40 px-4 text-xs font-bold text-[#991b1b]"
                    >
                      Batalkan
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </>
      )}

      {invoiceTrx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#042c60]/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="invoice-modal-title"
          onClick={() => setInvoiceTrx(null)}
        >
          <div
            className="w-full max-w-lg rounded-[20px] border-2 border-[#042c60] bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b-2 border-dashed border-[#042c60]/20 pb-4">
              <div className="flex items-center gap-3">
                <img src="/images/logo.png" alt="Logo Santri Pedia" className="h-10 w-10 rounded-full object-cover" width="40" height="40" />
                <div>
                  <h3 id="invoice-modal-title" className="text-lg font-extrabold text-[#042c60]">
                    Santri Pedia
                  </h3>
                  <p className="text-xs font-medium text-[#47617f]">Bukti Pembayaran Resmi</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-mono text-xs font-bold text-[#042c60]">{invoiceTrx.invoiceCode}</p>
                <p className="text-xs text-[#47617f]">Terbit: {formatIndonesianDate(invoiceTrx.createdAt)}</p>
                {invoiceTrx.paidAt && (
                  <p className="text-xs text-[#47617f]">Lunas: {formatIndonesianDate(invoiceTrx.paidAt)}</p>
                )}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 rounded-[12px] bg-[#edf5ff] p-3.5 text-xs sm:grid-cols-2">
              <div>
                <p className="font-bold uppercase tracking-wider text-[#47617f]">Ditagihkan Kepada</p>
                <p className="mt-0.5 font-bold text-[#042c60]">{buyer?.name ?? 'Peserta Santri Pedia'}</p>
                <p className="text-[#47617f]">{buyer?.email ?? '-'}</p>
              </div>
              <div>
                <p className="font-bold uppercase tracking-wider text-[#47617f]">Metode Pembayaran</p>
                <p className="mt-0.5 font-bold text-[#042c60]">
                  {invoiceTrx.paymentMethod} ({invoiceTrx.gatewayProvider})
                </p>
                <p className="font-mono text-[11px] text-[#47617f]">Ref: {invoiceTrx.gatewayRef}</p>
              </div>
            </div>

            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-[#47617f]">Kelas (1x)</span>
                <span className="font-bold text-[#042c60]">{courseName(invoiceTrx.courseId)}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#47617f]">Status</span>
                <span className="rounded-full bg-[#dff7ec] px-2.5 py-0.5 text-xs font-bold text-[#0e603b]">
                  Lunas (Berhasil)
                </span>
              </div>
              <div className="flex justify-between gap-4 border-t border-[#042c60]/15 pt-3 text-base font-extrabold text-[#042c60]">
                <span>Total</span>
                <span>{formatRupiah(invoiceTrx.amount)}</span>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setInvoiceTrx(null)}
                className="inline-flex min-h-[42px] items-center rounded-full border border-[#042c60]/25 px-4 text-xs font-bold text-[#042c60] hover:bg-[#edf5ff]"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => handleDownloadInvoice(invoiceTrx)}
                className="inline-flex min-h-[42px] items-center rounded-full bg-[#042c60] px-5 text-xs font-bold text-[#ffd83d] hover:bg-[#032244]"
              >
                Download Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
