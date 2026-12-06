import { useEffect, useRef, useState, type FormEvent } from 'react';
import { formatRupiah } from '../../../lib/certificate';
import { isValidYouTubeUrl } from '../../../lib/youtube';
import { hasPaidCourseAccess } from '../../../services/portalApi';
import type { CourseFormat, CourseInput, CourseStatus, PortalCourse, PortalStoreState, QuizQuestion } from '../../../types/portal';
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
  description?: string;
  section?: string;
  isQuiz?: boolean;
  shuffleQuestions?: boolean;
  shuffleOptions?: boolean;
  quizQuestions?: QuizQuestion[];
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
    introTitle: '',
    coverImage: '/images/kelas-nahwu.jpg',
    status: 'published',
    videos: [{ title: 'Pertemuan 1: Pengantar Materi', youtubeUrl: '', durationLabel: '15:00' }],
  };
}

export default function CourseManagerView({ state, onCreate, onUpdate, onDelete }: CourseManagerViewProps) {
  const [query, setQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [sortKey, setSortKey] = useState<'title' | 'price' | 'videos' | 'students' | 'revenue' | 'status' | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [editingCourse, setEditingCourse] = useState<PortalCourse | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [activeVideoIdx, setActiveVideoIdx] = useState(0);
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});
  const [savedNotice, setSavedNotice] = useState(false);
  const [introTitle, setIntroTitle] = useState('Introduction Â· Playlist Kelas');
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

  const monthKey = (iso: string) => (iso ? iso.slice(0, 7) : '');
  const formatMonthLabel = (ym: string) => {
    const [y, m] = ym.split('-');
    const names = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const idx = Number(m) - 1;
    return `${names[idx] ?? m} ${y}`;
  };

  const availableMonths = Array.from(
    new Set([
      ...state.courses.map((c) => monthKey(c.createdAt)),
      ...state.transactions.map((t) => monthKey(t.createdAt)),
    ].filter(Boolean))
  ).sort((a, b) => b.localeCompare(a));

  const filtered = state.courses.filter((c) => {
    if (selectedMonth !== 'all' && monthKey(c.createdAt) !== selectedMonth) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
  return (
      c.title.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q)
    );
  });

  const paidTxInMonth = state.transactions.filter(
    (t) => t.status === 'paid' && (selectedMonth === 'all' || monthKey(t.createdAt) === selectedMonth)
  );
  const totalRevenue = paidTxInMonth.reduce((sum, t) => sum + t.amount, 0);
  const courseRevenue = (courseId: string) =>
    paidTxInMonth.filter((t) => t.courseId === courseId).reduce((sum, t) => sum + t.amount, 0);
  const enrolledStudentCount = (courseId: string) =>
    state.users.filter((u) => u.role === 'student' && hasPaidCourseAccess(state, u.id, courseId)).length;

  const toggleSort = (key: NonNullable<typeof sortKey>) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'title' || key === 'status' ? 'asc' : 'desc');
    }
  };

  const sortIndicator = (key: NonNullable<typeof sortKey>) =>
    sortKey === key ? (sortDir === 'asc' ? ' Ã¢â€ â€˜' : ' Ã¢â€ â€œ') : ' Ã¢â€ â€¢';

  const sorted = [...filtered].sort((a, b) => {
    if (!sortKey) return 0;
    const dir = sortDir === 'asc' ? 1 : -1;
    if (sortKey === 'title') return a.title.localeCompare(b.title) * dir;
    if (sortKey === 'status') return a.status.localeCompare(b.status) * dir;
    if (sortKey === 'price') return (a.price - b.price) * dir;
    if (sortKey === 'videos') return (a.videos.length - b.videos.length) * dir;
    if (sortKey === 'students') return (enrolledStudentCount(a.id) - enrolledStudentCount(b.id)) * dir;
    if (sortKey === 'revenue') return (courseRevenue(a.id) - courseRevenue(b.id)) * dir;
    return 0;
  });

  const openCreate = () => {
    setEditingCourse(null);
    setForm(emptyCourseDraft());
    setFormError(null);
    setActiveVideoIdx(0);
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
      introTitle: course.introTitle ?? '',
      coverImage: course.coverImage,
      status: course.status,
      videos: course.videos.map((v) => ({
        id: v.id,
        title: v.title,
        youtubeUrl: v.youtubeUrl,
        durationLabel: v.durationLabel,
        description: v.description ?? '',
        section: v.section ?? '',
        isQuiz: Boolean(v.isQuiz),
        shuffleQuestions: Boolean(v.shuffleQuestions),
        shuffleOptions: Boolean(v.shuffleOptions),
        quizQuestions: v.quizQuestions ? v.quizQuestions.map((q) => ({ ...q, options: [...q.options] })) : [],
      })),
    });
    setFormError(null);
    setActiveVideoIdx(0);
    setModalOpen(true);
  };

  const updateVideoRow = (idx: number, patch: Partial<DraftVideoRow>) => {
    setForm((prev) => ({
      ...prev,
      videos: prev.videos.map((row, i) => (i === idx ? { ...row, ...patch } : row)),
    }));
  };

  const moveVideoRow = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= form.videos.length) return;
    setForm((prev) => {
      const next = [...prev.videos];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return { ...prev, videos: next };
    });
    if (activeVideoIdx === idx) setActiveVideoIdx(target);
    else if (activeVideoIdx === target) setActiveVideoIdx(idx);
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
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2500);
      return;
    } else {
      onCreate(form);
    }
    setModalOpen(false);
  };

  const inputCls =
    'mt-1 w-full rounded-[12px] border border-[#647c99]/75 bg-white px-3.5 py-2.5 text-sm font-medium text-[#042c60] placeholder:text-[#47617f]/80 focus:border-[#042c60] focus:outline-none';

  if (modalOpen && editingCourse) {
    return (
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="sticky top-20 z-30 flex flex-wrap items-center justify-between gap-3 rounded-[16px] border-2 border-[#042c60] bg-white/95 px-4 py-3 shadow-md backdrop-blur-sm">
          <button
            type="button"
            onClick={() => {
              setModalOpen(false);
              setEditingCourse(null);
            }}
            className="inline-flex items-center gap-2 rounded-full border border-[#042c60]/25 bg-white px-4 py-2 text-xs font-bold text-[#042c60] hover:bg-[#edf5ff]"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            <span>Kembali ke Daftar Kelas</span>
          </button>
          <p className="hidden truncate text-sm font-extrabold text-[#042c60] md:block">{form.title}</p>
          <div className="flex items-center gap-2">
            {savedNotice && (
              <span className="rounded-full bg-[#dff7ec] px-3 py-1 text-xs font-bold text-[#0e603b]">
                âœ“ Perubahan tersimpan
              </span>
            )}
            <button
              type="button"
              onClick={() => setSettingsModalOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#042c60] bg-white px-4 text-xs font-bold text-[#042c60] hover:bg-[#edf5ff]"
            >
              <span>âš™ Pengaturan Kelas</span>
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[40px] items-center rounded-full bg-[#042c60] px-5 text-xs font-bold text-[#ffd83d] hover:bg-[#032244]"
            >
              Simpan Perubahan
            </button>
          </div>
        </div>

        {formError && (
          <div role="alert" className="rounded-[12px] border border-[#991b1b]/30 bg-[#fee2e2] px-4 py-3 text-sm font-semibold text-[#991b1b]">
            {formError}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1.45fr_0.85fr]">
          <div className="space-y-5">
            {activeVideoIdx === -1 ? (
              <>
                <div className="overflow-hidden rounded-[18px] border border-[#042c60]/15 bg-[#042c60]">
                  {(() => {
                    const listMatch = form.youtubePlaylistUrl.match(/[?&]list=([a-zA-Z0-9_-]+)/);
                    const playlistEmbed = listMatch ? `https://www.youtube.com/embed/videoseries?list=${listMatch[1]}&rel=0&modestbranding=1` : '';
                    return playlistEmbed ? (
                      <iframe
                        src={playlistEmbed}
                        title={`Playlist ${form.title}`}
                        className="aspect-video w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : (
                      <div className="flex aspect-video items-center justify-center p-6 text-center text-sm font-semibold text-white/80">
                        Tempel link Playlist YouTube Kelas di bawah untuk menampilkan preview playlist
                      </div>
                    );
                  })()}
                </div>

                <div className="rounded-[18px] border border-[#042c60]/15 bg-white p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#47617f]">
                    Introduction Â· Playlist Kelas
                  </p>
                  <div className="mt-3 space-y-3">
                    <div>
                      <label htmlFor="intro-title-input" className="block text-xs font-bold text-[#042c60]">
                        Judul Introduction
                      </label>
                      <input
                        id="intro-title-input"
                        type="text"
                        value={form.introTitle ?? ''}
                        onChange={(e) => setForm({ ...form, introTitle: e.target.value })}
                        placeholder="Introduction Â· Playlist Kelas"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label htmlFor="intro-playlist-url" className="block text-xs font-bold text-[#042c60]">
                        Link Playlist YouTube Kelas
                      </label>
                      <input
                        id="intro-playlist-url"
                        type="url"
                        value={form.youtubePlaylistUrl}
                        onChange={(e) => setForm({ ...form, youtubePlaylistUrl: e.target.value })}
                        placeholder="https://www.youtube.com/playlist?list=..."
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label htmlFor="intro-course-desc" className="block text-xs font-bold text-[#042c60]">
                        Perkenalan Kelas (Tentang Kelas)
                      </label>
                      <textarea
                        id="intro-course-desc"
                        rows={3}
                        required
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                        placeholder="Jelaskan kelas ini tentang apa, target peserta, dan manfaatnya..."
                        className={inputCls}
                      />
                    </div>
                  </div>
                </div>
              </>
            ) : (() => {
              const currentVideo = form.videos[activeVideoIdx] ?? form.videos[0];
              const match = currentVideo?.youtubeUrl.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{6,})/);
              const embedUrl = match ? `https://www.youtube.com/embed/${match[1]}?rel=0&modestbranding=1` : '';
              return (
                <>
                  {embedUrl && (
                    <div className="overflow-hidden rounded-[18px] border border-[#042c60]/15 bg-[#042c60]">
                      <iframe
                        src={embedUrl}
                        title={currentVideo?.title || 'Preview Video'}
                        className="aspect-video w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  )}

                  {currentVideo && (
                    <div className="rounded-[18px] border border-[#042c60]/15 bg-white p-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#47617f]">
                        Edit Video {activeVideoIdx + 1} dari {form.videos.length}
                      </p>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-bold text-[#042c60]">Bab / Bagian (Opsional)</label>
                          <input
                            type="text"
                            value={currentVideo.section ?? ''}
                            onChange={(e) => updateVideoRow(activeVideoIdx, { section: e.target.value })}
                            onBlur={(e) => {
                              const sec = e.target.value.trim();
                              if (!sec) return;
                              const key = sec.toLowerCase();
                              const lastMatchIdx = form.videos.reduce(
                                (acc, v, i) => (i !== activeVideoIdx && (v.section?.trim().toLowerCase() ?? '') === key ? i : acc),
                                -1,
                              );
                              if (lastMatchIdx === -1) return;
                              setForm((prev) => {
                                const next = [...prev.videos];
                                const [item] = next.splice(activeVideoIdx, 1);
                                const insertAt = lastMatchIdx > activeVideoIdx ? lastMatchIdx : lastMatchIdx + 1;
                                next.splice(insertAt, 0, item);
                                return { ...prev, videos: next };
                              });
                              setActiveVideoIdx(lastMatchIdx > activeVideoIdx ? lastMatchIdx : lastMatchIdx + 1);
                            }}
                            placeholder="Misal: Bab 1: Pengantar"
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-[#042c60]">Judul Video</label>
                          <input
                            type="text"
                            required
                            value={currentVideo.title}
                            onChange={(e) => updateVideoRow(activeVideoIdx, { title: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-[#042c60]">Link YouTube Video (Opsional)</label>
                          <input
                            type="url"
                            value={currentVideo.youtubeUrl}
                            onChange={(e) => updateVideoRow(activeVideoIdx, { youtubeUrl: e.target.value })}
                            placeholder="Kosongkan jika tanpa video"
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-[#042c60]">Durasi</label>
                          <input
                            type="text"
                            required
                            value={currentVideo.durationLabel}
                            onChange={(e) => updateVideoRow(activeVideoIdx, { durationLabel: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                      </div>

                      <div className="mt-4 border-t border-[#042c60]/10 pt-4">
                        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-bold text-[#042c60]">
                          <input
                            type="checkbox"
                            checked={Boolean(currentVideo.isQuiz)}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              updateVideoRow(activeVideoIdx, {
                                isQuiz: checked,
                                quizQuestions:
                                  checked && (!currentVideo.quizQuestions || currentVideo.quizQuestions.length === 0)
                                    ? [{ id: `q-${Date.now()}`, question: '', options: ['', '', '', ''], correctIndex: 0 }]
                                    : currentVideo.quizQuestions,
                              });
                            }}
                            className="h-4 w-4 rounded border-[#042c60] accent-[#042c60]"
                          />
                          <span>Materi ini berupa Kuis (Pilihan Ganda / PG)</span>
                        </label>

                        {currentVideo.isQuiz && (
                          <div className="mt-4 space-y-3">
                            <div className="flex flex-wrap gap-4 rounded-[10px] bg-[#edf5ff]/70 px-3 py-2 text-xs font-bold text-[#042c60]">
                              <label className="inline-flex cursor-pointer items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={Boolean(currentVideo.shuffleQuestions)}
                                  onChange={(e) => updateVideoRow(activeVideoIdx, { shuffleQuestions: e.target.checked })}
                                  className="h-3.5 w-3.5 accent-[#042c60]"
                                />
                                <span>Acak Nomor Soal</span>
                              </label>
                              <label className="inline-flex cursor-pointer items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={Boolean(currentVideo.shuffleOptions)}
                                  onChange={(e) => updateVideoRow(activeVideoIdx, { shuffleOptions: e.target.checked })}
                                  className="h-3.5 w-3.5 accent-[#042c60]"
                                />
                                <span>Acak Jawaban (A–D)</span>
                              </label>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-xs font-bold uppercase tracking-wider text-[#47617f]">
                                Daftar Soal PG ({currentVideo.quizQuestions?.length ?? 0})
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  className="inline-flex items-center gap-1 rounded-full border border-[#042c60]/25 bg-[#edf5ff] px-3 py-1 text-[11px] font-bold text-[#042c60] hover:bg-[#d3e7fb]"
                                >
                                  Download Template
                                </button>
                                <button
                                  type="button"
                                  className="inline-flex items-center gap-1 rounded-full border border-[#042c60]/25 bg-[#edf5ff] px-3 py-1 text-[11px] font-bold text-[#042c60] hover:bg-[#d3e7fb]"
                                >
                                  Import XLSX
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateVideoRow(activeVideoIdx, {
                                      quizQuestions: [
                                        ...(currentVideo.quizQuestions ?? []),
                                        { id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, question: '', options: ['', '', '', ''], correctIndex: 0 },
                                      ],
                                    })
                                  }
                                  className="inline-flex items-center gap-1 rounded-full border border-[#042c60] bg-white px-3 py-1 text-[11px] font-bold text-[#042c60] hover:bg-[#edf5ff]"
                                >
                                  + Tambah Soal
                                </button>
                              </div>
                            </div>

                            {(currentVideo.quizQuestions ?? []).map((q, qIdx) => (
                              <div key={q.id} className="space-y-2.5 rounded-[12px] border border-[#042c60]/15 bg-[#fbfdff] p-3.5">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-[#042c60]">Soal {qIdx + 1}</span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateVideoRow(activeVideoIdx, {
                                        quizQuestions: (currentVideo.quizQuestions ?? []).filter((_, i) => i !== qIdx),
                                      })
                                    }
                                    className="text-[11px] font-bold text-[#991b1b] hover:underline"
                                  >
                                    Hapus Soal
                                  </button>
                                </div>
                                <input
                                  type="text"
                                  value={q.question}
                                  onChange={(e) => {
                                    const next = [...(currentVideo.quizQuestions ?? [])];
                                    next[qIdx] = { ...q, question: e.target.value };
                                    updateVideoRow(activeVideoIdx, { quizQuestions: next });
                                  }}
                                  placeholder="Tulis pertanyaan di sini..."
                                  className={inputCls}
                                />
                                <div className="grid gap-2 sm:grid-cols-2">
                                  {q.options.map((opt, optIdx) => (
                                    <div key={optIdx} className="flex items-center gap-2">
                                      <input
                                        type="radio"
                                        name={`correct-${q.id}`}
                                        checked={q.correctIndex === optIdx}
                                        onChange={() => {
                                          const next = [...(currentVideo.quizQuestions ?? [])];
                                          next[qIdx] = { ...q, correctIndex: optIdx };
                                          updateVideoRow(activeVideoIdx, { quizQuestions: next });
                                        }}
                                        aria-label={`Jadikan pilihan ${String.fromCharCode(65 + optIdx)} jawaban benar`}
                                        className="h-4 w-4 shrink-0 accent-[#042c60]"
                                      />
                                      <input
                                        type="text"
                                        value={opt}
                                        onChange={(e) => {
                                          const next = [...(currentVideo.quizQuestions ?? [])];
                                          const nextOpts = [...q.options];
                                          nextOpts[optIdx] = e.target.value;
                                          next[qIdx] = { ...q, options: nextOpts };
                                          updateVideoRow(activeVideoIdx, { quizQuestions: next });
                                        }}
                                        placeholder={`Pilihan ${String.fromCharCode(65 + optIdx)}`}
                                        className="w-full rounded-[10px] border border-[#647c99]/60 bg-white px-3 py-1.5 text-xs font-medium text-[#042c60] focus:border-[#042c60] focus:outline-none"
                                      />
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </>
              );
            })()}

            {activeVideoIdx !== -1 && (
            <div className="rounded-[18px] border border-[#042c60]/15 bg-white p-5">
              <label htmlFor="edit-video-desc-inline" className="block text-base font-bold text-[#042c60]">
                {`Deskripsi Materi (${activeVideoIdx + 1})`}
              </label>
              <textarea
                id="edit-video-desc-inline"
                rows={3}
                value={form.videos[activeVideoIdx]?.description ?? ''}
                onChange={(e) => updateVideoRow(activeVideoIdx, { description: e.target.value })}
                placeholder="Tulis ringkasan atau catatan untuk materi video ini..."
                className={inputCls}
              />
            </div>
            )}
          </div>

          <aside className="flex flex-col justify-between rounded-[18px] border-2 border-[#042c60] bg-white p-5 lg:sticky lg:top-20 lg:h-[calc(100vh-6.5rem)]">
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[#042c60]">
                  Daftar Video Materi ({form.videos.length})
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    addVideoRow();
                    setActiveVideoIdx(form.videos.length);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-[#042c60] bg-white px-3 py-1 text-[11px] font-bold text-[#042c60] hover:bg-[#edf5ff]"
                >
                  {PortalIcons.plus({ className: 'h-3 w-3' })}
                  <span>Tambah</span>
                </button>
              </div>

              <div className="mt-3 min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
                <button
                  type="button"
                  onClick={() => setActiveVideoIdx(-1)}
                  className={`flex w-full items-center justify-between gap-2 rounded-[12px] border p-3 text-left transition ${
                    activeVideoIdx === -1
                      ? 'border-[#042c60] bg-[#fff3b0]/70'
                      : 'border-[#042c60]/15 bg-[#fbfdff] hover:bg-[#edf5ff]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-[#042c60]">{form.introTitle?.trim() || 'Introduction Â· Playlist Kelas'}</p>
                    <p className="mt-0.5 text-[11px] text-[#47617f]">Perkenalan kelas &amp; akses playlist</p>
                  </div>
                </button>

                {form.videos.map((row, idx) => {
                  const prevSection = idx > 0 ? form.videos[idx - 1]?.section?.trim() : '';
                  const currSection = row.section?.trim() ?? '';
                  const showSectionHeader = currSection && currSection !== prevSection;
                  const isCollapsed = currSection ? Boolean(collapsedSections[currSection]) : false;
                  return (
                    <div key={idx} className={`space-y-1.5 ${showSectionHeader ? 'mt-3 border-t-2 border-dashed border-[#042c60]/20 pt-3' : ''}`}>
                      {showSectionHeader && (
                        <button
                          type="button"
                          onClick={() =>
                            setCollapsedSections((prev) => ({ ...prev, [currSection]: !prev[currSection] }))
                          }
                          className="flex w-full items-center justify-between rounded-[10px] bg-[#edf5ff] px-3 py-2 text-left text-xs font-extrabold text-[#042c60] transition hover:bg-[#d3e7fb]"
                        >
                          <span>{currSection}</span>
                          <span className="text-[11px]">{isCollapsed ? 'â–¸' : 'â–¾'}</span>
                        </button>
                      )}
                      {!isCollapsed && (
                      <div
                        onClick={() => setActiveVideoIdx(idx)}
                        className={`flex cursor-pointer items-center justify-between gap-2 rounded-[12px] border p-3 transition ${
                          currSection ? 'ml-2 rounded-l-none border-l-4 border-l-[#2b8fe6]/60' : ''
                        } ${
                          activeVideoIdx === idx
                            ? 'border-[#042c60] bg-[#edf5ff]'
                            : 'border-[#042c60]/15 bg-white hover:bg-[#f7fbff]'
                        }`}
                      >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#042c60]">
                        {idx + 1}. {row.title || 'Video tanpa judul'}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-[#47617f]">
                        <span>{row.durationLabel}</span>
                        {row.isQuiz && (
                          <span className="rounded bg-[#fff3b0] px-1.5 py-0.5 font-sans text-[10px] font-bold text-[#042c60]">
                            Kuis
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => moveVideoRow(idx, -1)}
                        disabled={idx === 0}
                        aria-label={`Geser video ${idx + 1} ke atas`}
                        className="inline-flex h-8 w-7 items-center justify-center rounded-[8px] border border-[#042c60]/20 text-xs font-bold text-[#042c60] hover:bg-[#edf5ff] disabled:opacity-30"
                      >
                        â†‘
                      </button>
                      <button
                        type="button"
                        onClick={() => moveVideoRow(idx, 1)}
                        disabled={idx === form.videos.length - 1}
                        aria-label={`Geser video ${idx + 1} ke bawah`}
                        className="inline-flex h-8 w-7 items-center justify-center rounded-[8px] border border-[#042c60]/20 text-xs font-bold text-[#042c60] hover:bg-[#edf5ff] disabled:opacity-30"
                      >
                        â†“
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          removeVideoRow(idx);
                          if (activeVideoIdx >= idx && activeVideoIdx > 0) {
                            setActiveVideoIdx(activeVideoIdx - 1);
                          }
                        }}
                        disabled={form.videos.length <= 1}
                        aria-label={`Hapus video ${idx + 1}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#991b1b]/25 text-[#991b1b] hover:bg-[#fee2e2] disabled:opacity-40"
                      >
                        {PortalIcons.trash({ className: 'h-3.5 w-3.5' })}
                      </button>
                    </div>
                    </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 border-t border-[#042c60]/10 pt-4">
              <button
                type="submit"
                className="inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-[#042c60] px-5 text-sm font-bold text-[#ffd83d] hover:bg-[#032244]"
              >
                Simpan Perubahan
              </button>
            </div>
          </aside>
        </div>

        {settingsModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#042c60]/60 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-modal-title"
            onClick={() => setSettingsModalOpen(false)}
          >
            <div
              className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[20px] border-2 border-[#042c60] bg-white p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#042c60]/15 pb-3">
                <h3 id="settings-modal-title" className="text-lg font-bold text-[#042c60]">
                  Pengaturan Data Kelas
                </h3>
                <button
                  type="button"
                  onClick={() => setSettingsModalOpen(false)}
                  className="rounded-full border border-[#042c60]/20 px-3 py-1 text-xs font-bold text-[#042c60] hover:bg-[#edf5ff]"
                >
                  Selesai
                </button>
              </div>

              <div className="mt-4 space-y-4">
                <div>
                  <label htmlFor="edit-course-title" className="block text-xs font-bold text-[#47617f]">Judul Kelas</label>
                  <input id="edit-course-title" type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="edit-course-cat" className="block text-xs font-bold text-[#47617f]">Kategori</label>
                    <input id="edit-course-cat" type="text" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls} />
                  </div>
                  <div>
                    <label htmlFor="edit-course-level" className="block text-xs font-bold text-[#47617f]">Tingkat</label>
                    <input id="edit-course-level" type="text" required value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} className={inputCls} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="edit-course-format" className="block text-xs font-bold text-[#47617f]">Format</label>
                    <select id="edit-course-format" value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value as CourseFormat })} className={inputCls}>
                      <option value="Video Eksklusif">Video Eksklusif</option>
                      <option value="Live Zoom + Rekaman">Live Zoom + Rekaman</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="edit-course-status" className="block text-xs font-bold text-[#47617f]">Status</label>
                    <select id="edit-course-status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as CourseStatus })} className={inputCls}>
                      <option value="published">Terbit</option>
                      <option value="draft">Draf</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="edit-course-price" className="block text-xs font-bold text-[#47617f]">Harga (Rp)</label>
                  <input id="edit-course-price" type="number" min={0} required value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#47617f]">Ganti Gambar Sampul</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') {
                          setForm((prev) => ({ ...prev, coverImage: reader.result as string }));
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                    className="mt-1 w-full rounded-[12px] border border-[#647c99]/75 bg-white px-3 py-2 text-xs font-medium text-[#042c60] file:mr-3 file:rounded-[8px] file:border-0 file:bg-[#042c60] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-[#ffd83d]"
                  />
                </div>
                <div>
                  <label htmlFor="edit-course-desc" className="block text-xs font-bold text-[#47617f]">Tentang Kelas</label>
                  <textarea id="edit-course-desc" rows={3} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} />
                </div>
              </div>
            </div>
          </div>
        )}
      </form>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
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
          <select
            aria-label="Filter per bulan"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="min-h-[44px] rounded-full border border-[#647c99]/75 bg-white px-4 text-sm font-semibold text-[#042c60] focus:border-[#042c60] focus:outline-none"
          >
            <option value="all">Semua Bulan</option>
            {availableMonths.map((ym) => (
              <option key={ym} value={ym}>{formatMonthLabel(ym)}</option>
            ))}
          </select>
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

      {/* Ringkasan Total & Data Per Bulan */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-[12px] border border-[#042c60]/15 bg-white p-4">
          <p className="font-mono text-[11px] text-[#47617f]">total kelas</p>
          <p className="mt-1 text-2xl font-bold text-[#042c60]">{filtered.length}</p>
        </div>
        <div className="rounded-[12px] border border-[#042c60]/15 bg-white p-4">
          <p className="font-mono text-[11px] text-[#47617f]">total video</p>
          <p className="mt-1 text-2xl font-bold text-[#042c60]">{filtered.reduce((s, c) => s + c.videos.length, 0)}</p>
        </div>
        <div className="rounded-[12px] border border-[#042c60]/15 bg-white p-4">
          <p className="font-mono text-[11px] text-[#47617f]">total peserta</p>
          <p className="mt-1 text-2xl font-bold text-[#042c60]">{filtered.reduce((s, c) => s + enrolledStudentCount(c.id), 0)}</p>
        </div>
        <div className="rounded-[12px] border border-[#042c60]/15 bg-[#fff3b0]/60 p-4">
          <p className="font-mono text-[11px] text-[#47617f]">pendapatan ({selectedMonth === 'all' ? 'total' : formatMonthLabel(selectedMonth)})</p>
          <p className="mt-1 text-xl font-bold text-[#042c60]">{formatRupiah(totalRevenue)}</p>
        </div>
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
                <th scope="col" className="px-4 py-3 font-medium">
                  <button type="button" onClick={() => toggleSort('title')} className="hover:underline">
                    kelas{sortIndicator('title')}
                  </button>
                </th>
                <th scope="col" className="px-4 py-3 font-medium">format Ã‚Â· tingkat</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  <button type="button" onClick={() => toggleSort('price')} className="hover:underline">
                    harga{sortIndicator('price')}
                  </button>
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  <button type="button" onClick={() => toggleSort('videos')} className="hover:underline">
                    video{sortIndicator('videos')}
                  </button>
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  <button type="button" onClick={() => toggleSort('students')} className="hover:underline">
                    peserta{sortIndicator('students')}
                  </button>
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  <button type="button" onClick={() => toggleSort('revenue')} className="hover:underline">
                    pendapatan{sortIndicator('revenue')}
                  </button>
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  <button type="button" onClick={() => toggleSort('status')} className="hover:underline">
                    status{sortIndicator('status')}
                  </button>
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-dotted divide-[#042c60]/20">
              {sorted.map((course) => (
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
                  <td className="whitespace-nowrap px-4 py-3 text-right font-bold text-[#042c60]">{formatRupiah(courseRevenue(course.id))}</td>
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

      {modalOpen && !editingCourse && (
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
                  <div className="mt-1 flex items-center gap-3">
                    {form.coverImage && (
                      <img
                        src={form.coverImage}
                        alt="Preview sampul"
                        className="h-11 w-20 shrink-0 rounded-[8px] border border-[#042c60]/20 object-cover"
                      />
                    )}
                    <input
                      id="course-cover"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') {
                            setForm((prev) => ({ ...prev, coverImage: reader.result as string }));
                          }
                        };
                        reader.readAsDataURL(file);
                      }}
                      className="w-full rounded-[12px] border border-[#647c99]/75 bg-white px-3 py-2 text-xs font-medium text-[#042c60] file:mr-3 file:rounded-[8px] file:border-0 file:bg-[#042c60] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-[#ffd83d] hover:file:bg-[#032244] focus:border-[#042c60] focus:outline-none"
                    />
                  </div>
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

                      <div className="mt-4 border-t border-[#042c60]/10 pt-4">
                        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-bold text-[#042c60]">
                          <input
                            type="checkbox"
                            checked={Boolean(currentVideo.isQuiz)}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              updateVideoRow(activeVideoIdx, {
                                isQuiz: checked,
                                quizQuestions:
                                  checked && (!currentVideo.quizQuestions || currentVideo.quizQuestions.length === 0)
                                    ? [{ id: `q-${Date.now()}`, question: '', options: ['', '', '', ''], correctIndex: 0 }]
                                    : currentVideo.quizQuestions,
                              });
                            }}
                            className="h-4 w-4 rounded border-[#042c60] accent-[#042c60]"
                          />
                          <span>Materi ini berupa Kuis (Pilihan Ganda / PG)</span>
                        </label>

                        {currentVideo.isQuiz && (
                          <div className="mt-4 space-y-3">
                            <div className="flex flex-wrap gap-4 rounded-[10px] bg-[#edf5ff]/70 px-3 py-2 text-xs font-bold text-[#042c60]">
                              <label className="inline-flex cursor-pointer items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={Boolean(currentVideo.shuffleQuestions)}
                                  onChange={(e) => updateVideoRow(activeVideoIdx, { shuffleQuestions: e.target.checked })}
                                  className="h-3.5 w-3.5 accent-[#042c60]"
                                />
                                <span>Acak Nomor Soal</span>
                              </label>
                              <label className="inline-flex cursor-pointer items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={Boolean(currentVideo.shuffleOptions)}
                                  onChange={(e) => updateVideoRow(activeVideoIdx, { shuffleOptions: e.target.checked })}
                                  className="h-3.5 w-3.5 accent-[#042c60]"
                                />
                                <span>Acak Jawaban (A–D)</span>
                              </label>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-xs font-bold uppercase tracking-wider text-[#47617f]">
                                Daftar Soal PG ({currentVideo.quizQuestions?.length ?? 0})
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  className="inline-flex items-center gap-1 rounded-full border border-[#042c60]/25 bg-[#edf5ff] px-3 py-1 text-[11px] font-bold text-[#042c60] hover:bg-[#d3e7fb]"
                                >
                                  Download Template
                                </button>
                                <button
                                  type="button"
                                  className="inline-flex items-center gap-1 rounded-full border border-[#042c60]/25 bg-[#edf5ff] px-3 py-1 text-[11px] font-bold text-[#042c60] hover:bg-[#d3e7fb]"
                                >
                                  Import XLSX
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateVideoRow(activeVideoIdx, {
                                      quizQuestions: [
                                        ...(currentVideo.quizQuestions ?? []),
                                        { id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, question: '', options: ['', '', '', ''], correctIndex: 0 },
                                      ],
                                    })
                                  }
                                  className="inline-flex items-center gap-1 rounded-full border border-[#042c60] bg-white px-3 py-1 text-[11px] font-bold text-[#042c60] hover:bg-[#edf5ff]"
                                >
                                  + Tambah Soal
                                </button>
                              </div>
                            </div>

                            {(currentVideo.quizQuestions ?? []).map((q, qIdx) => (
                              <div key={q.id} className="space-y-2.5 rounded-[12px] border border-[#042c60]/15 bg-[#fbfdff] p-3.5">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-[#042c60]">Soal {qIdx + 1}</span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateVideoRow(activeVideoIdx, {
                                        quizQuestions: (currentVideo.quizQuestions ?? []).filter((_, i) => i !== qIdx),
                                      })
                                    }
                                    className="text-[11px] font-bold text-[#991b1b] hover:underline"
                                  >
                                    Hapus Soal
                                  </button>
                                </div>
                                <input
                                  type="text"
                                  value={q.question}
                                  onChange={(e) => {
                                    const next = [...(currentVideo.quizQuestions ?? [])];
                                    next[qIdx] = { ...q, question: e.target.value };
                                    updateVideoRow(activeVideoIdx, { quizQuestions: next });
                                  }}
                                  placeholder="Tulis pertanyaan di sini..."
                                  className={inputCls}
                                />
                                <div className="grid gap-2 sm:grid-cols-2">
                                  {q.options.map((opt, optIdx) => (
                                    <div key={optIdx} className="flex items-center gap-2">
                                      <input
                                        type="radio"
                                        name={`correct-${q.id}`}
                                        checked={q.correctIndex === optIdx}
                                        onChange={() => {
                                          const next = [...(currentVideo.quizQuestions ?? [])];
                                          next[qIdx] = { ...q, correctIndex: optIdx };
                                          updateVideoRow(activeVideoIdx, { quizQuestions: next });
                                        }}
                                        aria-label={`Jadikan pilihan ${String.fromCharCode(65 + optIdx)} jawaban benar`}
                                        className="h-4 w-4 shrink-0 accent-[#042c60]"
                                      />
                                      <input
                                        type="text"
                                        value={opt}
                                        onChange={(e) => {
                                          const next = [...(currentVideo.quizQuestions ?? [])];
                                          const nextOpts = [...q.options];
                                          nextOpts[optIdx] = e.target.value;
                                          next[qIdx] = { ...q, options: nextOpts };
                                          updateVideoRow(activeVideoIdx, { quizQuestions: next });
                                        }}
                                        placeholder={`Pilihan ${String.fromCharCode(65 + optIdx)}`}
                                        className="w-full rounded-[10px] border border-[#647c99]/60 bg-white px-3 py-1.5 text-xs font-medium text-[#042c60] focus:border-[#042c60] focus:outline-none"
                                      />
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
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
