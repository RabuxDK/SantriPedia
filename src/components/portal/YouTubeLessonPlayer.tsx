import { useEffect, useId, useMemo, useRef } from 'react';
import { parseYouTubeUrl } from '../../lib/youtube';
import type { CourseVideo } from '../../types/portal';
import { PortalIcons } from './PortalIcons';

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: HTMLElement | string,
        opts: {
          events?: {
            onStateChange?: (event: { data: number }) => void;
          };
        },
      ) => { destroy?: () => void };
      PlayerState?: { ENDED: number };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YouTubeLessonPlayerProps {
  video: CourseVideo | null;
  playlistUrl: string;
  isWatched: boolean;
  onToggleWatched: (forceWatched?: boolean) => void;
}

export default function YouTubeLessonPlayer({
  video,
  playlistUrl,
  isWatched,
  onToggleWatched,
}: YouTubeLessonPlayerProps) {
  const iframeId = useId().replace(/:/g, '');
  const onToggleRef = useRef(onToggleWatched);
  onToggleRef.current = onToggleWatched;

  const parsed = useMemo(() => {
    if (video?.youtubeUrl) {
      const fromVideo = parseYouTubeUrl(video.youtubeUrl);
      if (fromVideo.kind !== 'invalid') return fromVideo;
    }
    if (playlistUrl) {
      return parseYouTubeUrl(playlistUrl);
    }
    return { kind: 'invalid' as const, videoId: null, playlistId: null, embedUrl: null };
  }, [video?.youtubeUrl, playlistUrl]);

  // Attach YouTube IFrame API listener to auto-mark video complete when playback reaches ENDED (0).
  useEffect(() => {
    if (parsed.kind === 'invalid' || !parsed.embedUrl) return;
    let player: { destroy?: () => void } | null = null;
    let cancelled = false;

    const bindPlayer = () => {
      if (cancelled || !window.YT?.Player) return;
      const el = document.getElementById(iframeId);
      if (!el) return;
      try {
        player = new window.YT.Player(iframeId, {
          events: {
            onStateChange: (event) => {
              const endedCode = window.YT?.PlayerState?.ENDED ?? 0;
              if (event.data === endedCode) {
                onToggleRef.current(true);
              }
            },
          },
        });
      } catch {
        // Fallback manual completion button stays available if YouTube API is blocked offline.
      }
    };

    if (window.YT?.Player) {
      bindPlayer();
    } else if (typeof document !== 'undefined') {
      const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevReady?.();
        bindPlayer();
      };
      if (!existing) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.async = true;
        document.head.appendChild(tag);
      }
    }

    return () => {
      cancelled = true;
      try {
        player?.destroy?.();
      } catch {
        // Ignore teardown errors when iframe is already unmounted.
      }
    };
  }, [iframeId, parsed.embedUrl, parsed.kind]);

  const embedSrcWithOrigin = useMemo(() => {
    if (!parsed.embedUrl) return null;
    if (typeof window === 'undefined') return parsed.embedUrl;
    const url = new URL(parsed.embedUrl);
    url.searchParams.set('origin', window.location.origin);
    return url.toString();
  }, [parsed.embedUrl]);

  return (
    <div className="overflow-hidden rounded-[20px] border border-[#042c60]/12 bg-white">
      <div className="aspect-video max-h-[72dvh] w-full bg-[#042c60]">
        {embedSrcWithOrigin ? (
          <iframe
            id={iframeId}
            key={embedSrcWithOrigin}
            src={embedSrcWithOrigin}
            title={video ? video.title : 'Playlist video pembelajaran Santri Pedia'}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center text-white">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-[#ffe95c]">
              {PortalIcons.xCircle({ className: 'h-6 w-6' })}
            </span>
            <p className="mt-3 text-base font-bold">Tautan video YouTube belum valid</p>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-white/80">
              Admin dapat memperbarui link video atau playlist YouTube untuk materi ini melalui menu Kelola Kelas.
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                isWatched ? 'bg-[#dff7ec] text-[#0e603b]' : 'bg-[#edf5ff] text-[#0b5e8a]'
              }`}
            >
              {isWatched
                ? PortalIcons.checkCircle({ className: 'h-3.5 w-3.5' })
                : PortalIcons.playCircle({ className: 'h-3.5 w-3.5' })}
              <span>{isWatched ? 'Selesai ditonton' : 'Sedang dipelajari'}</span>
            </span>
            {video?.durationLabel && (
              <span className="text-xs font-semibold text-[#47617f]">Durasi {video.durationLabel}</span>
            )}
          </div>
          <h2 className="mt-2 text-lg font-bold leading-snug text-[#042c60] sm:text-xl">
            {video ? video.title : 'Daftar Putar Kelas'}
          </h2>
          <p className="mt-1 text-xs font-medium text-[#47617f]">
            Video otomatis ditandai selesai saat pemutaran berakhir, atau tandai manual setelah Anda selesai menyimak.
          </p>
        </div>

        {video && (
          <button
            type="button"
            onClick={() => onToggleWatched()}
            className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full px-5 text-sm font-bold transition-colors ${
              isWatched
                ? 'border-2 border-[#042c60] bg-white text-[#042c60] hover:bg-[#edf5ff]'
                : 'bg-[#042c60] text-[#ffe95c] hover:bg-[#032244]'
            }`}
          >
            {PortalIcons.checkCircle({ className: 'h-4 w-4' })}
            <span>{isWatched ? 'Tandai Belum Selesai' : 'Tandai Selesai Ditonton'}</span>
          </button>
        )}
      </div>
    </div>
  );
}
