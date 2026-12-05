import { useState } from 'react';
import { formatIndonesianDate } from '../../../lib/certificate';
import { getCourseProgress, hasPaidCourseAccess } from '../../../services/portalApi';
import type { PortalStoreState } from '../../../types/portal';
import { PortalIcons } from '../PortalIcons';

interface StudentManagerViewProps {
  state: PortalStoreState;
  onGrantCourse: (userId: string, courseId: string) => void;
}

export default function StudentManagerView({ state, onGrantCourse }: StudentManagerViewProps) {
  const [query, setQuery] = useState('');
  const [selectedCourseByStudent, setSelectedCourseByStudent] = useState<Record<string, string>>({});

  const students = state.users.filter((u) => u.role === 'student');
  const filtered = students.filter((s) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.whatsapp.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#47617f]">
            {PortalIcons.search({ className: 'h-4 w-4' })}
          </span>
          <label htmlFor="student-search" className="sr-only">
            Cari peserta
          </label>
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
        <div className="rounded-[20px] border border-dashed border-[#042c60]/25 bg-white p-8 text-center">
          <p className="text-base font-bold text-[#042c60]">Peserta tidak ditemukan</p>
          <p className="mt-1 text-sm text-[#47617f]">Ubah kata kunci pencarian untuk menampilkan daftar peserta.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((student) => {
            const ownedCourses = state.courses.filter((c) => hasPaidCourseAccess(state, student.id, c.id));
            const unownedCourses = state.courses.filter((c) => !hasPaidCourseAccess(state, student.id, c.id));
            const studentCerts = state.certificates.filter((c) => c.userId === student.id);
            const chosenGrant = selectedCourseByStudent[student.id] ?? unownedCourses[0]?.id ?? '';

            return (
              <article key={student.id} className="rounded-[20px] border border-[#042c60]/12 bg-white p-5">
                <div className="flex flex-col justify-between gap-3 border-b border-dashed border-[#042c60]/18 pb-4 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <h2 className="text-lg font-bold text-[#042c60]">{student.name}</h2>
                    <p className="mt-0.5 text-xs font-medium text-[#47617f]">
                      {student.email} · WA {student.whatsapp} · Domisili {student.city || '-'} · Bergabung{' '}
                      {formatIndonesianDate(student.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-[#ddf4ff] px-3 py-1 text-xs font-bold text-[#0b5e8a]">
                      {ownedCourses.length} Kelas Dimiliki
                    </span>
                    <span className="rounded-full bg-[#dff7ec] px-3 py-1 text-xs font-bold text-[#0e603b]">
                      {studentCerts.length} Sertifikat
                    </span>
                  </div>
                </div>

                <div className="mt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#47617f]">Kelas & Progres Belajar</p>
                  {ownedCourses.length === 0 ? (
                    <p className="mt-2 text-sm text-[#47617f]">Peserta ini belum memiliki kelas aktif.</p>
                  ) : (
                    <div className="no-scrollbar mt-2.5 flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-1">
                      {ownedCourses.map((course) => {
                        const enr = state.enrollments.find((e) => e.userId === student.id && e.courseId === course.id);
                        const progress = getCourseProgress(course, enr);
                        return (
                          <div
                            key={course.id}
                            className="w-[225px] shrink-0 snap-start rounded-[12px] border border-[#042c60]/10 bg-[#f4f9ff] p-3"
                          >
                            <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#042c60]">
                              <span className="truncate">{course.title}</span>
                              <span className="shrink-0">{progress.percent}%</span>
                            </div>
                            <p className="mt-0.5 text-[11px] font-medium text-[#47617f]">
                              {progress.watchedCount}/{progress.totalCount} video selesai
                            </p>
                            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
                              <div
                                className={`h-full rounded-full ${
                                  progress.percent === 100 ? 'bg-[#0e603b]' : 'bg-[#0b7ab8]'
                                }`}
                                style={{ width: `${progress.percent}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {unownedCourses.length > 0 && (
                  <div className="mt-4 flex flex-col gap-2.5 border-t border-dashed border-[#042c60]/15 pt-4 sm:flex-row sm:items-center">
                    <label htmlFor={`grant-${student.id}`} className="text-xs font-bold text-[#47617f]">
                      Berikan akses kelas manual:
                    </label>
                    <select
                      id={`grant-${student.id}`}
                      value={chosenGrant}
                      onChange={(e) =>
                        setSelectedCourseByStudent((prev) => ({ ...prev, [student.id]: e.target.value }))
                      }
                      className="min-h-[44px] flex-1 rounded-[12px] border border-[#647c99]/75 bg-white px-3 text-xs font-semibold text-[#042c60] sm:max-w-xs"
                    >
                      {unownedCourses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        if (chosenGrant) onGrantCourse(student.id, chosenGrant);
                      }}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full border-2 border-[#042c60] bg-white px-4 text-xs font-bold text-[#042c60] hover:bg-[#042c60] hover:text-[#ffe95c]"
                    >
                      Aktifkan Akses Kelas
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
