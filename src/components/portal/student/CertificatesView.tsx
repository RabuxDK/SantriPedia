import { downloadCertificatePng, formatIndonesianDate, printCertificatePdf } from '../../../lib/certificate';
import { getCourseProgress, hasPaidCourseAccess } from '../../../services/portalApi';
import type { IssuedCertificate, PortalStoreState } from '../../../types/portal';
import { PortalIcons } from '../PortalIcons';

interface CertificatesViewProps {
  state: PortalStoreState;
  userId: string;
  onPreview: (cert: IssuedCertificate) => void;
  onOpenCourse: (courseId: string) => void;
}

export default function CertificatesView({
  state,
  userId,
  onPreview,
  onOpenCourse,
}: CertificatesViewProps) {
  const myCerts = state.certificates.filter((c) => c.userId === userId);
  const inProgressCourses = state.courses
    .filter((c) => hasPaidCourseAccess(state, userId, c.id))
    .map((course) => {
      const enrollment = state.enrollments.find((e) => e.userId === userId && e.courseId === course.id);
      const progress = getCourseProgress(course, enrollment);
      return { course, progress };
    })
    .filter((row) => row.progress.percent < 100);

  return (
    <div className="space-y-8">
      <section aria-labelledby="issued-certs-heading">
        <h2 id="issued-certs-heading" className="font-display text-xl text-[#042c60] sm:text-2xl">
          Sertifikat Terbit ({myCerts.length})
        </h2>
        <p className="mt-1 text-sm text-[#47617f]">
          Sertifikat diterbitkan otomatis segera setelah seluruh video dalam sebuah kelas mencapai progres 100%.
        </p>

        {myCerts.length === 0 ? (
          <div className="mt-4 rounded-[20px] border border-dashed border-[#042c60]/25 bg-white p-7 text-center">
            <p className="text-base font-bold text-[#042c60]">Belum ada sertifikat yang terbit</p>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[#47617f]">
              Selesaikan seluruh video pada salah satu kelas aktif Anda hingga 100% agar sertifikat otomatis tersedia untuk diunduh.
            </p>
          </div>
        ) : (
          <div className={`mt-4 grid gap-5 md:grid-cols-2 ${myCerts.length >= 3 ? '2xl:grid-cols-3' : ''}`}>
            {myCerts.map((cert) => (
              <article
                key={cert.id}
                className="flex flex-col justify-between rounded-[20px] border border-[#c9a227]/60 bg-[#fffdf4] p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dff7ec] px-3 py-1 text-xs font-bold text-[#0e603b]">
                      {PortalIcons.award({ className: 'h-3.5 w-3.5' })}
                      <span>Terbit Otomatis</span>
                    </span>
                    <span className="text-xs font-bold text-[#7a5908]">{cert.certificateNumber}</span>
                  </div>
                  <h3 className="font-display mt-3 text-xl text-[#042c60]">{cert.courseTitle}</h3>
                  <p className="mt-1 text-sm font-semibold text-[#042c60]">Atas nama: {cert.participantName}</p>
                  <p className="mt-1 text-xs font-medium text-[#47617f]">
                    Diterbitkan pada {formatIndonesianDate(cert.issuedAt)} · {cert.totalVideos} materi selesai (100%)
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-2.5 border-t border-dashed border-[#c9a227]/50 pt-4">
                  <button
                    type="button"
                    onClick={() => onPreview(cert)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#042c60]/30 bg-white px-4 text-xs font-bold text-[#042c60] hover:bg-[#edf5ff]"
                  >
                    {PortalIcons.eye({ className: 'h-4 w-4' })}
                    <span>Pratinjau</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void downloadCertificatePng(cert)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#042c60] px-4 text-xs font-bold text-[#ffd83d] hover:bg-[#032244]"
                  >
                    {PortalIcons.download({ className: 'h-4 w-4' })}
                    <span>Unduh PNG</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => printCertificatePdf(cert)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#042c60] bg-white px-4 text-xs font-bold text-[#042c60] hover:bg-[#edf5ff]"
                  >
                    {PortalIcons.printer({ className: 'h-4 w-4' })}
                    <span>Cetak PDF</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {inProgressCourses.length > 0 && (
        <section aria-labelledby="pending-certs-heading" className="border-t border-dashed border-[#042c60]/18 pt-7">
          <h2 id="pending-certs-heading" className="font-display text-lg text-[#042c60] sm:text-xl">
            Progres Kelas Menuju Sertifikat
          </h2>
          <div className="mt-4 space-y-3">
            {inProgressCourses.map(({ course, progress }) => {
              const remaining = Math.max(0, progress.totalCount - progress.watchedCount);
              return (
                <div
                  key={course.id}
                  className="flex flex-col justify-between gap-4 rounded-[18px] border border-[#042c60]/12 bg-white p-4 sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-bold text-[#042c60]">{course.title}</h3>
                    <p className="mt-1 text-xs font-medium text-[#47617f]">
                      Sisa {remaining} video lagi untuk menerbitkan sertifikat ({progress.watchedCount}/{progress.totalCount} selesai).
                    </p>
                    <div className="mt-2.5 h-2 w-full max-w-md overflow-hidden rounded-full bg-[#edf5ff]">
                      <div className="h-full rounded-full bg-[#2b8fe6]" style={{ width: `${progress.percent}%` }} />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenCourse(course.id)}
                    className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full border-2 border-[#042c60] bg-white px-5 text-sm font-bold text-[#042c60] hover:bg-[#042c60] hover:text-[#ffd83d]"
                  >
                    Lanjutkan Video
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
