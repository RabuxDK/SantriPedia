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
  const myTrx = state.transactions.filter((t) => t.userId === userId);
  const filtered = filter === 'all' ? myTrx : myTrx.filter((t) => t.status === filter);

  const courseName = (courseId: string) =>
    state.courses.find((c) => c.id === courseId)?.title ?? 'Kelas tidak ditemukan';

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
                  ? 'border-[#042c60] bg-[#042c60] text-[#ffe95c]'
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
                        <button
                          type="button"
                          onClick={() => onOpenCourse(trx.courseId)}
                          className="inline-flex min-h-[44px] items-center rounded-full border border-[#042c60] px-4 text-xs font-bold text-[#042c60] hover:bg-[#042c60] hover:text-[#ffe95c]"
                        >
                          Buka Kelas
                        </button>
                      )}
                      {trx.status === 'pending' && (
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => onSimulatePayment(trx.id, 'paid')}
                            className="inline-flex min-h-[44px] items-center rounded-full bg-[#042c60] px-4 text-xs font-bold text-[#ffe95c] hover:bg-[#032244]"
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
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full bg-[#042c60] px-4 text-xs font-bold text-[#ffe95c]"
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
    </div>
  );
}
