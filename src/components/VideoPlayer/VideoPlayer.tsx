import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import { useLanguage, useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';
import './VideoPlayer.css';

export interface VideoSource {
  src: string;
  /** MIME type (`video/mp4`, `video/webm`…). */
  type?: string;
}

export interface VideoTrack {
  src: string;
  /** Name in the captions menu (e.g. "Português"). */
  label: string;
  /** Language code (`pt-BR`, `en`). */
  srcLang: string;
  kind?: 'subtitles' | 'captions';
  /** Starts on. */
  default?: boolean;
}

export interface VideoPlayerProps {
  /**
   * Address of the video, or several sources (the browser picks the first it plays). With
   * `provider="vimeo"`: the Vimeo address (`https://vimeo.com/123456789`, with the private
   * link's hash or not), the player's (`https://player.vimeo.com/video/123456789?h=…`) or
   * just the number.
   */
  src: string | VideoSource[];
  /**
   * Where the video is: `native` (a file the browser plays, e.g. S3) or `vimeo` (Vimeo's player
   * in an iframe, with Vimeo's own controls). Default: `vimeo` when `src` is a vimeo.com
   * address, `native` otherwise. In `vimeo`, `poster`, `tracks` and `speeds` are Vimeo's (set
   * there); `onEnded`, `onProgress`, `resumeKey` and `startAt` work the same.
   */
  provider?: 'native' | 'vimeo';
  /** Image before the video starts. */
  poster?: string;
  /** Accessible name of the player (e.g. the lesson's title). Default: "Vídeo". */
  title?: string;
  /** Subtitles/captions (WebVTT). */
  tracks?: VideoTrack[];
  /** Speed options. Default: 0.5, 1, 1.25, 1.5 and 2. */
  speeds?: number[];
  /**
   * Remembers where the person stopped (in the browser) and continues from there next time,
   * with a "From the start" option. Use one key per video (e.g. `aula-42`).
   */
  resumeKey?: string;
  /**
   * Where the person stopped, saved by the app (e.g. in the database, per student and lesson): wins
   * over the position saved in the browser, so it follows the person to another device. `null` or
   * absent: uses the browser's. Save it with `onProgress` (and `0` on `onEnded`).
   */
  resumeAt?: number | null;
  /** Starts at this second (ignored when `resumeKey` has a saved position). */
  startAt?: number;
  /** Width ÷ height. Default `16 / 9`. */
  ratio?: string;
  autoPlay?: boolean;
  /** The video reached the end (e.g. mark the lesson as watched, go to the next one). */
  onEnded?: () => void;
  /** Current second and total, while it plays (a few times per second); `0` after "From the start". */
  onProgress?: (seconds: number, duration: number) => void;
  className?: string;
}

const SPEEDS = [0.5, 1, 1.25, 1.5, 2];
const STORAGE = 'kl-video:';

/** `75` → `1:15` · `3725` → `1:02:05`. */
export function formatVideoTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) seconds = 0;
  const s = Math.floor(seconds % 60);
  const m = Math.floor(seconds / 60) % 60;
  const h = Math.floor(seconds / 3600);
  const pad = (n: number) => String(n).padStart(2, '0');
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

const readSaved = (key?: string) => {
  if (!key) return 0;
  try {
    return Number(localStorage.getItem(STORAGE + key)) || 0;
  } catch {
    return 0;
  }
};
const writeSaved = (key: string | undefined, seconds: number | null) => {
  if (!key) return;
  try {
    if (seconds === null) localStorage.removeItem(STORAGE + key);
    else localStorage.setItem(STORAGE + key, String(Math.floor(seconds)));
  } catch {
    /* private mode: just doesn't remember */
  }
};

const VIMEO_PLAYER = 'https://player.vimeo.com';

/**
 * Address of Vimeo's player for `src`: `https://vimeo.com/123456789` (and `/abc123def` of a
 * private link), `https://vimeo.com/channels/x/123456789`, the number alone, or the player's
 * own address (kept as it is). Another address is kept as it is too (a page that speaks the
 * player's messages, e.g. a stand-in in tests). `null` when there's nothing to play.
 */
export function vimeoPlayerUrl(src: string): string | null {
  const text = src.trim();
  if (!text) return null;
  if (/^\d+$/.test(text)) return `${VIMEO_PLAYER}/video/${text}?dnt=1`;
  let url: URL;
  try {
    url = new URL(text, typeof location !== 'undefined' ? location.href : undefined);
  } catch {
    return null;
  }
  if (!/^https?:$/.test(url.protocol)) return null;
  if (url.hostname === 'player.vimeo.com' || !/(^|\.)vimeo\.com$/.test(url.hostname)) return url.href;
  const parts = url.pathname.split('/').filter(Boolean);
  const at = parts.findIndex((p) => /^\d+$/.test(p));
  if (at < 0) return null;
  const params = new URLSearchParams();
  const hash = url.searchParams.get('h') ?? (/^[0-9a-f]{6,}$/i.test(parts[at + 1] ?? '') ? parts[at + 1] : null);
  if (hash) params.set('h', hash);
  params.set('dnt', '1');
  return `${VIMEO_PLAYER}/video/${parts[at]}?${params}`;
}

const isVimeo = (src: string | VideoSource[]) => typeof src === 'string' && /^(https?:)?\/\/([^/]+\.)?vimeo\.com\//i.test(src.trim());

/**
 * Video player: the browser's own `<video>` (MP4, WebM…) with the kole's controls, look and
 * keyboard shortcuts (play, timeline, volume, speed, captions, picture-in-picture, full
 * screen), or Vimeo's player in the same frame (`provider="vimeo"`). No external library:
 * adaptive streaming (HLS) and Vimeo's SDK are not part of it.
 */
export function VideoPlayer({ provider, ...props }: VideoPlayerProps) {
  return (provider ?? (isVimeo(props.src) ? 'vimeo' : 'native')) === 'vimeo' ? <VimeoVideo {...props} /> : <NativeVideo {...props} />;
}

type PlayerProps = Omit<VideoPlayerProps, 'provider'>;

/** Messages of Vimeo's player (JSON text or object), only from its iframe. */
function readMessage(e: MessageEvent, frame: HTMLIFrameElement | null): { event?: string; data?: { seconds?: number; duration?: number } } | null {
  if (!frame || e.source !== frame.contentWindow) return null;
  try {
    const data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
    return data && typeof data === 'object' ? data : null;
  } catch {
    return null;
  }
}

/**
 * Vimeo's player (iframe) in the kole's frame. Talks to it through the messages of its
 * player API (postMessage), without Vimeo's SDK: knows when it plays, pauses, moves and ends.
 */
function VimeoVideo({ src, title, resumeKey, resumeAt, startAt, ratio = '16 / 9', autoPlay, onEnded, onProgress, className }: PlayerProps) {
  const t = useMessages().videoPlayer;
  const frameRef = useRef<HTMLIFrameElement>(null);
  const lastSave = useRef(0);
  const ended = useRef(onEnded);
  const progress = useRef(onProgress);
  ended.current = onEnded;
  progress.current = onProgress;
  const [resumed, setResumed] = useState<number | null>(() => {
    const saved = resumeAt ?? readSaved(resumeKey);
    return saved > 3 ? saved : null;
  });
  const [first] = useState(() => (resumed ?? startAt ?? 0));
  const base = typeof src === 'string' ? vimeoPlayerUrl(src) : null;
  let address = base;
  if (base) {
    const url = new URL(base);
    if (autoPlay) url.searchParams.set('autoplay', '1');
    if (first > 0) url.hash = `t=${Math.floor(first)}s`;
    address = url.href;
  }
  const origin = address ? new URL(address).origin : '';

  const send = useCallback(
    (method: string, value?: unknown) => frameRef.current?.contentWindow?.postMessage(JSON.stringify(value === undefined ? { method } : { method, value }), origin),
    [origin],
  );
  const subscribe = useCallback(() => ['play', 'pause', 'timeupdate', 'ended'].forEach((name) => send('addEventListener', name)), [send]);

  useEffect(() => {
    if (!origin) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== origin) return;
      const m = readMessage(e, frameRef.current);
      if (!m?.event) return;
      const seconds = m.data?.seconds ?? 0;
      switch (m.event) {
        case 'ready':
          subscribe();
          break;
        case 'play':
          setResumed(null);
          break;
        case 'pause':
          writeSaved(resumeKey, seconds);
          break;
        case 'timeupdate':
          progress.current?.(seconds, m.data?.duration ?? 0);
          if (resumeKey && Math.abs(seconds - lastSave.current) >= 5) {
            lastSave.current = seconds;
            writeSaved(resumeKey, seconds);
          }
          break;
        case 'ended':
          writeSaved(resumeKey, null);
          ended.current?.();
          break;
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [origin, resumeKey, subscribe]);

  return (
    <div className={cx('kl-video', 'kl-video--embed', className)} style={{ '--kl-video-ratio': ratio } as CSSProperties} role="region" aria-label={title ?? t.label}>
      {address ? (
        <iframe
          ref={frameRef}
          className="kl-video-media"
          src={address}
          title={title ?? t.label}
          allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={subscribe}
        />
      ) : (
        <div className="kl-video-error" role="alert">
          <Icon icon="circle-alert" />
          {t.loadError}
        </div>
      )}
      {address && resumed !== null && (
        <div className="kl-video-resume" role="status">
          <span>{interpolate(t.resumedAt, { time: formatVideoTime(resumed) })}</span>
          <button
            type="button"
            onClick={() => {
              send('setCurrentTime', 0);
              setResumed(null);
              writeSaved(resumeKey, null);
              progress.current?.(0, 0);
            }}
          >
            <Icon icon="rotate-ccw" />
            {t.restart}
          </button>
        </div>
      )}
    </div>
  );
}

/** The browser's `<video>` with the kole's controls. */
function NativeVideo({
  src,
  poster,
  title,
  tracks,
  speeds = SPEEDS,
  resumeKey,
  resumeAt,
  startAt,
  ratio = '16 / 9',
  autoPlay,
  onEnded,
  onProgress,
  className,
}: PlayerProps) {
  const t = useMessages().videoPlayer;
  const language = useLanguage();
  const rate = (s: number) => `${new Intl.NumberFormat(language, { maximumFractionDigits: 2 }).format(s)}×`;
  const boxRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hideTimer = useRef<number | undefined>(undefined);
  const lastSave = useRef(0);
  const menuId = useId();
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [speedMenu, setSpeedMenu] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(() => !!tracks?.some((k) => k.default));
  const [fullscreen, setFullscreen] = useState(false);
  const [idle, setIdle] = useState(false);
  const [resumed, setResumed] = useState<number | null>(null);
  const [error, setError] = useState(false);
  const pipEnabled = typeof document !== 'undefined' && 'pictureInPictureEnabled' in document && document.pictureInPictureEnabled;

  const video = () => videoRef.current;

  // controls hide while it plays and the mouse rests
  const wake = useCallback(() => {
    setIdle(false);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setIdle(true), 2500);
  }, []);
  useEffect(() => () => window.clearTimeout(hideTimer.current), []);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === boxRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  // captions: only the chosen track shows
  useEffect(() => {
    const v = video();
    if (!v) return;
    const list = Array.from(v.textTracks);
    const chosen = tracks?.findIndex((k) => k.default) ?? -1;
    // the lines sit above the control bar (at 80% of the height)
    const lift = (e: Event) => {
      for (const cue of Array.from((e.target as TextTrack).activeCues ?? [])) {
        if (!('line' in cue)) continue;
        const c = cue as VTTCue;
        if (c.snapToLines || c.line !== 80) {
          c.snapToLines = false;
          c.line = 80;
          c.lineAlign = 'end';
        }
      }
    };
    list.forEach((track, i) => {
      track.mode = captionsOn && i === (chosen >= 0 ? chosen : 0) ? 'showing' : 'hidden';
      track.addEventListener('cuechange', lift);
    });
    return () => list.forEach((track) => track.removeEventListener('cuechange', lift));
  }, [captionsOn, tracks]);

  const toggle = () => {
    const v = video();
    if (!v) return;
    if (v.paused) void v.play().catch(() => undefined);
    else v.pause();
  };
  const seekTo = (s: number) => {
    const v = video();
    if (!v || !Number.isFinite(v.duration)) return;
    v.currentTime = Math.min(Math.max(0, s), v.duration);
    setCurrent(v.currentTime);
  };
  const changeVolume = (value: number) => {
    const v = video();
    if (!v) return;
    v.volume = Math.min(1, Math.max(0, value));
    v.muted = v.volume === 0;
  };
  const toggleMute = () => {
    const v = video();
    if (!v) return;
    v.muted = !v.muted;
    if (!v.muted && v.volume === 0) v.volume = 0.5;
  };
  const changeSpeed = (s: number) => {
    const v = video();
    if (v) v.playbackRate = s;
    setSpeed(s);
    setSpeedMenu(false);
  };
  const stepSpeed = (dir: 1 | -1) => {
    const i = speeds.indexOf(speed);
    const next = speeds[Math.min(speeds.length - 1, Math.max(0, (i < 0 ? speeds.indexOf(1) : i) + dir))];
    if (next !== undefined) changeSpeed(next);
  };
  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void boxRef.current?.requestFullscreen?.();
  };
  const togglePip = async () => {
    const v = video();
    if (!v) return;
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else await v.requestPictureInPicture();
    } catch {
      /* not allowed now */
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    const onRange = target.matches('input[type=range]');
    const onButton = target.matches('button');
    wake();
    switch (e.key) {
      case ' ':
      case 'k':
        if (onButton && e.key === ' ') return;
        e.preventDefault();
        toggle();
        break;
      case 'ArrowLeft':
      case 'ArrowRight':
        if (onRange) return;
        e.preventDefault();
        seekTo(current + (e.key === 'ArrowLeft' ? -5 : 5));
        break;
      case 'j':
      case 'l':
        seekTo(current + (e.key === 'j' ? -10 : 10));
        break;
      case 'ArrowUp':
      case 'ArrowDown':
        if (onRange) return;
        e.preventDefault();
        changeVolume(volume + (e.key === 'ArrowUp' ? 0.1 : -0.1));
        break;
      case 'm':
        toggleMute();
        break;
      case 'f':
        toggleFullscreen();
        break;
      case 'c':
        if (tracks?.length) setCaptionsOn((c) => !c);
        break;
      case '>':
        stepSpeed(1);
        break;
      case '<':
        stepSpeed(-1);
        break;
      case 'Escape':
        setSpeedMenu(false);
        break;
    }
  };

  const sources = typeof src === 'string' ? [{ src }] : src;
  const progress = duration ? (current / duration) * 100 : 0;
  const quiet = muted || volume === 0;

  return (
    <div
      ref={boxRef}
      className={cx('kl-video', playing && 'is-playing', playing && idle && !speedMenu && 'is-idle', fullscreen && 'is-fullscreen', className)}
      style={{ '--kl-video-ratio': ratio } as CSSProperties}
      role="region"
      aria-label={title ?? t.label}
      onMouseMove={wake}
      onMouseLeave={() => playing && setIdle(true)}
      onKeyDown={onKeyDown}
    >
      <video
        ref={videoRef}
        className="kl-video-media"
        poster={poster}
        preload="metadata"
        playsInline
        autoPlay={autoPlay}
        onClick={toggle}
        onDoubleClick={toggleFullscreen}
        onPlay={() => {
          setPlaying(true);
          setStarted(true);
          setResumed(null);
          wake();
        }}
        onPause={() => {
          setPlaying(false);
          setIdle(false);
          writeSaved(resumeKey, video()?.currentTime ?? 0);
        }}
        onEnded={() => {
          writeSaved(resumeKey, null);
          onEnded?.();
        }}
        onLoadedMetadata={() => {
          const v = video();
          if (!v) return;
          setDuration(v.duration);
          v.playbackRate = speed;
          const saved = resumeAt ?? readSaved(resumeKey);
          // near the end (last 10 s, or last 10% of a short video) starts over
          if (saved > 3 && saved < v.duration - Math.min(10, v.duration * 0.1)) {
            v.currentTime = saved;
            setResumed(saved);
          } else if (startAt) v.currentTime = startAt;
          setCurrent(v.currentTime);
        }}
        onTimeUpdate={() => {
          const v = video();
          if (!v) return;
          setCurrent(v.currentTime);
          onProgress?.(v.currentTime, v.duration);
          if (resumeKey && Math.abs(v.currentTime - lastSave.current) >= 5) {
            lastSave.current = v.currentTime;
            writeSaved(resumeKey, v.currentTime);
          }
        }}
        onVolumeChange={() => {
          const v = video();
          if (!v) return;
          setVolume(v.volume);
          setMuted(v.muted);
        }}
        onError={() => setError(true)}
      >
        {sources.map((s) => (
          <source key={s.src} src={s.src} type={s.type} />
        ))}
        {tracks?.map((k) => (
          <track
            key={k.src}
            src={k.src}
            label={k.label}
            srcLang={k.srcLang}
            kind={k.kind ?? 'subtitles'}
            default={k.default}
          />
        ))}
      </video>

      {error ? (
        <div className="kl-video-error" role="alert">
          <Icon icon="circle-alert" />
          {t.loadError}
        </div>
      ) : (
        !playing && (
          <button type="button" className={cx('kl-video-big', started && 'is-paused')} aria-label={t.play} onClick={toggle}>
            <Icon icon="play" />
          </button>
        )
      )}

      {resumed !== null && !playing && (
        <div className="kl-video-resume" role="status">
          <span>{interpolate(t.resumedAt, { time: formatVideoTime(resumed) })}</span>
          <button
            type="button"
            onClick={() => {
              seekTo(0);
              setResumed(null);
              writeSaved(resumeKey, null);
              onProgress?.(0, video()?.duration ?? 0);
            }}
          >
            <Icon icon="rotate-ccw" />
            {t.restart}
          </button>
        </div>
      )}

      <div className="kl-video-bar">
        <input
          type="range"
          className="kl-video-seek"
          min={0}
          max={duration || 0}
          step={0.1}
          value={current}
          disabled={!duration}
          aria-label={t.seek}
          aria-valuetext={interpolate(t.time, { current: formatVideoTime(current), duration: formatVideoTime(duration) })}
          style={{ '--kl-video-progress': `${progress}%` } as CSSProperties}
          onChange={(e) => seekTo(Number(e.target.value))}
        />
        <div className="kl-video-controls">
          <button type="button" className="kl-video-btn" aria-label={playing ? t.pause : t.play} onClick={toggle}>
            <Icon icon={playing ? 'pause' : 'play'} />
          </button>
          <div className="kl-video-volume">
            <button type="button" className="kl-video-btn" aria-label={quiet ? t.unmute : t.mute} onClick={toggleMute}>
              <Icon icon={quiet ? 'volume-x' : 'volume-2'} />
            </button>
            <input
              type="range"
              className="kl-video-volume-range"
              min={0}
              max={1}
              step={0.05}
              value={quiet ? 0 : volume}
              aria-label={t.volume}
              style={{ '--kl-video-progress': `${(quiet ? 0 : volume) * 100}%` } as CSSProperties}
              onChange={(e) => changeVolume(Number(e.target.value))}
            />
          </div>
          <span className="kl-video-time">
            {formatVideoTime(current)} / {formatVideoTime(duration)}
          </span>
          <span className="kl-video-spacer" />
          <div className="kl-video-speed">
            <button
              type="button"
              className="kl-video-btn kl-video-btn--text"
              aria-label={`${t.speed}: ${speed === 1 ? t.normal : rate(speed)}`}
              aria-haspopup="menu"
              aria-expanded={speedMenu}
              aria-controls={menuId}
              onClick={() => setSpeedMenu((o) => !o)}
            >
              {rate(speed)}
            </button>
            {speedMenu && (
              <ul className="kl-video-menu" id={menuId} role="menu" aria-label={t.speed}>
                {speeds.map((s) => (
                  <li key={s} role="none">
                    <button type="button" role="menuitemradio" aria-checked={s === speed} onClick={() => changeSpeed(s)}>
                      {s === 1 ? t.normal : rate(s)}
                      {s === speed && <Icon icon="check" />}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {!!tracks?.length && (
            <button type="button" className={cx('kl-video-btn', captionsOn && 'is-on')} aria-label={captionsOn ? t.captionsOff : t.captions} aria-pressed={captionsOn} onClick={() => setCaptionsOn((c) => !c)}>
              <Icon icon="captions" />
            </button>
          )}
          {pipEnabled && (
            <button type="button" className="kl-video-btn" aria-label={t.pictureInPicture} onClick={togglePip}>
              <Icon icon="picture-in-picture-2" />
            </button>
          )}
          <button type="button" className="kl-video-btn" aria-label={fullscreen ? t.exitFullscreen : t.fullscreen} onClick={toggleFullscreen}>
            <Icon icon={fullscreen ? 'minimize' : 'maximize'} />
          </button>
        </div>
      </div>
    </div>
  );
}
