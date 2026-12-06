import { useEffect, useMemo, useState } from 'react';
import { formatRupiah } from '../../../lib/certificate';
import { getCourseProgress, hasPaidCourseAccess } from '../../../services/portalApi';
import type { IssuedCertificate, PortalCourse, PortalStoreState } from '../../../types/portal';
import { PortalIcons } from '../PortalIcons';
import YouTubeLessonPlayer from '../YouTubeLessonPlayer';

interface CoursePlayerViewProps {
  state: PortalStoreState;
  userId: string;
  course: PortalCourse;
  onBack: () => void;
  onToggleWatched: (courseId: string, videoId: string, forceWatched?: boolean) => void;
  onOpenCertificate: (cert: IssuedCertificate) => void;
  onGoTransactions: () => void;
}

export default function CoursePlayerView({
  state,
  userId,
  course,
  onBack,
  onToggleWatched,
  onOpenCertificate,
  onGoTransactions,
}: CoursePlayerViewProps) {
  const paid = hasPaidCourseAccess(state, userId, course.id);
  const enrollment = state.enrollments.find((e) => e.userId === userId && e.courseId === course.id);
  const progress = getCourseProgress(course, enrollment);
  const certificate = state.certificates.find((c) => c.userId === userId && c.courseId === course.id);

  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [activeVideoId, setActiveVideoId] = useState<string>(() => {
    if (enrollment?.lastWatchedVideoId && course.videos.some((v) => v.id === enrollment.lastWatchedVideoId)) {
      return enrollment.lastWatchedVideoId;
    }
    const firstUnwatched = course.videos.find((v) => !enrollment?.watchedVideoIds.includes(v.id));
    return firstUnwatched?.id ?? course.videos[0]?.id ?? '';
  });

  useEffect(() => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    if (activeVideoId === '__intro__') return;
    if (!course.videos.some((v) => v.id === activeVideoId)) {
      setActiveVideoId(course.videos[0]?.id ?? '');
    }
  }, [course.videos, activeVideoId]);

  const activeVideo = course.videos.find((v) => v.id === activeVideoId) ?? course.videos[0] ?? null;
  const activeWatched = activeVideo ? Boolean(enrollment?.watchedVideoIds.includes(activeVideo.id)) : false;

  if (!paid) {
    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#7a92ad]/70 bg-white px-4 text-sm font-bold text-[#042c60] hover:bg-[#edf5ff]"
        >
          {PortalIcons.arrowLeft({ className: 'h-4 w-4' })}
          <span>Kembali ke Kelas Saya</span>
        </button>

        <div className="mx-auto max-w-xl rounded-[24px] border border-[#042c60]/12 bg-white p-7 text-center sm:p-9">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#edf5ff] text-[#042c60]">
            {PortalIcons.lock({ className: 'h-7 w-7' })}
          </span>
          <h2 className="font-display mt-4 text-2xl text-[#042c60]">Akses Video Terkunci</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#47617f]">
            Materi video <strong>{course.title}</strong> ({formatRupiah(course.price)}) hanya dapat dibuka oleh peserta dengan status pembayaran <strong>Berhasil</strong>.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onGoTransactions}
              className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#042c60] px-6 text-sm font-bold text-[#ffd83d] hover:bg-[#032244]"
            >
              Cek Riwayat Transaksi
            </button>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-[46px] items-center justify-center rounded-full border-2 border-[#042c60]/25 bg-white px-6 text-sm font-bold text-[#042c60] hover:bg-[#edf5ff]"
            >
              Pilih Kelas Lain
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#7a92ad]/70 bg-white px-4 text-sm font-bold text-[#042c60] hover:bg-[#edf5ff]"
        >
          {PortalIcons.arrowLeft({ className: 'h-4 w-4' })}
          <span>Kembali ke Kelas Saya</span>
        </button>

        <div className="flex items-center gap-3 rounded-full border border-[#042c60]/12 bg-white px-4 py-2 text-xs font-bold text-[#042c60]">
          <span>
            Progres: {progress.watchedCount}/{progress.totalCount} video ({progress.percent}%)
          </span>
          <div className="h-2 w-24 overflow-hidden rounded-full bg-[#edf5ff]" aria-hidden="true">
            <div
              className={`h-full rounded-full ${progress.percent === 100 ? 'bg-[#0e603b]' : 'bg-[#2b8fe6]'}`}
              style={{ width: `${progress.percent}%` }}
            />
          </div>
        </div>
      </div>

      {progress.percent === 100 && certificate && (
        <div
          role="status"
          className="flex flex-col items-start justify-between gap-4 rounded-[20px] border border-[#0e603b]/25 bg-[#dff7ec] p-5 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0e603b] text-white">
              {PortalIcons.award({ className: 'h-5 w-5' })}
            </span>
            <div>
              <p className="text-base font-bold text-[#0e603b]">Progres 100% tercapai dan E-Sertifikat telah terbit</p>
              <p className="mt-0.5 text-sm font-medium text-[#042c60]">
                Nomor sertifikat {certificate.certificateNumber} sudah siap dilihat dan diunduh dalam format PNG atau PDF.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenCertificate(certificate)}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full bg-[#042c60] px-5 text-sm font-bold text-[#ffd83d] hover:bg-[#032244]"
          >
            {PortalIcons.download({ className: 'h-4 w-4' })}
            <span>Lihat & Unduh Sertifikat</span>
          </button>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px] 2xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="min-w-0 space-y-5">
          {activeVideoId === '__intro__' ? (
            <>
              <div className="overflow-hidden rounded-[20px] border border-[#042c60]/12 bg-[#042c60]">
                {(() => {
                  const listMatch = course.youtubePlaylistUrl.match(/[?&]list=([a-zA-Z0-9_-]+)/);
                  const playlistEmbed = listMatch ? `https://www.youtube.com/embed/videoseries?list=${listMatch[1]}` : '';
                  return playlistEmbed ? (
                    <iframe
                      src={playlistEmbed}
                      title={`Playlist ${course.title}`}
                      className="aspect-video w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <div className="flex aspect-video items-center justify-center p-6 text-center text-sm font-semibold text-white/80">
                      Playlist YouTube belum tersedia untuk kelas ini.
                    </div>
                  );
                })()}
              </div>

              <div className="rounded-[20px] border border-[#042c60]/12 bg-white p-5">
                <h3 className="text-base font-bold text-[#042c60]">{course.introTitle?.trim() || `Introduction · Tentang ${course.title}`}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#47617f]">{course.description}</p>
                {course.youtubePlaylistUrl && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[#042c60]/18 pt-4 text-xs font-semibold text-[#47617f]">
                    <span>Tautan playlist YouTube kelas:</span>
                    <a
                      href={course.youtubePlaylistUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-bold text-[#0b5e8a] underline underline-offset-2"
                    >
                      <span>Buka Playlist di YouTube</span>
                      {PortalIcons.external({ className: 'h-3.5 w-3.5' })}
                    </a>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {(activeVideo?.youtubeId || activeVideo?.youtubeUrl) && (
                <YouTubeLessonPlayer
                  video={activeVideo}
                  playlistUrl={course.youtubePlaylistUrl}
                  isWatched={activeWatched}
                  onToggleWatched={(force) => {
                    if (activeVideo) onToggleWatched(course.id, activeVideo.id, force);
                  }}
                />
              )}

              <div className="rounded-[20px] border border-[#042c60]/12 bg-white p-5">
                <h3 className="text-base font-bold text-[#042c60]">
                  {activeVideo?.description ? 'Deskripsi Materi' : `Tentang ${course.title}`}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#47617f]">
                  {activeVideo?.description || course.description}
                </p>
              </div>

              {activeVideo?.isQuiz && (activeVideo.quizQuestions?.length ?? 0) > 0 && (() => {
                const preparedQuestions = (() => {
                  let qs = (activeVideo.quizQuestions ?? []).map((q) => ({ ...q, options: [...q.options] }));
                  if (activeVideo.shuffleQuestions) {
                    qs = [...qs].sort(() => Math.random() - 0.5);
                  }
                  if (activeVideo.shuffleOptions) {
                    qs = qs.map((q) => {
                      const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.correctIndex }));
                      indexed.sort(() => Math.random() - 0.5);
                      return {
                        ...q,
                        options: indexed.map((item) => item.text),
                        correctIndex: indexed.findIndex((item) => item.isCorrect),
                      };
                    });
                  }
                  return qs;
                })();
                return (
                <div className="rounded-[20px] border-2 border-[#042c60] bg-white p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#042c60]/15 pb-3">
                    <div>
                      <span className="inline-block rounded-full bg-[#fff3b0] px-2.5 py-0.5 text-[11px] font-bold text-[#042c60]">
                        Kuis Pilihan Ganda
                      </span>
                      <h3 className="mt-1 text-base font-bold text-[#042c60]">{activeVideo.title}</h3>
                    </div>
                    {quizSubmitted && (
                      <span className="rounded-full bg-[#dff7ec] px-3 py-1 text-xs font-bold text-[#0e603b]">
                        Skor:{' '}
                        {
                          preparedQuestions.filter((q) => quizAnswers[q.id] === q.correctIndex)
                            .length
                        }
                        /{preparedQuestions.length} Benar
                      </span>
                    )}
                  </div>

                  <div className="mt-4 space-y-4">
                    {preparedQuestions.map((q, qIdx) => {
                      const selected = quizAnswers[q.id];
                      return (
                        <div key={q.id} className="rounded-[14px] border border-[#042c60]/12 bg-[#fbfdff] p-4">
                          <p className="text-sm font-bold text-[#042c60]">
                            {qIdx + 1}. {q.question}
                          </p>
                          <div className="mt-3 grid gap-2 sm:grid-cols-2">
                            {q.options.map((opt, optIdx) => {
                              const isSelected = selected === optIdx;
                              const isCorrect = q.correctIndex === optIdx;
                              let cls = 'border-[#042c60]/15 bg-white text-[#042c60] hover:bg-[#edf5ff]';
                              if (quizSubmitted) {
                                if (isCorrect) cls = 'border-[#0e603b] bg-[#dff7ec] text-[#0e603b]';
                                else if (isSelected && !isCorrect) cls = 'border-[#991b1b] bg-[#fee2e2] text-[#991b1b]';
                              } else if (isSelected) {
                                cls = 'border-[#042c60] bg-[#edf5ff] text-[#042c60]';
                              }
                              return (
                                <button
                                  key={optIdx}
                                  type="button"
                                  disabled={quizSubmitted}
                                  onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                                  className={`flex items-center gap-2 rounded-[10px] border px-3 py-2 text-left text-xs font-semibold transition ${cls}`}
                                >
                                  <span className="font-mono font-bold">{String.fromCharCode(65 + optIdx)}.</span>
                                  <span>{opt}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
                    {quizSubmitted ? (
                      <button
                        type="button"
                        onClick={() => {
                          setQuizAnswers({});
                          setQuizSubmitted(false);
                        }}
                        className="inline-flex min-h-[42px] items-center rounded-full border border-[#042c60] bg-white px-5 text-xs font-bold text-[#042c60] hover:bg-[#edf5ff]"
                      >
                        Ulangi Kuis
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setQuizSubmitted(true);
                          if (activeVideo) onToggleWatched(course.id, activeVideo.id, true);
                        }}
                        className="inline-flex min-h-[42px] items-center rounded-full bg-[#042c60] px-5 text-xs font-bold text-[#ffd83d] hover:bg-[#032244]"
                      >
                        Periksa Jawaban
                      </button>
                    )}
                  </div>
                </div>
                );
              })()}
            </>
          )}
        </div>

        <aside aria-label="Daftar materi video" className="min-w-0 rounded-[20px] border border-[#042c60]/12 bg-white p-4 sm:p-5 xl:self-start">
          <div className="flex items-center justify-between gap-2 border-b border-dashed border-[#042c60]/18 pb-3">
            <h3 className="text-base font-bold text-[#042c60]">Daftar Video Materi</h3>
            <span className="text-xs font-bold text-[#0b5e8a]">
              {progress.watchedCount}/{progress.totalCount} selesai
            </span>
          </div>

          {course.videos.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#47617f]">
              Belum ada video terdaftar untuk kelas ini. Admin dapat menambahkannya di menu Kelola Kelas.
            </p>
          ) : (
            <ol className="mt-3 space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => setActiveVideoId('__intro__')}
                  className={`flex w-full items-center justify-between gap-2 rounded-[14px] border p-3 text-left transition ${
                    activeVideoId === '__intro__'
                      ? 'border-[#042c60] bg-[#fff3b0]/70'
                      : 'border-[#042c60]/10 bg-[#fbfdff] hover:bg-[#edf5ff]'
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block text-sm font-extrabold text-[#042c60]">{course.introTitle?.trim() || 'Introduction · Playlist Kelas'}</span>
                    <span className="mt-0.5 block text-xs font-medium text-[#47617f]">
                      Perkenalan kelas &amp; akses playlist
                    </span>
                  </span>
                </button>
              </li>

              {course.videos.map((video, index) => {
                const watched = Boolean(enrollment?.watchedVideoIds.includes(video.id));
                const current = activeVideoId !== '__intro__' && activeVideo?.id === video.id;
                const prevSection = index > 0 ? course.videos[index - 1]?.section?.trim() : '';
                const currSection = video.section?.trim() ?? '';
                const showSectionHeader = currSection && currSection !== prevSection;
                const isCollapsed = currSection ? Boolean(collapsedSections[currSection]) : false;
                const sectionVideos = currSection
                  ? course.videos.filter((v) => (v.section?.trim() ?? '') === currSection)
                  : [];
                const sectionWatched = sectionVideos.filter((v) =>
                  Boolean(enrollment?.watchedVideoIds.includes(v.id)),
                ).length;
                const sectionPercent =
                  sectionVideos.length > 0 ? Math.round((sectionWatched / sectionVideos.length) * 100) : 0;

                return (
                  <li
                    key={video.id}
                    className={`space-y-1.5 ${showSectionHeader ? 'mt-3 border-t-2 border-dashed border-[#042c60]/20 pt-3' : ''}`}
                  >
                    {showSectionHeader && (
                      <button
                        type="button"
                        onClick={() =>
                          setCollapsedSections((prev) => ({ ...prev, [currSection]: !prev[currSection] }))
                        }
                        className="flex w-full items-center justify-between gap-2 rounded-[10px] bg-[#edf5ff] px-3 py-2 text-left text-xs font-extrabold text-[#042c60] transition hover:bg-[#d3e7fb]"
                      >
                        <span className="truncate">{currSection}</span>
                        <span className="flex shrink-0 items-center gap-2">
                          <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-[#0b5e8a]">
                            {sectionPercent}%
                          </span>
                          <span className="text-[11px]">{isCollapsed ? '▸' : '▾'}</span>
                        </span>
                      </button>
                    )}
                    {!isCollapsed && (
                    <div
                      className={`flex items-stretch gap-2 rounded-[14px] border p-2 transition-colors ${
                        currSection ? 'ml-2 rounded-l-none border-l-4 border-l-[#2b8fe6]/60' : ''
                      } ${
                        current
                          ? 'border-[#042c60] bg-[#edf5ff]'
                          : 'border-[#042c60]/10 bg-white hover:bg-[#f4f9ff]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveVideoId(video.id)}
                        aria-current={current ? 'true' : undefined}
                        className="flex min-h-[44px] min-w-0 flex-1 items-start gap-3 px-2 py-1.5 text-left"
                      >
                        <span
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            watched
                              ? 'bg-[#dff7ec] text-[#0e603b]'
                              : current
                                ? 'bg-[#042c60] text-[#ffd83d]'
                                : 'bg-[#f4f9ff] text-[#47617f]'
                          }`}
                        >
                          {watched ? PortalIcons.checkCircle({ className: 'h-4 w-4' }) : index + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-bold leading-snug text-[#042c60]">{video.title}</span>
                          <span className="mt-0.5 block text-xs font-medium text-[#47617f]">
                            {video.durationLabel} · {watched ? 'Selesai ditonton' : 'Belum selesai'}
                          </span>
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleWatched(course.id, video.id)}
                        aria-label={
                          watched
                            ? `Tandai ${video.title} belum selesai`
                            : `Tandai ${video.title} selesai ditonton`
                        }
                        aria-pressed={watched}
                        className={`flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[10px] border transition-colors ${
                          watched
                            ? 'border-[#0e603b]/30 bg-[#dff7ec] text-[#0e603b] hover:bg-[#c8efdc]'
                            : 'border-[#7a92ad]/60 bg-white text-[#47617f] hover:border-[#042c60] hover:text-[#042c60]'
                        }`}
                      >
                        {PortalIcons.checkCircle({ className: 'h-5 w-5' })}
                      </button>
                    </div>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </aside>
      </div>
    </div>
  );
}
