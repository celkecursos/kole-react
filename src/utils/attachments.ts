/** Attachment metadata — serializable, without the `File` (which lives only in the session). */
export interface Attachment {
  name: string;
  /** Size in bytes. */
  size: number;
  /** MIME type (may come empty from the browser). */
  type: string;
  /** Address of the already stored file (open/download). */
  url?: string;
  /** Thumbnail of the SAME image, when the backend serves two sizes. */
  thumbnail?: string;
}

/** How the browser can DISPLAY the attachment. */
export type FileKind = 'image' | 'pdf' | 'video' | 'audio' | 'other';

const BYTE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'];

/** `1536` → `1.5 KB` · one decimal place below 10. */
export function formatBytes(bytes: number): string {
  if (!bytes || bytes < 0) return '0 B';
  let v = bytes;
  let i = 0;
  while (v >= 1024 && i < BYTE_UNITS.length - 1) {
    v /= 1024;
    i++;
  }
  if (i === 0) return `${v} B`;
  return `${v < 10 ? v.toFixed(1) : Math.round(v)} ${BYTE_UNITS[i]}`;
}

const extension = (name: string) => /\.([a-z0-9]+)$/i.exec(name ?? '')?.[1]?.toLowerCase() ?? '';

/** Classifies by MIME type and, failing that, by the name's extension. */
export function fileKind(type: string, name = ''): FileKind {
  const t = (type ?? '').toLowerCase();
  const ext = extension(name);
  if (t.startsWith('image/') || /^(png|jpe?g|gif|webp|svg|bmp|avif)$/.test(ext)) return 'image';
  if (t === 'application/pdf' || ext === 'pdf') return 'pdf';
  if (t.startsWith('video/') || /^(mp4|webm|ogv|mov|mkv|avi)$/.test(ext)) return 'video';
  if (t.startsWith('audio/') || /^(mp3|wav|ogg|m4a|aac|flac)$/.test(ext)) return 'audio';
  return 'other';
}

/** Attachment icon name (Lucide), by document family. */
export function fileIcon(type: string, name = ''): string {
  const display = fileKind(type, name);
  if (display === 'image') return 'image';
  if (display === 'pdf') return 'file-text';
  if (display === 'video') return 'video';
  if (display === 'audio') return 'volume-2';
  const t = (type ?? '').toLowerCase();
  const ext = extension(name);
  if (t.includes('word') || /^docx?$/.test(ext)) return 'file-type';
  if (t.includes('excel') || t.includes('spreadsheet') || /^(xlsx?|csv)$/.test(ext)) return 'file-spreadsheet';
  if (t.includes('zip') || t.includes('compressed') || /^(zip|rar|7z)$/.test(ext)) return 'package';
  return 'file';
}
