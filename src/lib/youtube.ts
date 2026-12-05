export interface ParsedYouTubeLink {
  kind: 'video' | 'playlist' | 'invalid';
  videoId: string | null;
  playlistId: string | null;
  embedUrl: string | null;
}

const VIDEO_ID_RE = /^[a-zA-Z0-9_-]{11}$/;
const PLAYLIST_ID_RE = /^[a-zA-Z0-9_-]{10,}$/;

export function parseYouTubeUrl(rawUrl: string): ParsedYouTubeLink {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { kind: 'invalid', videoId: null, playlistId: null, embedUrl: null };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
  } catch {
    return { kind: 'invalid', videoId: null, playlistId: null, embedUrl: null };
  }

  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
  const allowedHosts = ['youtube.com', 'm.youtube.com', 'youtu.be', 'youtube-nocookie.com'];
  if (!allowedHosts.includes(host)) {
    return { kind: 'invalid', videoId: null, playlistId: null, embedUrl: null };
  }

  const listParam = parsed.searchParams.get('list');
  const playlistId = listParam && PLAYLIST_ID_RE.test(listParam) ? listParam : null;
  let videoId: string | null = null;

  if (host === 'youtu.be') {
    const candidate = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
    if (VIDEO_ID_RE.test(candidate)) videoId = candidate;
  } else {
    const vParam = parsed.searchParams.get('v');
    if (vParam && VIDEO_ID_RE.test(vParam)) {
      videoId = vParam;
    } else {
      const segments = parsed.pathname.split('/').filter(Boolean);
      if ((segments[0] === 'embed' || segments[0] === 'shorts' || segments[0] === 'live') && segments[1] && VIDEO_ID_RE.test(segments[1])) {
        videoId = segments[1];
      }
    }
  }

  if (videoId) {
    const params = new URLSearchParams({ rel: '0', modestbranding: '1', enablejsapi: '1' });
    if (playlistId) params.set('list', playlistId);
    return {
      kind: 'video',
      videoId,
      playlistId,
      embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`,
    };
  }

  if (playlistId) {
    const params = new URLSearchParams({ listType: 'playlist', list: playlistId, rel: '0', enablejsapi: '1' });
    return {
      kind: 'playlist',
      videoId: null,
      playlistId,
      embedUrl: `https://www.youtube-nocookie.com/embed/videoseries?${params.toString()}`,
    };
  }

  return { kind: 'invalid', videoId: null, playlistId: null, embedUrl: null };
}

export function isValidYouTubeUrl(rawUrl: string): boolean {
  return parseYouTubeUrl(rawUrl).kind !== 'invalid';
}
