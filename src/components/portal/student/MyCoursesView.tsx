import { getCourseProgress, hasPaidCourseAccess } from '../../../services/portalApi';
import type { IssuedCertificate, PortalStoreState } from '../../../types/portal';
import HorizontalRail from '../HorizontalRail';
import { PortalIcons } from '../PortalIcons';

interface MyCoursesViewProps {
  state: PortalStoreState;
  userId: string;
  onOpenCourse: (courseId: string) => void;
  onPreviewCertificate: (cert: IssuedCertificate) => void;
  onBrowseProducts: () => void;
}

export default function MyCoursesView({
  state,
  userId,
  onOpenCourse,
  onPreviewCertificate,
  onBrowseProducts,
}: MyCoursesViewProps) {
  const paidCourses = state.courses.filter(
    (c) => c.status === 'published' && hasPaidCourseAccess(state, userId, c.id),
  );

  return (
    <div className="space-y-5">
      <section aria-labelledby="owned-courses-heading">
        {paidCourses.length === 0 ? (
          <div>
            <h2 id="owned-courses-heading" className="font-display text-lg text-[#042c60] sm:text-xl">
              Kelas yang Sudah Dibeli (0)
            </h2>
            <div className="mt-4 rounded-[18px] border border-dashed border-[#042c60]/25 bg-white p-8 text-center">
              <p className="text-base font-bold text-[#042c60]">Belum ada kelas yang dibeli</p>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-[#47617f]">
                Setelah pembelian kelas berstatus Berhasil, seluruh video pembelajaran di kelas tersebut otomatis tampil di sini.
              </p>
              <button
                type="button"
                onClick={onBrowseProducts}
                className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#042c60] px-6 text-sm font-bold text-[#ffd83d] transition-colors hover:bg-[#032244]"
              >
                Jelajahi Produk Kelas di Home
              </button>
            </div>
          </div>
        ) : (
          <HorizontalRail
            ariaLabel="Kelas yang Sudah Dibeli"
            scrollStep={280}
            headerLeft={
              <h2 id="owned-courses-heading" className="font-display text-lg text-[#042c60] sm:text-xl">
                Kelas yang Sudah Dibeli ({paidCourses.length})
              </h2>
            }
          >
            {paidCourses.map((course) => {
              const enrollment = state.enrollments.find((e) => e.userId === userId && e.courseId === course.id);
              const progress = getCourseProgress(course, enrollment);
              const cert = state.certificates.find((c) => c.userId === userId && c.courseId === course.id);
              const nextVideo =
                course.videos.find((v) => !enrollment?.watchedVideoIds.includes(v.id)) ?? course.videos[0] ?? null;

              return (
                <article
                  key={course.id}
                  className="flex w-[252px] shrink-0 snap-start flex-col overflow-hidden rounded-[16px] border border-[#042c60]/12 bg-white sm:w-[272px]"
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#edf5ff]">
                    <img
                      src={course.coverImage}
                      alt={`Sampul ${course.title}`}
                      width="544"
                      height="306"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-[#042c60] px-2.5 py-0.5 text-[10px] font-bold text-[#ffd83d]">
                      {course.category}
                    </span>
                    {cert && (
                      <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#dff7ec] px-2.5 py-0.5 text-[10px] font-bold text-[#0e603b]">
                        {PortalIcons.award({ className: 'h-3 w-3' })}
                        <span>Sertifikat</span>
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-3.5">
                    <p className="truncate text-[11px] font-semibold text-[#47617f]">
                      {course.format} · {course.level}
                    </p>
                    <h3 className="mt-0.5 line-clamp-1 text-[15px] font-bold text-[#042c60]">{course.title}</h3>
                    <p className="mt-1 line-clamp-1 text-xs font-medium text-[#47617f]">
                      {progress.percent === 100
                        ? `Seluruh ${progress.totalCount} video selesai`
                        : nextVideo
                          ? `Lanjut: ${nextVideo.title}`
                          : course.description}
                    </p>

                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#042c60]">
                        <span>
                          {progress.watchedCount}/{progress.totalCount} video
                        </span>
                        <span>{progress.percent}%</span>
                      </div>
                      <div
                        className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#edf5ff]"
                        role="progressbar"
                        aria-valuenow={progress.percent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`Progres ${course.title}`}
                      >
                        <div
                          className={`h-full rounded-full transition-[width] duration-300 ${
                            progress.percent === 100 ? 'bg-[#0e603b]' : 'bg-[#2b8fe6]'
                          }`}
                          style={{ width: `${progress.percent}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-auto flex items-center gap-2 pt-3.5">
                      <button
                        type="button"
                        onClick={() => onOpenCourse(course.id)}
                        className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#042c60] px-3.5 text-xs font-bold text-[#ffd83d] transition-colors hover:bg-[#032244]"
                      >
                        {PortalIcons.playCircle({ className: 'h-3.5 w-3.5' })}
                        <span>
                          {progress.percent === 100
                            ? 'Tonton Ulang'
                            : progress.watchedCount > 0
                              ? 'Lanjut Belajar'
                              : 'Mulai Tonton'}
                        </span>
                      </button>
                      {cert && (
                        <button
                          type="button"
                          onClick={() => onPreviewCertificate(cert)}
                          aria-label={`Lihat sertifikat ${course.title}`}
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#042c60] bg-white text-[#042c60] transition-colors hover:bg-[#edf5ff]"
                        >
                          {PortalIcons.award({ className: 'h-4 w-4' })}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </HorizontalRail>
        )}
      </section>
    </div>
  );
}
