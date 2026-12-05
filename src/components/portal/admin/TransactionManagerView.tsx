import { useState } from 'react';
import { formatIndonesianDate, formatRupiah } from '../../../lib/certificate';
import type { PortalStoreState, TransactionStatus } from '../../../types/portal';
import { PortalIcons } from '../PortalIcons';

interface TransactionManagerViewProps {
  state: PortalStoreState;
  onUpdateStatus: (transactionId: string, nextStatus: TransactionStatus) => void;
}

const FILTERS: Array<{ id: 'all' | TransactionStatus; label: string }> = [
  { id: 'all', label: 'Semua' },
  { id: 'paid', label: 'Berhasil' },
  { id: 'pending', label: 'Pending' },
  { id: 'failed', label: 'Gagal' },
];

function StatusPill({ status }: { status: TransactionStatus }) {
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

export default function TransactionManagerView({ state, onUpdateStatus }: TransactionManagerViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | TransactionStatus>('all');
  const [query, setQuery] = useState('');

  const userName = (id: string) => state.users.find((u) => u.id === id)?.name ?? 'Peserta';
  const courseTitle = (id: string) => state.courses.find((c) => c.id === id)?.title ?? 'Kelas';

  const filtered = state.transactions.filter((trx) => {
    if (statusFilter !== 'all' && trx.status !== statusFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      trx.invoiceCode.toLowerCase().includes(q) ||
      trx.gatewayRef.toLowerCase().includes(q) ||
      userName(trx.userId).toLowerCase().includes(q) ||
      courseTitle(trx.courseId).toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" aria-label="Filter status pembayaran" className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={statusFilter === f.id}
              onClick={() => setStatusFilter(f.id)}
              className={`min-h-[44px] rounded-full border px-4 text-sm font-bold transition-colors ${
                statusFilter === f.id
                  ? 'border-[#042c60] bg-[#042c60] text-[#ffe95c]'
                  : 'border-[#7a92ad]/70 bg-white text-[#042c60] hover:bg-[#edf5ff]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:max-w-xs">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#47617f]">
            {PortalIcons.search({ className: 'h-4 w-4' })}
          </span>
          <label htmlFor="trx-search" className="sr-only">
            Cari invoice, peserta, atau kelas
          </label>
          <input
            id="trx-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari invoice, peserta, kelas..."
            className="min-h-[44px] w-full rounded-full border border-[#647c99]/75 bg-white pl-10 pr-4 text-sm font-medium text-[#042c60] placeholder:text-[#47617f]/80 focus:border-[#042c60] focus:outline-none"
          />
        </div>
      </div>

      <p className="rounded-[14px] border border-[#042c60]/10 bg-[#edf5ff] px-4 py-3 text-xs font-medium text-[#042c60]">
        Pengubah status di kolom kanan mensimulasikan notifikasi webhook dari payment gateway. Status <strong>Berhasil</strong> otomatis membuka akses video kelas di Dashboard Peserta.
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-[20px] border border-dashed border-[#042c60]/25 bg-white p-8 text-center">
          <p className="text-base font-bold text-[#042c60]">Tidak ada transaksi yang cocok</p>
          <p className="mt-1 text-sm text-[#47617f]">Ubah filter status atau kata kunci pencarian.</p>
        </div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-[20px] border border-[#042c60]/12 bg-white lg:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#042c60]/12 bg-[#f4f9ff] text-xs font-bold uppercase tracking-wider text-[#47617f]">
                  <th className="px-4 py-3.5">Invoice & Gateway</th>
                  <th className="px-4 py-3.5">Peserta</th>
                  <th className="px-4 py-3.5">Kelas</th>
                  <th className="px-4 py-3.5">Nominal</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Simulasi Webhook</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#042c60]/10">
                {filtered.map((trx) => (
                  <tr key={trx.id} className="hover:bg-[#f4f9ff]/60">
                    <td className="px-4 py-4 align-top">
                      <p className="font-bold text-[#042c60]">{trx.invoiceCode}</p>
                      <p className="mt-0.5 text-xs text-[#47617f]">
                        {trx.paymentMethod} · {trx.gatewayRef}
                      </p>
                      <p className="text-[11px] text-[#47617f]">{formatIndonesianDate(trx.createdAt)}</p>
                    </td>
                    <td className="px-4 py-4 align-top font-semibold text-[#042c60]">{userName(trx.userId)}</td>
                    <td className="px-4 py-4 align-top font-medium text-[#042c60]">{courseTitle(trx.courseId)}</td>
                    <td className="px-4 py-4 align-top font-bold text-[#042c60]">{formatRupiah(trx.amount)}</td>
                    <td className="px-4 py-4 align-top">
                      <StatusPill status={trx.status} />
                    </td>
                    <td className="px-4 py-4 text-right align-top">
                      <label htmlFor={`trx-status-${trx.id}`} className="sr-only">
                        Ubah status transaksi {trx.invoiceCode}
                      </label>
                      <select
                        id={`trx-status-${trx.id}`}
                        value={trx.status}
                        onChange={(e) => onUpdateStatus(trx.id, e.target.value as TransactionStatus)}
                        className="min-h-[44px] rounded-[10px] border border-[#647c99]/75 bg-white px-3 text-xs font-bold text-[#042c60]"
                      >
                        <option value="paid">Berhasil</option>
                        <option value="pending">Pending</option>
                        <option value="failed">Gagal</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 lg:hidden">
            {filtered.map((trx) => (
              <article key={trx.id} className="rounded-[18px] border border-[#042c60]/12 bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#47617f]">{trx.invoiceCode}</p>
                    <h2 className="mt-0.5 text-base font-bold text-[#042c60]">{courseTitle(trx.courseId)}</h2>
                    <p className="text-xs font-semibold text-[#47617f]">{userName(trx.userId)}</p>
                  </div>
                  <StatusPill status={trx.status} />
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[#042c60]/15 pt-3 text-xs text-[#47617f]">
                  <span>
                    {trx.paymentMethod} · {formatIndonesianDate(trx.createdAt)}
                  </span>
                  <span className="text-sm font-extrabold text-[#042c60]">{formatRupiah(trx.amount)}</span>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <label htmlFor={`trx-m-status-${trx.id}`} className="text-xs font-bold text-[#47617f]">
                    Simulasi status gateway:
                  </label>
                  <select
                    id={`trx-m-status-${trx.id}`}
                    value={trx.status}
                    onChange={(e) => onUpdateStatus(trx.id, e.target.value as TransactionStatus)}
                    className="min-h-[44px] rounded-[10px] border border-[#647c99]/75 bg-white px-3 text-xs font-bold text-[#042c60]"
                  >
                    <option value="paid">Berhasil</option>
                    <option value="pending">Pending</option>
                    <option value="failed">Gagal</option>
                  </select>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
