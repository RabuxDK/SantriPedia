import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import type { BannerInput, BannerTargetType, PortalStoreState, PromoBanner } from '../../../types/portal';
import BannerCarousel, { BANNER_SPEC } from '../BannerCarousel';
import { PortalIcons } from '../PortalIcons';

interface BannerManagerViewProps {
  state: PortalStoreState;
  onCreate: (input: BannerInput) => void;
  onUpdate: (bannerId: string, input: BannerInput) => void;
  onDelete: (bannerId: string) => void;
  onReorder: (bannerId: string, direction: 'up' | 'down') => void;
}

const PRESET_IMAGES = [
  { label: 'Nahwu Shorof', url: '/images/kelas-nahwu.jpg' },
  { label: 'Muhadatsah', url: '/images/kelas-muhadatsah.jpg' },
  { label: 'Balaghah', url: '/images/kelas-balaghah.jpg' },
  { label: 'Debat Arab', url: '/images/kelas-debat.jpg' },
  { label: 'Rekaman Kelas', url: '/images/dashboard-rekaman.jpg' },
];

function isValidExternalUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isValidImageUrl(url: string): boolean {
  const clean = url.trim();
  if (!clean) return false;
  if (clean.startsWith('/') || clean.startsWith('data:image/')) return true;
  return isValidExternalUrl(clean);
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File bukan gambar yang valid.'));
      img.onload = () => {
        const maxWidth = 1280;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function BannerManagerView({
  state,
  onCreate,
  onUpdate,
  onDelete,
  onReorder,
}: BannerManagerViewProps) {
  const sortedBanners = [...(state.banners ?? [])].sort((a, b) => a.order - b.order);
  const firstCourseId = state.courses[0]?.id ?? null;

  const emptyDraft = (): BannerInput => ({
    title: '',
    imageUrl: '/images/kelas-nahwu.jpg',
    targetType: firstCourseId ? 'course' : 'external',
    targetCourseId: firstCourseId,
    externalUrl: '',
    active: true,
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<PromoBanner | null>(null);
  const [deletingBanner, setDeletingBanner] = useState<PromoBanner | null>(null);
  const [form, setForm] = useState<BannerInput>(emptyDraft);
  const [formError, setFormError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [imgSize, setImgSize] = useState<{ w: number; h: number } | null>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!modalOpen && !deletingBanner) return;
    if (modalOpen) titleInputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalOpen(false);
        setDeletingBanner(null);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [modalOpen, deletingBanner]);

  const openCreate = () => {
    setEditingBanner(null);
    setForm(emptyDraft());
    setFormError(null);
    setImgSize(null);
    setModalOpen(true);
  };

  const openEdit = (banner: PromoBanner) => {
    setEditingBanner(banner);
    setForm({
      title: banner.title,
      imageUrl: banner.imageUrl,
      targetType: banner.targetType,
      targetCourseId: banner.targetCourseId ?? firstCourseId,
      externalUrl: banner.externalUrl,
      active: banner.active,
    });
    setFormError(null);
    setImgSize(null);
    setModalOpen(true);
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFormError(null);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setForm((prev) => ({ ...prev, imageUrl: dataUrl }));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal memproses gambar banner.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!form.title.trim()) {
      setFormError('Nama / alt teks banner wajib diisi.');
      return;
    }
    if (!isValidImageUrl(form.imageUrl)) {
      setFormError('Masukkan URL gambar yang valid (https://... atau /images/...) atau unggah file gambar.');
      return;
    }
    if (form.targetType === 'course' && !form.targetCourseId) {
      setFormError('Pilih produk kelas tujuan terlebih dahulu.');
      return;
    }
    if (form.targetType === 'external' && !isValidExternalUrl(form.externalUrl)) {
      setFormError('Masukkan link eksternal yang valid diawali https:// atau http://.');
      return;
    }

    if (editingBanner) {
      onUpdate(editingBanner.id, form);
    } else {
      onCreate(form);
    }
    setModalOpen(false);
  };

  const courseName = (courseId: string | null) =>
    state.courses.find((c) => c.id === courseId)?.title ?? 'Kelas tidak ditemukan';

  const activeCount = sortedBanners.filter((b) => b.active).length;

  const inputCls =
    'mt-1 w-full rounded-[12px] border border-[#647c99]/75 bg-white px-3.5 py-2.5 text-sm font-medium text-[#042c60] placeholder:text-[#47617f]/80 focus:border-[#042c60] focus:outline-none';

  return (
    <div className="space-y-5">
      {/* Pratinjau langsung: tampilan sama persis dengan Home Peserta (full-width, titik progres tengah bawah).
          Klik banner bertujuan kelas membuka form edit-nya; banner eksternal membuka link-nya untuk dites. */}
      {activeCount > 0 && (
        <div className="-mx-4 -mt-6 sm:-mx-6 lg:-mx-8 lg:-mt-7">
          <BannerCarousel
            banners={sortedBanners.filter((b) => b.active)}
            onCourseBanner={openEdit}
            className="border-b-2 border-[#042c60]"
          />
          <p className="bg-[#ffd83d] px-4 py-2 text-center font-mono text-[12px] text-[#042c60] sm:px-6 lg:px-8">
            pratinjau home peserta · klik banner kelas untuk mengedit
          </p>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-semibold text-[#47617f] sm:text-sm">
          {activeCount} banner aktif dari {sortedBanners.length} total banner. Ukuran anjuran <strong className="text-[#042c60]">{BANNER_SPEC.width} × {BANNER_SPEC.height} px (4:1)</strong>, teks penting di tengah.
        </p>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#042c60] px-5 text-sm font-bold text-[#ffd83d] transition-colors hover:bg-[#032244]"
        >
          {PortalIcons.plus({ className: 'h-4 w-4' })}
          <span>Tambah Banner</span>
        </button>
      </div>

      {sortedBanners.length === 0 ? (
        <div className="rounded-[20px] border border-dashed border-[#042c60]/25 bg-white p-8 text-center">
          <p className="text-base font-bold text-[#042c60]">Belum ada banner promo terdaftar</p>
          <p className="mt-1 text-sm text-[#47617f]">
            Tambahkan banner landscape untuk promo kelas atau tautan eksternal pada halaman Home Dashboard Peserta.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {sortedBanners.map((banner, idx) => (
            <article
              key={banner.id}
              className="flex flex-col gap-4 rounded-[18px] border border-[#042c60]/12 bg-white p-4 lg:flex-row lg:items-center"
            >
              <div className="relative aspect-[4/1] w-full shrink-0 overflow-hidden rounded-[12px] border border-[#042c60]/10 bg-[#edf5ff] lg:w-[320px]">
                <img
                  src={banner.imageUrl}
                  alt={banner.title}
                  width="640"
                  height="244"
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-2 top-2 rounded-full bg-[#042c60]/85 px-2.5 py-0.5 text-[11px] font-bold text-[#ffd83d]">
                  #{idx + 1}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      banner.active ? 'bg-[#dff7ec] text-[#0e603b]' : 'bg-[#edf5ff] text-[#47617f]'
                    }`}
                  >
                    {banner.active ? 'Aktif' : 'Nonaktif'}
                  </span>
                  <span className="rounded-full bg-[#ddf4ff] px-2.5 py-0.5 text-[11px] font-bold text-[#0b5e8a]">
                    {banner.targetType === 'course' ? 'Produk Kelas' : 'Link Eksternal'}
                  </span>
                </div>
                <h2 className="mt-1.5 truncate text-base font-bold text-[#042c60]">{banner.title}</h2>
                <p className="mt-1 truncate text-xs font-medium text-[#47617f]">
                  Tujuan:{' '}
                  <strong className="text-[#042c60]">
                    {banner.targetType === 'course' ? courseName(banner.targetCourseId) : banner.externalUrl}
                  </strong>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => onReorder(banner.id, 'up')}
                  aria-label={`Naikkan urutan ${banner.title}`}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#7a92ad]/60 bg-white text-[#042c60] hover:bg-[#edf5ff] disabled:opacity-35"
                >
                  {PortalIcons.arrowUp({ className: 'h-4 w-4' })}
                </button>
                <button
                  type="button"
                  disabled={idx === sortedBanners.length - 1}
                  onClick={() => onReorder(banner.id, 'down')}
                  aria-label={`Turunkan urutan ${banner.title}`}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#7a92ad]/60 bg-white text-[#042c60] hover:bg-[#edf5ff] disabled:opacity-35"
                >
                  {PortalIcons.arrowDown({ className: 'h-4 w-4' })}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate(banner.id, {
                      title: banner.title,
                      imageUrl: banner.imageUrl,
                      targetType: banner.targetType,
                      targetCourseId: banner.targetCourseId,
                      externalUrl: banner.externalUrl,
                      active: !banner.active,
                    })
                  }
                  className="inline-flex min-h-[40px] items-center rounded-full border border-[#042c60]/25 bg-white px-3.5 text-xs font-bold text-[#042c60] hover:bg-[#edf5ff]"
                >
                  {banner.active ? 'Nonaktifkan' : 'Aktifkan'}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(banner)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#042c60] bg-white px-3.5 text-xs font-bold text-[#042c60] hover:bg-[#edf5ff]"
                >
                  {PortalIcons.edit({ className: 'h-3.5 w-3.5' })}
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingBanner(banner)}
                  aria-label={`Hapus ${banner.title}`}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-[#991b1b]/40 bg-white px-3.5 text-xs font-bold text-[#991b1b] hover:bg-[#fee2e2]"
                >
                  {PortalIcons.trash({ className: 'h-3.5 w-3.5' })}
                  <span>Hapus</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="banner-modal-title"
        >
          <button
            type="button"
            aria-label="Tutup form banner"
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 bg-[#042c60]/55"
          />
          <div className="relative z-10 max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-[24px] border border-[#042c60]/15 bg-white p-5 shadow-2xl sm:p-6">
            <div className="flex items-center justify-between gap-3 border-b border-dashed border-[#042c60]/18 pb-4">
              <h2 id="banner-modal-title" className="font-display text-xl text-[#042c60] sm:text-2xl">
                {editingBanner ? 'Edit Banner Promo' : 'Tambah Banner Promo'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup form"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#7a92ad]/60 text-[#042c60] hover:bg-[#edf5ff]"
              >
                {PortalIcons.close({ className: 'h-5 w-5' })}
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
              <div>
                <p className="text-xs font-bold text-[#47617f]">Pratinjau desktop (4:1). Kotak putus-putus = area yang tetap terlihat di mobile (2:1).</p>
                <div className="relative mt-1.5 aspect-[4/1] w-full overflow-hidden rounded-[14px] border border-[#042c60]/15 bg-[#edf5ff]">
                  <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/4 right-1/4 z-10 border-2 border-dashed border-[#ffd83d] shadow-[0_0_0_999px_rgba(4,44,96,.35)]" />
                  {form.imageUrl ? (
                    <img
                      src={form.imageUrl}
                      alt={form.title || 'Pratinjau banner'}
                      onLoad={(e) => setImgSize({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs font-semibold text-[#47617f]">
                      Pilih atau unggah gambar landscape
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="banner-title" className="block text-sm font-bold text-[#042c60]">
                  Nama / Alt Teks Banner
                </label>
                <input
                  ref={titleInputRef}
                  id="banner-title"
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Contoh: Promo Kelas Nahwu Shorof Batch Baru"
                  className={inputCls}
                />
              </div>

              <div>
                <p className="text-sm font-bold text-[#042c60]">Gambar Banner</p>
                <div className="mt-1.5 rounded-[10px] border-2 border-dashed border-[#042c60]/25 bg-[#f7fbff] px-3.5 py-2.5 text-xs leading-relaxed text-[#47617f]">
                  <p>
                    Ukuran anjuran <strong className="text-[#042c60]">{BANNER_SPEC.width} × {BANNER_SPEC.height} px</strong> (rasio 4:1), JPG/PNG/WebP di bawah 500 KB.
                    Simpan teks dan wajah di <strong className="text-[#042c60]">{BANNER_SPEC.safeWidth} px bagian tengah</strong>, karena di mobile sisi kiri dan kanan terpotong.
                  </p>
                  {imgSize && (
                    <p className={`mt-1 font-bold ${Math.abs(imgSize.w / imgSize.h - 4) > 0.4 ? 'text-[#991b1b]' : 'text-[#0e603b]'}`}>
                      Gambar ini {imgSize.w} × {imgSize.h} px (rasio {(imgSize.w / imgSize.h).toFixed(1)}:1)
                      {Math.abs(imgSize.w / imgSize.h - 4) > 0.4 ? ', bagian atas/bawah atau samping akan terpotong.' : ', sudah pas.'}
                      {imgSize.w < BANNER_SPEC.width && Math.abs(imgSize.w / imgSize.h - 4) <= 0.4 ? ' Resolusi di bawah anjuran, bisa tampak buram di layar lebar.' : ''}
                    </p>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {PRESET_IMAGES.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, imageUrl: preset.url }))}
                      className={`min-h-[38px] rounded-full border px-3 text-xs font-bold transition-colors ${
                        form.imageUrl === preset.url
                          ? 'border-[#042c60] bg-[#042c60] text-[#ffd83d]'
                          : 'border-[#7a92ad]/70 bg-white text-[#042c60] hover:bg-[#edf5ff]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto]">
                  <div>
                    <label htmlFor="banner-image-url" className="block text-xs font-bold text-[#47617f]">
                      URL Gambar Banner
                    </label>
                    <input
                      id="banner-image-url"
                      type="text"
                      value={form.imageUrl.startsWith('data:') ? '' : form.imageUrl}
                      onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                      placeholder="https://... atau /images/kelas-nahwu.jpg"
                      className={inputCls}
                    />
                  </div>
                  <div className="flex items-end">
                    <label className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-[#042c60] bg-[#f4f9ff] px-4 text-xs font-bold text-[#042c60] hover:bg-[#edf5ff] sm:w-auto">
                      {PortalIcons.image({ className: 'h-4 w-4' })}
                      <span>{uploading ? 'Memproses...' : 'Unggah Gambar'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <fieldset>
                <legend className="text-sm font-bold text-[#042c60]">Arah Tujuan Saat Banner Diklik</legend>
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                  {(
                    [
                      { value: 'course', label: 'Produk Kelas' },
                      { value: 'external', label: 'Link Eksternal' },
                    ] as Array<{ value: BannerTargetType; label: string }>
                  ).map((opt) => (
                    <label
                      key={opt.value}
                      className={`flex min-h-[44px] items-center gap-2 rounded-[12px] border px-3.5 py-2 text-sm font-bold transition-colors ${
                        form.targetType === opt.value
                          ? 'border-[#042c60] bg-[#ddf4ff] text-[#042c60]'
                          : 'border-[#7a92ad]/60 bg-white text-[#47617f]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="banner-target-type"
                        checked={form.targetType === opt.value}
                        onChange={() =>
                          setForm((prev) => ({
                            ...prev,
                            targetType: opt.value,
                            targetCourseId: opt.value === 'course' ? prev.targetCourseId ?? firstCourseId : null,
                          }))
                        }
                        className="accent-[#042c60]"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {form.targetType === 'course' ? (
                <div>
                  <label htmlFor="banner-target-course" className="block text-sm font-bold text-[#042c60]">
                    Pilih Produk Kelas Tujuan
                  </label>
                  <select
                    id="banner-target-course"
                    value={form.targetCourseId ?? ''}
                    onChange={(e) => setForm({ ...form, targetCourseId: e.target.value || null })}
                    className={inputCls}
                  >
                    {state.courses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.title} ({course.category})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label htmlFor="banner-external-url" className="block text-sm font-bold text-[#042c60]">
                    Link Eksternal Tujuan
                  </label>
                  <input
                    id="banner-external-url"
                    type="url"
                    value={form.externalUrl}
                    onChange={(e) => setForm({ ...form, externalUrl: e.target.value })}
                    placeholder="https://www.instagram.com/santri_pedia.id"
                    className={inputCls}
                  />
                </div>
              )}

              <label className="flex min-h-[44px] items-center gap-2.5 rounded-[12px] border border-[#042c60]/12 bg-[#f4f9ff] px-3.5 py-2 text-sm font-bold text-[#042c60]">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="h-4 w-4 accent-[#042c60]"
                />
                <span>Aktif tampil di carousel Home Peserta</span>
              </label>

              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-[12px] bg-[#fee2e2] px-4 py-3 text-xs font-bold text-[#991b1b]"
                >
                  {PortalIcons.xCircle({ className: 'mt-0.5 h-4 w-4 shrink-0' })}
                  <span>{formError}</span>
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-3 border-t border-dashed border-[#042c60]/18 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#7a92ad]/80 bg-white px-5 text-sm font-bold text-[#042c60] hover:bg-[#edf5ff]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#042c60] px-6 text-sm font-bold text-[#ffd83d] hover:bg-[#032244]"
                >
                  {editingBanner ? 'Simpan Perubahan' : 'Tambahkan Banner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deletingBanner && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-banner-title"
        >
          <button
            type="button"
            aria-label="Batal hapus banner"
            onClick={() => setDeletingBanner(null)}
            className="fixed inset-0 bg-[#042c60]/55"
          />
          <div className="relative z-10 w-full max-w-md rounded-[22px] border border-[#042c60]/15 bg-white p-6 shadow-2xl">
            <h2 id="delete-banner-title" className="font-display text-xl text-[#042c60]">
              Hapus Banner Ini?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#47617f]">
              Banner <strong>{deletingBanner.title}</strong> akan dihapus dari carousel Home Peserta.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingBanner(null)}
                className="inline-flex min-h-[44px] items-center rounded-full border border-[#7a92ad]/80 px-5 text-sm font-bold text-[#042c60]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onDelete(deletingBanner.id);
                  setDeletingBanner(null);
                }}
                className="inline-flex min-h-[44px] items-center rounded-full bg-[#991b1b] px-5 text-sm font-bold text-white hover:bg-[#7f1d1d]"
              >
                Ya, Hapus Banner
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
