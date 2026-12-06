import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { formatIndonesianDate, formatRupiah } from '../../../lib/certificate';
import { getCourseProgress, hasPaidCourseAccess } from '../../../services/portalApi';
import type { PortalStoreState, PortalUser, ProfileUpdateInput } from '../../../types/portal';
import { PortalIcons } from '../PortalIcons';

interface StudentManagerViewProps {
  state: PortalStoreState;
  onGrantCourse: (userId: string, courseId: string) => void;
  onRevokeCourse: (userId: string, courseId: string) => void;
  onUpdateStudent: (userId: string, input: ProfileUpdateInput) => void;
  onDeleteStudent: (userId: string) => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Modal({ titleId, title, onClose, children, wide = false }: { titleId: string; title: ReactNode; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  // onClose berubah tiap render; simpan di ref agar fokus tidak direbut ulang saat mengetik
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCloseRef.current();
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      opener?.focus();
    };
  }, []);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <button type="button" aria-label="Tutup" tabIndex={-1} onClick={onClose} className="fixed inset-0 bg-[#042c60]/55" />
      <div className={`relative z-10 max-h-[92dvh] w-full overflow-y-auto rounded-[16px] border-2 border-[#042c60] bg-[#fbfdff] p-5 sm:p-6 ${wide ? 'max-w-2xl' : 'max-w-md'}`}>
        <div className="flex items-start justify-between gap-3 border-b-2 border-dotted border-[#042c60]/25 pb-4">
          <div id={titleId} className="min-w-0">{title}</div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Tutup" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border-2 border-[#042c60]/25 text-[#042c60] hover:bg-[#d3e7fb]">
            {PortalIcons.close({ className: 'h-5 w-5' })}
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function StudentManagerView({ state, onGrantCourse, onRevokeCourse, onUpdateStudent, onDeleteStudent }: StudentManagerViewProps) {
  const [query, setQuery] = useState('');
  const [accessId, setAccessId] = useState<string | null>(null);
  const [confirmRevoke, setConfirmRevoke] = useState<string | null>(null);
  const [editing, setEditing] = useState<PortalUser | null>(null);
  const [form, setForm] = useState<ProfileUpdateInput>({ name: '', email: '', whatsapp: '', city: '' });
  const [formError, setFormError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<PortalUser | null>(null);

  const students = state.users.filter((u) => u.role === 'student');
  const q = query.trim().toLowerCase();
  const filtered = students.filter(
    (s) => !q || s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q) || s.whatsapp.toLowerCase().includes(q),
  );
  // Ambil dari state terbaru agar modal ikut berubah setelah beri/cabut akses
  const accessStudent = students.find((s) => s.id === accessId) ?? null;

  const openEdit = (s: PortalUser) => {
    setEditing(s);
    setForm({ name: s.name, email: s.email, whatsapp: s.whatsapp, city: s.city });
    setFormError(null);
  };

  const submitEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const name = form.name.trim();
    const email = form.email.trim();
    const whatsapp = form.whatsapp.trim();
    if (!name) return setFormError('Nama peserta wajib diisi.');
    if (!EMAIL_RE.test(email)) return setFormError('Format email tidak valid.');
    if (!/^\+?[\d\s-]{8,16}$/.test(whatsapp)) return setFormError('Nomor WhatsApp hanya angka, 8–16 digit.');
    const clash = state.users.find((u) => u.id !== editing.id && (u.email.toLowerCase() === email.toLowerCase() || u.whatsapp === whatsapp));
    if (clash) return setFormError(`Email atau WhatsApp sudah dipakai ${clash.name}.`);
    onUpdateStudent(editing.id, { name, email, whatsapp, city: form.city.trim() });
    setEditing(null);
  };

  const iconBtn = 'inline-flex h-[38px] items-center justify-center gap-1.5 rounded-[8px] border-2 px-2.5 text-xs font-bold transition-colors';
  const inputCls = 'mt-1 w-full rounded-[8px] border-2 border-[#042c60]/25 bg-white px-3.5 py-2.5 text-sm font-medium text-[#042c60] focus:border-[#042c60] focus:outline-none';

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#47617f]">{PortalIcons.search({ className: 'h-4 w-4' })}</span>
          <label htmlFor="student-search" className="sr-only">Cari peserta</label>
          <input
            id="student-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama, email, atau WhatsApp peserta..."
            className="min-h-[44px] w-full rounded-full border border-[#647c99]/75 bg-white pl-10 pr-4 text-sm font-medium text-[#042c60] placeholder:text-[#47617f]/80 focus:border-[#042c60] focus:outline-none"
          />
        </div>
        <p className="text-xs font-semibold text-[#47617f]">Total {filtered.length} peserta ditampilkan</p>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[16px] border-2 border-dashed border-[#042c60]/25 bg-white p-8 text-center">
          <p className="text-base font-bold text-[#042c60]">{students.length === 0 ? 'Belum ada peserta terdaftar' : 'Peserta tidak ditemukan'}</p>
          <p className="mt-1 text-sm text-[#47617f]">{students.length === 0 ? 'Peserta muncul di sini setelah mendaftar akun.' : 'Ubah kata kunci pencarian untuk menampilkan daftar peserta.'}</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[14px] border-2 border-[#042c60] bg-white">
          <table className="w-full min-w-[960px] border-collapse text-left text-sm">
            <caption className="sr-only">Daftar peserta ({filtered.length})</caption>
            <thead>
              <tr className="border-b-2 border-[#042c60] bg-[#d3e7fb]/60 font-mono text-[12px] text-[#042c60]">
                <th scope="col" className="px-4 py-3 font-medium">peserta</th>
                <th scope="col" className="px-4 py-3 font-medium">kontak</th>
                <th scope="col" className="px-4 py-3 font-medium">bergabung</th>
                <th scope="col" className="px-4 py-3 font-medium">kelas &amp; progres</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">sertifikat</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-dotted divide-[#042c60]/20">
              {filtered.map((student) => {
                const owned = state.courses.filter((c) => hasPaidCourseAccess(state, student.id, c.id));
                const certCount = state.certificates.filter((c) => c.userId === student.id).length;
                return (
                  <tr key={student.id} className="align-top hover:bg-[#f7fbff]">
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#042c60]">{student.name}</p>
                      <p className="text-xs font-medium text-[#47617f]">{student.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-[#47617f]">
                      <span className="block whitespace-nowrap font-mono text-[#042c60]">{student.whatsapp}</span>
                      {student.city || '-'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-[#47617f]">{formatIndonesianDate(student.createdAt)}</td>
                    <td className="px-4 py-3">
                      {owned.length === 0 ? (
                        <span className="text-xs text-[#47617f]">Belum ada kelas</span>
                      ) : (
                        <ul className="w-[210px] space-y-2">
                          {owned.map((course) => {
                            const progress = getCourseProgress(course, state.enrollments.find((e) => e.userId === student.id && e.courseId === course.id));
                            return (
                              <li key={course.id}>
                                <div className="flex justify-between gap-2 text-xs font-semibold text-[#042c60]">
                                  <span className="truncate">{course.title}</span>
                                  <span className="shrink-0 font-mono font-normal">{progress.percent}%</span>
                                </div>
                                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#d3e7fb]" role="progressbar" aria-valuenow={progress.percent} aria-valuemin={0} aria-valuemax={100} aria-label={`Progres ${student.name} di ${course.title}`}>
                                  <div className={`h-full rounded-full ${progress.percent === 100 ? 'bg-[#0e603b]' : 'bg-[#2b8fe6]'}`} style={{ width: `${progress.percent}%` }} />
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[#042c60]">{certCount}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2 whitespace-nowrap">
                        <button type="button" onClick={() => { setAccessId(student.id); setConfirmRevoke(null); }} className={`${iconBtn} border-[#042c60] bg-[#042c60] px-3 text-[#ffd83d] hover:bg-[#032244]`}>
                          {PortalIcons.book({ className: 'h-3.5 w-3.5' })}
                          <span>Akses Kelas</span>
                        </button>
                        <button type="button" onClick={() => openEdit(student)} aria-label={`Edit ${student.name}`} className={`${iconBtn} border-[#042c60] bg-white text-[#042c60] hover:bg-[#ffd83d]`}>
                          {PortalIcons.edit({ className: 'h-4 w-4' })}
                        </button>
                        <button type="button" onClick={() => setDeleting(student)} aria-label={`Hapus ${student.name}`} className={`${iconBtn} border-[#991b1b]/40 bg-white text-[#991b1b] hover:bg-[#fee2e2]`}>
                          {PortalIcons.trash({ className: 'h-4 w-4' })}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {accessStudent && (
        <Modal
          wide
          titleId="access-modal-title"
          onClose={() => setAccessId(null)}
          title={
            <>
              <h2 className="font-display text-xl text-[#042c60]">Akses Kelas</h2>
              <p className="truncate text-xs font-medium text-[#47617f]">{accessStudent.name} · {accessStudent.email}</p>
            </>
          }
        >
          {state.courses.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#47617f]">Belum ada kelas. Tambahkan kelas di menu Kelola Kelas.</p>
          ) : (
            <ul className="divide-y-2 divide-dotted divide-[#042c60]/20">
              {state.courses.map((course) => {
                const has = hasPaidCourseAccess(state, accessStudent.id, course.id);
                const progress = getCourseProgress(course, state.enrollments.find((e) => e.userId === accessStudent.id && e.courseId === course.id));
                const confirming = confirmRevoke === course.id;
                return (
                  <li key={course.id} className="flex flex-wrap items-center gap-3 py-3.5">
                    <img src={course.coverImage} alt="" width="80" height="45" className="h-[45px] w-[80px] shrink-0 rounded-[6px] border border-[#042c60]/15 object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold text-[#042c60]">{course.title}</p>
                      <p className="text-xs font-medium text-[#47617f]">
                        {course.category} · {formatRupiah(course.price)}
                        {course.status === 'draft' && ' · Draf'}
                      </p>
                      {has && <p className="mt-0.5 font-mono text-[11px] text-[#0e603b]">punya akses · progres {progress.percent}%</p>}
                    </div>
                    {!has ? (
                      <button type="button" onClick={() => onGrantCourse(accessStudent.id, course.id)} className={`${iconBtn} border-[#042c60] bg-[#042c60] px-3.5 text-[#ffd83d] hover:bg-[#032244]`}>
                        {PortalIcons.plus({ className: 'h-3.5 w-3.5' })}
                        <span>Beri Akses</span>
                      </button>
                    ) : confirming ? (
                      <span className="flex items-center gap-2">
                        <span className="text-[11px] font-semibold text-[#991b1b]">Progres ikut terhapus</span>
                        <button type="button" onClick={() => setConfirmRevoke(null)} className={`${iconBtn} border-[#042c60]/25 bg-white px-3 text-[#042c60]`}>Batal</button>
                        <button type="button" onClick={() => { onRevokeCourse(accessStudent.id, course.id); setConfirmRevoke(null); }} className={`${iconBtn} border-[#991b1b] bg-[#991b1b] px-3 text-white hover:bg-[#7f1d1d]`}>Ya, Cabut</button>
                      </span>
                    ) : (
                      <button type="button" onClick={() => setConfirmRevoke(course.id)} className={`${iconBtn} border-[#991b1b]/40 bg-white px-3.5 text-[#991b1b] hover:bg-[#fee2e2]`}>
                        {PortalIcons.xCircle({ className: 'h-3.5 w-3.5' })}
                        <span>Cabut Akses</span>
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          <p className="border-t-2 border-dotted border-[#042c60]/25 pt-3 text-xs leading-relaxed text-[#47617f]">
            Beri akses mencatat transaksi manual berstatus lunas. Cabut akses menghapus progres kelas itu, riwayat transaksi dan sertifikat tetap tersimpan.
          </p>
        </Modal>
      )}

      {editing && (
        <Modal titleId="edit-student-title" onClose={() => setEditing(null)} title={<h2 className="font-display text-xl text-[#042c60]">Edit Peserta</h2>}>
          <form onSubmit={submitEdit} noValidate className="mt-4 space-y-3.5">
            {(
              [
                ['name', 'Nama Lengkap', 'text', 'name'],
                ['email', 'Email', 'email', 'email'],
                ['whatsapp', 'Nomor WhatsApp', 'tel', 'tel'],
                ['city', 'Domisili', 'text', 'address-level2'],
              ] as const
            ).map(([key, label, type, auto]) => (
              <div key={key}>
                <label htmlFor={`edit-${key}`} className="block text-sm font-bold text-[#042c60]">{label}</label>
                <input id={`edit-${key}`} type={type} autoComplete={auto} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className={inputCls} />
              </div>
            ))}
            {formError && (
              <p role="alert" className="flex items-start gap-2 rounded-[8px] bg-[#fee2e2] px-3.5 py-2.5 text-xs font-bold text-[#991b1b]">
                {PortalIcons.xCircle({ className: 'mt-0.5 h-4 w-4 shrink-0' })}
                <span>{formError}</span>
              </p>
            )}
            <div className="flex justify-end gap-2 border-t-2 border-dotted border-[#042c60]/25 pt-4">
              <button type="button" onClick={() => setEditing(null)} className="inline-flex min-h-[44px] items-center rounded-[8px] border-2 border-[#042c60]/25 px-5 text-sm font-bold text-[#042c60]">Batal</button>
              <button type="submit" className="inline-flex min-h-[44px] items-center rounded-[8px] bg-[#042c60] px-5 text-sm font-bold text-[#ffd83d] hover:bg-[#032244]">Simpan</button>
            </div>
          </form>
        </Modal>
      )}

      {deleting && (
        <Modal titleId="delete-student-title" onClose={() => setDeleting(null)} title={<h2 className="font-display text-xl text-[#042c60]">Hapus Peserta?</h2>}>
          <p className="mt-4 text-sm leading-relaxed text-[#47617f]">
            Akun <strong className="text-[#042c60]">{deleting.name}</strong> dan seluruh akses kelasnya akan dihapus. Riwayat transaksi dan sertifikat tetap tersimpan sebagai arsip. Tindakan ini tidak bisa dibatalkan.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={() => setDeleting(null)} className="inline-flex min-h-[44px] items-center rounded-[8px] border-2 border-[#042c60]/25 px-5 text-sm font-bold text-[#042c60]">Batal</button>
            <button type="button" onClick={() => { onDeleteStudent(deleting.id); setDeleting(null); }} className="inline-flex min-h-[44px] items-center rounded-[8px] bg-[#991b1b] px-5 text-sm font-bold text-white hover:bg-[#7f1d1d]">Ya, Hapus Peserta</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
