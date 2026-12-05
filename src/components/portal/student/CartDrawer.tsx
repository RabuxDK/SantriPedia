import { useEffect, useRef, useState } from 'react';
import { formatRupiah } from '../../../lib/certificate';
import type { PaymentMethod, PortalCourse } from '../../../types/portal';
import { PortalIcons } from '../PortalIcons';

interface CartDrawerProps {
  open: boolean;
  items: PortalCourse[];
  onClose: () => void;
  onRemoveItem: (courseId: string) => void;
  onCheckout: (method: PaymentMethod, payImmediately: boolean) => void;
  onBrowseProducts: () => void;
}

const PAYMENT_METHODS: PaymentMethod[] = ['QRIS', 'Virtual Account', 'E-Wallet', 'Transfer Bank'];

export default function CartDrawer({
  open,
  items,
  onClose,
  onRemoveItem,
  onCheckout,
  onBrowseProducts,
}: CartDrawerProps) {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('QRIS');
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const drawerRootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = drawerRootRef.current as (HTMLDivElement & { inert?: boolean }) | null;
    if (root) root.inert = !open;
    if (!open) return;
    const focusTimer = window.setTimeout(() => closeBtnRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const totalAmount = items.reduce((sum, course) => sum + course.price, 0);

  return (
    <div
      ref={drawerRootRef}
      aria-hidden={!open}
      className={`fixed inset-0 z-50 flex justify-end transition-[visibility] duration-300 motion-reduce:transition-none ${
        open ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
      }`}
      role="dialog"
      aria-modal={open ? 'true' : undefined}
      aria-labelledby="cart-drawer-title"
    >
      <button
        type="button"
        tabIndex={open ? 0 : -1}
        aria-label="Tutup panel keranjang"
        onClick={onClose}
        className={`fixed inset-0 bg-[#042c60]/50 backdrop-blur-[2px] transition-opacity duration-300 ease-out motion-reduce:transition-none ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <div
        className={`relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-dashed border-[#042c60]/18 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#edf5ff] text-[#042c60]">
              {PortalIcons.cart({ className: 'h-5 w-5' })}
            </span>
            <div>
              <h2 id="cart-drawer-title" className="font-display text-xl text-[#042c60]">
                Keranjang Kelas
              </h2>
              <p className="text-xs font-medium text-[#47617f]">
                {items.length} kelas dipilih untuk pembelian
              </p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup keranjang"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#7a92ad]/60 text-[#042c60] transition-colors hover:bg-[#edf5ff]"
          >
            {PortalIcons.close({ className: 'h-5 w-5' })}
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-10 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#edf5ff] text-[#042c60]">
                {PortalIcons.cart({ className: 'h-7 w-7' })}
              </span>
              <p className="mt-4 text-base font-bold text-[#042c60]">Keranjang Anda masih kosong</p>
              <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-[#47617f]">
                Tambahkan produk kelas dari menu Home untuk membeli satu atau beberapa kelas sekaligus.
              </p>
              <button
                type="button"
                onClick={onBrowseProducts}
                className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#042c60] px-6 text-sm font-bold text-[#ffd83d] transition-colors hover:bg-[#032244]"
              >
                Lihat Produk Kelas
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <ul className="space-y-3">
                {items.map((course) => (
                  <li
                    key={course.id}
                    className="flex items-start gap-3.5 rounded-[16px] border border-[#042c60]/12 bg-[#f4f9ff] p-3.5"
                  >
                    <img
                      src={course.coverImage}
                      alt={`Sampul ${course.title}`}
                      width="80"
                      height="56"
                      className="h-14 w-20 shrink-0 rounded-[10px] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold text-[#0b5e8a]">{course.category}</p>
                      <h3 className="truncate text-sm font-bold text-[#042c60]">{course.title}</h3>
                      <p className="mt-0.5 text-xs font-medium text-[#47617f]">
                        {course.videos.length} video materi · {course.format}
                      </p>
                      <p className="mt-1.5 text-sm font-extrabold text-[#042c60]">
                        {formatRupiah(course.price)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(course.id)}
                      aria-label={`Hapus ${course.title} dari keranjang`}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-[#991b1b]/25 bg-white text-[#991b1b] transition-colors hover:bg-[#fee2e2]"
                    >
                      {PortalIcons.trash({ className: 'h-4 w-4' })}
                    </button>
                  </li>
                ))}
              </ul>

              <fieldset className="rounded-[16px] border border-[#042c60]/12 bg-white p-4">
                <legend className="px-1 text-sm font-bold text-[#042c60]">Metode Pembayaran</legend>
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
                        name="cart-payment-method"
                        checked={selectedMethod === method}
                        onChange={() => setSelectedMethod(method)}
                        className="accent-[#042c60]"
                      />
                      <span>{method}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="shrink-0 border-t border-dashed border-[#042c60]/18 bg-[#f4f9ff] px-5 py-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#47617f]">Total Pembayaran ({items.length} kelas)</span>
              <span className="font-display text-2xl text-[#042c60]">{formatRupiah(totalAmount)}</span>
            </div>
            <div className="mt-4 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => onCheckout(selectedMethod, true)}
                className="inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-[#042c60] px-5 text-sm font-bold text-[#ffd83d] transition-colors hover:bg-[#032244]"
              >
                Bayar Sekarang
              </button>
              <button
                type="button"
                onClick={() => onCheckout(selectedMethod, false)}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border-2 border-[#042c60]/30 bg-white px-5 text-sm font-bold text-[#042c60] transition-colors hover:bg-[#edf5ff]"
              >
                Buat Tagihan Pending
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
