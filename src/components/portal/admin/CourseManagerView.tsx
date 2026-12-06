import { useEffect, useRef, useState, type FormEvent } from 'react';
import { formatRupiah } from '../../../lib/certificate';
import { isValidYouTubeUrl } from '../../../lib/youtube';
import { hasPaidCourseAccess } from '../../../services/portalApi';
import type { CourseFormat, CourseInput, CourseStatus, PortalCourse, PortalStoreState } from '../../../types/portal';
import { PortalIcons } from '../PortalIcons';

interface CourseManagerViewProps {
  state: PortalStoreState;
  onCreate: (input: CourseInput) => void;
  onUpdate: (courseId: string, input: CourseInput) => void;
  onDelete: (courseId: string) => void;
}

const COVER_OPTIONS = [
  { label: 'Sampul Nahwu Shorof', value: '/images/kelas-nahwu.jpg' },
  { label: 'Sampul Muhadatsah', value: '/images/kelas-muhadatsah.jpg' },
  { label: 'Sampul Balaghah', value: '/images/kelas-balaghah.jpg' },
  { label: 'Sampul Debat Bahasa Arab', value: '/images/kelas-debat.jpg' },
];

interface DraftVideoRow {
  id?: string;
  title: string;
  youtubeUrl: string;
  durationLabel: string;
}

function emptyCourseDraft(): CourseInput {
  return {
    title: '',
    category: 'Nahwu & Shorof',
    level: 'Semua Tingkat',
    format: 'Video Eksklusif',
    price: 50000,
    schedule: 'Akses rekaman kapan saja',
    description: '',
    youtubePlaylistUrl: '',
    coverImage: '/images/kelas-nahwu.jpg',
    status: 'published',
    videos: [{ title: 'Pertemuan 1: Pengantar Materi', youtubeUrl: '', durationLabel: '15:00' }],
  };
}

export default function CourseManagerView({ state, onCreate, onUpdate, onDelete }: CourseManagerViewProps) {
  const [query, setQuery] = useState('');
  const [editingCourse, setEditingCourse] = useState<PortalCourse | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [deletingCourse, setDeletingCourse] = useState<PortalCourse | null>(null);

  const [form, setForm] = useState<CourseInput>(emptyCourseDraft);
  const [formError, setFormError] = useState<string | null>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!modalOpen && !deletingCourse) return;
    if (modalOpen) titleInputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalOpen(false);
        setDeletingCourse(null);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [modalOpen, deletingCourse]);

  const filtered = state.courses.filter((c) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      c.title.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q)
    );
  });

  const openCreate = () => {
    setEditingCourse(null);
    setForm(emptyCourseDraft());
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (course: PortalCourse) => {
    setEditingCourse(course);
    setForm({
      title: course.title,
      category: course.category,
      level: course.level,
      format: course.format,
      price: course.price,
      schedule: course.schedule,
      description: course.description,
      youtubePlaylistUrl: course.youtubePlaylistUrl,
      coverImage: course.coverImage,
      status: course.status,
      videos: course.videos.map((v) => ({
        id: v.id,
        title: v.title,
        youtubeUrl: v.youtubeUrl,
        durationLabel: v.durationLabel,
      })),
    });
    setFormError(null);
    setModalOpen(true);
  };

  const updateVideoRow = (idx: number, patch: Partial<DraftVideoRow>) => {
    setForm((prev) => ({
      ...prev,
      videos: prev.videos.map((row, i) => (i === idx ? { ...row, ...patch } : row)),
    }));
  };

  const addVideoRow = () => {
    setForm((prev) => ({
      ...prev,
      videos: [
        ...prev.videos,
        {
          title: `Pertemuan ${prev.videos.length + 1}: Judul materi`,
          youtubeUrl: '',
          durationLabel: '15:00',
        },
      ],
    }));
  };

  const removeVideoRow = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      videos: prev.videos.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!form.title.trim()) {
      setFormError('Judul kelas wajib diisi.');
      return;
    }
    if (form.price < 0 || Number.isNaN(form.price)) {
      setFormError('Harga kelas harus berupa angka 0 atau lebih.');
      return;
    }
    if (form.youtubePlaylistUrl.trim() && !isValidYouTubeUrl(form.youtubePlaylistUrl)) {
      setFormError('Format link playlist YouTube tidak valid. Gunakan link youtube.com atau youtu.be.');
      return;
    }
    const invalidVideo = form.videos.find(
      (v) => v.title.trim() !== '' && v.youtubeUrl.trim() !== '' && !isValidYouTubeUrl(v.youtubeUrl),
    );
    if (invalidVideo) {
      setFormError(`Link YouTube pada "${invalidVideo.title}" tidak valid. Periksa kembali tautannya.`);
      return;
    }

    if (editingCourse) {
      onUpdate(editingCourse.id, form);
    } else {
      onCreate(form);
    }
    setModalOpen(false);
  };

  const enrolledStudentCount = (courseId: string) =>
    state.users.filter((u) => u.role === 'student' && hasPaidCourseAccess(state, u.id, courseId)).length;

  const inputCls =
    'mt-1 w-full rounded-[12px] border border-[#647c99]/75 bg-white px-3.5 py-2.5 text-sm font-medium text-[#042c60] placeholder:text-[#47617f]/80 focus:border-[#042c60] focus:outline-none';

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#47617f]">
            {PortalIcons.search({ className: 'h-4 w-4' })}
          </span>
          <label htmlFor="course-search" className="sr-only">
            Cari kelas
          </label>
          <input
            id="course-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul atau kategori kelas..."
            className="min-h-[44px] w-full rounded-full border border-[#647c99]/75 bg-white pl-10 pr-4 text-sm font-medium text-[#042c60] placeholder:text-[#47617f]/80 focus:border-[#042c60] focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#042c60] px-5 text-sm font-bold text-[#ffd83d] transition-colors hover:bg-[#032244]"
        >
          {PortalIcons.plus({ className: 'h-4 w-4' })}
          <span>Tambah Kelas Baru</span>
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[20px] border border-dashed border-[#042c60]/25 bg-white p-8 text-center">
          <p className="text-base font-bold text-[#042c60]">
            {state.courses.length === 0 ? 'Belum ada kelas terdaftar' : 'Tidak ada kelas yang cocok dengan pencarian'}
          </p>
          <p className="mt-1 text-sm text-[#47617f]">
            Tambahkan kelas beserta harga, deskripsi, dan link playlist atau video YouTube untuk ditampilkan ke peserta.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[14px] border-2 border-[#042c60] bg-white">
          <table className="w-full min-w-[860px] border-collapse text-left text-sm">
            <caption className="sr-only">Daftar kelas ({filtered.length})</caption>
            <thead>
              <tr className="border-b-2 border-[#042c60] bg-[#d3e7fb]/60 font-mono text-[12px] text-[#042c60]">
                <th scope="col" className="px-4 py-3 font-medium">kelas</th>
                <th scope="col" className="px-4 py-3 font-medium">format · tingkat</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">harga</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">video</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">peserta</th>
                <th scope="col" className="px-4 py-3 font-medium">status</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-dotted divide-[#042c60]/20">
              {filtered.map((course) => (
                <tr key={course.id} className="hover:bg-[#f7fbff]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={course.coverImage}
                        alt=""
                        width="96"
                        height="54"
                        className="h-[54px] w-[96px] shrink-0 rounded-[8px] border border-[#042c60]/15 object-cover"
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-[#042c60]">{course.title}</p>
                        <p className="text-xs font-medium text-[#47617f]">{course.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs font-medium text-[#47617f]">
                    {course.format}
                    <span className="block">{course.level}</span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-bold text-[#042c60]">{formatRupiah(course.price)}</td>
                  <td className="px-4 py-3 text-right font-mono text-[#042c60]">{course.videos.length}</td>
                  <td className="px-4 py-3 text-right font-mono text-[#042c60]">{enrolledStudentCount(course.id)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-[6px] px-2.5 py-1 text-[11px] font-bold ${
                        course.status === 'published' ? 'bg-[#dff7ec] text-[#0e603b]' : 'bg-[#fef3c7] text-[#854d0e]'
                      }`}
                    >
                      {course.status === 'published' ? 'Terbit' : 'Draf'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(course)}
                        aria-label={`Edit ${course.title}`}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[8px] border-2 border-[#042c60] bg-white px-3 text-xs font-bold text-[#042c60] hover:bg-[#ffd83d]"
                      >
                        {PortalIcons.edit({ className: 'h-3.5 w-3.5' })}
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingCourse(course)}
                        aria-label={`Hapus ${course.title}`}
                        className="inline-flex min-h-[38px] items-center justify-center rounded-[8px] border-2 border-[#991b1b]/40 bg-white px-2.5 text-[#991b1b] hover:bg-[#fee2e2]"
                      >
                        {PortalIcons.trash({ className: 'h-4 w-4' })}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="course-modal-title"
        >
          <button
            type="button"
            aria-label="Tutup form kelas"
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 bg-[#042c60]/55"
          />
          <div className="relative z-10 max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-[24px] border border-[#042c60]/15 bg-white p-5 shadow-2xl sm:p-6">
            <div className="flex items-center justify-between gap-3 border-b border-dashed border-[#042c60]/18 pb-4">
              <div>
                <h2 id="course-modal-title" className="font-display text-xl text-[#042c60] sm:text-2xl">
                  {editingCourse ? 'Edit Kelas & Playlist Video' : 'Tambah Kelas Baru'}
                </h2>
                <p className="text-xs font-medium text-[#47617f]">
                  Perubahan langsung tersinkron ke Dashboard Peserta pada browser ini.
                </p>
              </div>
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
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="course-title" className="block text-sm font-bold text-[#042c60]">
                    Judul Kelas
                  </label>
                  <input
                    ref={titleInputRef}
                    id="course-title"
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Contoh: Kelas Shorof Praktis"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label htmlFor="course-price" className="block text-sm font-bold text-[#042c60]">
                    Harga Kelas (Rupiah)
                  </label>
                  <input
                    id="course-price"
                    type="number"
                    min="0"
                    step="1000"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label htmlFor="course-category" className="block text-sm font-bold text-[#042c60]">
                    Kategori
                  </label>
                  <input
                    id="course-category"
                    type="text"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="Nahwu & Shorof, Muhadatsah, Balaghah"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label htmlFor="course-format" className="block text-sm font-bold text-[#042c60]">
                    Format Kelas
                  </label>
                  <select
                    id="course-format"
                    value={form.format}
                    onChange={(e) => setForm({ ...form, format: e.target.value as CourseFormat })}
                    className={inputCls}
                  >
                    <option value="Video Eksklusif">Video Eksklusif</option>
                    <option value="Live Zoom + Rekaman">Live Zoom + Rekaman</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="course-status" className="block text-sm font-bold text-[#042c60]">
                    Status Publikasi
                  </label>
                  <select
                    id="course-status"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as CourseStatus })}
                    className={inputCls}
                  >
                    <option value="published">Terbit (Tampil di Peserta)</option>
                    <option value="draft">Draf (Tersembunyi)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="course-cover" className="block text-sm font-bold text-[#042c60]">
                    Gambar Sampul
                  </label>
                  <select
                    id="course-cover"
                    value={form.coverImage}
                    onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                    className={inputCls}
                  >
                    {COVER_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="course-level" className="block text-sm font-bold text-[#042c60]">
                    Tingkat Peserta
                  </label>
                  <input
                    id="course-level"
                    type="text"
                    value={form.level}
                    onChange={(e) => setForm({ ...form, level: e.target.value })}
                    placeholder="Semua Tingkat atau Lanjutan"
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="course-desc" className="block text-sm font-bold text-[#042c60]">
                    Deskripsi Kelas
                  </label>
                  <textarea
                    id="course-desc"
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Jelaskan materi yang dipelajari dan hasil belajar peserta..."
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="course-playlist" className="block text-sm font-bold text-[#042c60]">
                    Link Playlist YouTube Kelas
                  </label>
                  <input
                    id="course-playlist"
                    type="url"
                    value={form.youtubePlaylistUrl}
                    onChange={(e) => setForm({ ...form, youtubePlaylistUrl: e.target.value })}
                    placeholder="https://www.youtube.com/playlist?list=..."
                    className={inputCls}
                  />
                  <p className="mt-1 text-xs font-medium text-[#47617f]">
                    Tempel link playlist YouTube utama, lalu isi daftar video di bawah agar progres tiap pertemuan tercatat sampai 100%.
                  </p>
                </div>
              </div>

              <div className="rounded-[16px] border border-[#042c60]/12 bg-[#f4f9ff] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#042c60]">Daftar Video Pembelajaran ({form.videos.length})</h3>
                    <p className="text-xs font-medium text-[#47617f]">
                      Peserta mendapatkan sertifikat otomatis saat seluruh video di daftar ini selesai ditonton.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addVideoRow}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#042c60] bg-white px-4 text-xs font-bold text-[#042c60] hover:bg-[#edf5ff]"
                  >
                    {PortalIcons.plus({ className: 'h-3.5 w-3.5' })}
                    <span>Tambah Video</span>
                  </button>
                </div>

                <div className="mt-3 space-y-3">
                  {form.videos.map((video, idx) => (
                    <div
                      key={video.id ?? `draft-${idx}`}
                      className="grid gap-2.5 rounded-[12px] border border-[#042c60]/10 bg-white p-3 sm:grid-cols-[1fr_1fr_92px_44px]"
                    >
                      <div>
                        <label htmlFor={`vid-title-${idx}`} className="block text-[11px] font-bold text-[#47617f]">
                          Judul Video {idx + 1}
                        </label>
                        <input
                          id={`vid-title-${idx}`}
                          type="text"
                          value={video.title}
                          onChange={(e) => updateVideoRow(idx, { title: e.target.value })}
                          placeholder="Judul pertemuan"
                          className="mt-1 min-h-[44px] w-full rounded-[10px] border border-[#647c99]/70 px-3 py-2 text-xs font-semibold text-[#042c60]"
                        />
                      </div>

                      <div>
                        <label htmlFor={`vid-url-${idx}`} className="block text-[11px] font-bold text-[#47617f]">
                          Link YouTube Video
                        </label>
                        <input
                          id={`vid-url-${idx}`}
                          type="url"
                          value={video.youtubeUrl}
                          onChange={(e) => updateVideoRow(idx, { youtubeUrl: e.target.value })}
                          placeholder="https://www.youtube.com/watch?v=..."
                          className="mt-1 min-h-[44px] w-full rounded-[10px] border border-[#647c99]/70 px-3 py-2 text-xs font-medium text-[#042c60]"
                        />
                      </div>

                      <div>
                        <label htmlFor={`vid-dur-${idx}`} className="block text-[11px] font-bold text-[#47617f]">
                          Durasi
                        </label>
                        <input
                          id={`vid-dur-${idx}`}
                          type="text"
                          value={video.durationLabel}
                          onChange={(e) => updateVideoRow(idx, { durationLabel: e.target.value })}
                          placeholder="15:00"
                          className="mt-1 min-h-[44px] w-full rounded-[10px] border border-[#647c99]/70 px-3 py-2 text-xs font-semibold text-[#042c60]"
                        />
                      </div>

                      <div className="flex items-end">
                        <button
                          type="button"
                          onClick={() => removeVideoRow(idx)}
                          aria-label={`Hapus video ${idx + 1}`}
                          className="flex h-11 w-full items-center justify-center rounded-[10px] border border-[#991b1b]/35 text-[#991b1b] hover:bg-[#fee2e2] sm:w-11"
                        >
                          {PortalIcons.trash({ className: 'h-4 w-4' })}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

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
                  {editingCourse ? 'Simpan Perubahan Kelas' : 'Tambahkan Kelas'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deletingCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-course-title"
        >
          <button
            type="button"
            aria-label="Batal hapus kelas"
            onClick={() => setDeletingCourse(null)}
            className="fixed inset-0 bg-[#042c60]/55"
          />
          <div className="relative z-10 w-full max-w-md rounded-[22px] border border-[#042c60]/15 bg-white p-6 shadow-2xl">
            <h2 id="delete-course-title" className="font-display text-xl text-[#042c60]">
              Hapus Kelas Ini?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#47617f]">
              Kelas <strong>{deletingCourse.title}</strong> akan dihapus dari daftar katalog. Riwayat transaksi lama tetap tersimpan.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingCourse(null)}
                className="inline-flex min-h-[44px] items-center rounded-full border border-[#7a92ad]/80 px-5 text-sm font-bold text-[#042c60]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onDelete(deletingCourse.id);
                  setDeletingCourse(null);
                }}
                className="inline-flex min-h-[44px] items-center rounded-full bg-[#991b1b] px-5 text-sm font-bold text-white hover:bg-[#7f1d1d]"
              >
                Ya, Hapus Kelas
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
