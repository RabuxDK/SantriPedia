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
    const handleDownloadInvoice = (trx: PortalStoreState['transactions'][number]) => {
    const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Invoice ${trx.invoiceNumber} — Santri Pedia</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #042c60; margin: 40px; }
    .box { max-width: 640px; margin: 0 auto; border: 2px solid #042c60; border-radius: 14px; padding: 28px; }
    .head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px dashed #042c6033; padding-bottom: 16px; }
    .brand { font-size: 20px; font-weight: 800; }
    .sub { font-size: 12px; color: #47617f; margin-top: 2px; }
    .inv { text-align: right; }
    .inv-num { font-family: monospace; font-size: 14px; font-weight: 700; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 14px; }
    th, td { padding: 10px 8px; border-bottom: 1px solid #042c6020; text-align: left; }
    th { color: #47617f; font-size: 12px; text-transform: uppercase; }
    .right { text-align: right; }
    .total { font-size: 18px; font-weight: 800; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; background: #dff7ec; color: #0e603b; }
    .foot { margin-top: 24px; font-size: 12px; color: #47617f; text-align: center; }
  </style>
</head>
<body>
  <div class="box">
    <div class="head">
      <div><div class="brand">Santri Pedia</div><div class="sub">Bukti Pembayaran Resmi</div></div>
      <div class="inv"><div class="inv-num">${trx.invoiceNumber}</div><div class="sub">${formatIndonesianDate(trx.createdAt)}</div></div>
    </div>
    <table>
      <thead><tr><th>Kelas</th><th>Metode</th><th class="right">Nominal</th></tr></thead>
      <tbody><tr><td><strong>${courseName(trx.courseId)}</strong></td><td>${trx.method}</td><td class="right"><strong>${formatRupiah(trx.amount)}</strong></td></tr></tbody>
    </table>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:20px;">
      <span class="badge">LUNAS (BERHASIL)</span>
      <div class="total">Total: ${formatRupiah(trx.amount)}</div>
    </div>
    <div class="foot">Dokumen ini dicetak dari Portal Peserta Santri Pedia sebagai bukti transaksi yang sah.</div>
  </div>
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Invoice-${trx.invoiceNumber}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dff7ec] px-3 py-1 text-xs font-bold text-[#0e603b]">
        {PortalIcons.checkCircle({ className: 'h-3.5 w-3.5' })}
        <span>Berhasil</span>
      </span>
    );
  }
  if (status === 'pending') {
    const handleDownloadInvoice = (trx: PortalStoreState['transactions'][number]) => {
    const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Invoice ${trx.invoiceNumber} — Santri Pedia</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #042c60; margin: 40px; }
    .box { max-width: 640px; margin: 0 auto; border: 2px solid #042c60; border-radius: 14px; padding: 28px; }
    .head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px dashed #042c6033; padding-bottom: 16px; }
    .brand { font-size: 20px; font-weight: 800; }
    .sub { font-size: 12px; color: #47617f; margin-top: 2px; }
    .inv { text-align: right; }
    .inv-num { font-family: monospace; font-size: 14px; font-weight: 700; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 14px; }
    th, td { padding: 10px 8px; border-bottom: 1px solid #042c6020; text-align: left; }
    th { color: #47617f; font-size: 12px; text-transform: uppercase; }
    .right { text-align: right; }
    .total { font-size: 18px; font-weight: 800; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; background: #dff7ec; color: #0e603b; }
    .foot { margin-top: 24px; font-size: 12px; color: #47617f; text-align: center; }
  </style>
</head>
<body>
  <div class="box">
    <div class="head">
      <div><div class="brand">Santri Pedia</div><div class="sub">Bukti Pembayaran Resmi</div></div>
      <div class="inv"><div class="inv-num">${trx.invoiceNumber}</div><div class="sub">${formatIndonesianDate(trx.createdAt)}</div></div>
    </div>
    <table>
      <thead><tr><th>Kelas</th><th>Metode</th><th class="right">Nominal</th></tr></thead>
      <tbody><tr><td><strong>${courseName(trx.courseId)}</strong></td><td>${trx.method}</td><td class="right"><strong>${formatRupiah(trx.amount)}</strong></td></tr></tbody>
    </table>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:20px;">
      <span class="badge">LUNAS (BERHASIL)</span>
      <div class="total">Total: ${formatRupiah(trx.amount)}</div>
    </div>
    <div class="foot">Dokumen ini dicetak dari Portal Peserta Santri Pedia sebagai bukti transaksi yang sah.</div>
  </div>
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Invoice-${trx.invoiceNumber}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef3c7] px-3 py-1 text-xs font-bold text-[#854d0e]">
        {PortalIcons.clock({ className: 'h-3.5 w-3.5' })}
        <span>Pending</span>
      </span>
    );
  }
  const handleDownloadInvoice = (trx: PortalStoreState['transactions'][number]) => {
    const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Invoice ${trx.invoiceNumber} — Santri Pedia</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #042c60; margin: 40px; }
    .box { max-width: 640px; margin: 0 auto; border: 2px solid #042c60; border-radius: 14px; padding: 28px; }
    .head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px dashed #042c6033; padding-bottom: 16px; }
    .brand { font-size: 20px; font-weight: 800; }
    .sub { font-size: 12px; color: #47617f; margin-top: 2px; }
    .inv { text-align: right; }
    .inv-num { font-family: monospace; font-size: 14px; font-weight: 700; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 14px; }
    th, td { padding: 10px 8px; border-bottom: 1px solid #042c6020; text-align: left; }
    th { color: #47617f; font-size: 12px; text-transform: uppercase; }
    .right { text-align: right; }
    .total { font-size: 18px; font-weight: 800; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; background: #dff7ec; color: #0e603b; }
    .foot { margin-top: 24px; font-size: 12px; color: #47617f; text-align: center; }
  </style>
</head>
<body>
  <div class="box">
    <div class="head">
      <div><div class="brand">Santri Pedia</div><div class="sub">Bukti Pembayaran Resmi</div></div>
      <div class="inv"><div class="inv-num">${trx.invoiceNumber}</div><div class="sub">${formatIndonesianDate(trx.createdAt)}</div></div>
    </div>
    <table>
      <thead><tr><th>Kelas</th><th>Metode</th><th class="right">Nominal</th></tr></thead>
      <tbody><tr><td><strong>${courseName(trx.courseId)}</strong></td><td>${trx.method}</td><td class="right"><strong>${formatRupiah(trx.amount)}</strong></td></tr></tbody>
    </table>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:20px;">
      <span class="badge">LUNAS (BERHASIL)</span>
      <div class="total">Total: ${formatRupiah(trx.amount)}</div>
    </div>
    <div class="foot">Dokumen ini dicetak dari Portal Peserta Santri Pedia sebagai bukti transaksi yang sah.</div>
  </div>
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Invoice-${trx.invoiceNumber}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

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

  const handleDownloadInvoice = (trx: PortalStoreState['transactions'][number]) => {
    const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Invoice ${trx.invoiceNumber} — Santri Pedia</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #042c60; margin: 40px; }
    .box { max-width: 640px; margin: 0 auto; border: 2px solid #042c60; border-radius: 14px; padding: 28px; }
    .head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px dashed #042c6033; padding-bottom: 16px; }
    .brand { font-size: 20px; font-weight: 800; }
    .sub { font-size: 12px; color: #47617f; margin-top: 2px; }
    .inv { text-align: right; }
    .inv-num { font-family: monospace; font-size: 14px; font-weight: 700; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 14px; }
    th, td { padding: 10px 8px; border-bottom: 1px solid #042c6020; text-align: left; }
    th { color: #47617f; font-size: 12px; text-transform: uppercase; }
    .right { text-align: right; }
    .total { font-size: 18px; font-weight: 800; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; background: #dff7ec; color: #0e603b; }
    .foot { margin-top: 24px; font-size: 12px; color: #47617f; text-align: center; }
  </style>
</head>
<body>
  <div class="box">
    <div class="head">
      <div><div class="brand">Santri Pedia</div><div class="sub">Bukti Pembayaran Resmi</div></div>
      <div class="inv"><div class="inv-num">${trx.invoiceNumber}</div><div class="sub">${formatIndonesianDate(trx.createdAt)}</div></div>
    </div>
    <table>
      <thead><tr><th>Kelas</th><th>Metode</th><th class="right">Nominal</th></tr></thead>
      <tbody><tr><td><strong>${courseName(trx.courseId)}</strong></td><td>${trx.method}</td><td class="right"><strong>${formatRupiah(trx.amount)}</strong></td></tr></tbody>
    </table>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:20px;">
      <span class="badge">LUNAS (BERHASIL)</span>
      <div class="total">Total: ${formatRupiah(trx.amount)}</div>
    </div>
    <div class="foot">Dokumen ini dicetak dari Portal Peserta Santri Pedia sebagai bukti transaksi yang sah.</div>
  </div>
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Invoice-${trx.invoiceNumber}.html`;
    a.click();
    URL.revokeObjectURL(url);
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
            <div className="flex items-start justify-between border-b-2 border-dashed border-[#042c60]/20 pb-4">
              <div>
                <h3 id="invoice-modal-title" className="text-lg font-extrabold text-[#042c60]">
                  Santri Pedia
                </h3>
                <p className="text-xs font-medium text-[#47617f]">Bukti Pembayaran Resmi</p>
              </div>
              <div className="text-right">
                <p className="font-mono text-xs font-bold text-[#042c60]">{invoiceTrx.invoiceNumber}</p>
                <p className="text-xs text-[#47617f]">{formatIndonesianDate(invoiceTrx.createdAt)}</p>
              </div>
            </div>

            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-[#47617f]">Kelas</span>
                <span className="font-bold text-[#042c60]">{courseName(invoiceTrx.courseId)}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#47617f]">Metode</span>
                <span className="font-semibold text-[#042c60]">{invoiceTrx.method}</span>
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
