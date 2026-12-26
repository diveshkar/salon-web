'use client';

import { createContext, useContext, useRef, useState } from 'react';

export type Path = (string | number)[];
export const ErrorContext = createContext<{ path: Path; message: string }[]>([]);

export function useError(path: Path) {
  const key = path.join('.');
  return useContext(ErrorContext).find((e) => e.path.join('.') === key)?.message;
}

export function Text({ label, path, value, onChange, type = 'text', rows, placeholder, hint }: {
  label: string; path: Path; value: string; onChange: (v: string) => void; type?: string; rows?: number; placeholder?: string; hint?: string;
}) {
  const error = useError(path);
  const shared = { value, placeholder, 'aria-invalid': Boolean(error), onChange: (e: { target: { value: string } }) => onChange(e.target.value) };
  return (
    <label className="field">
      <span>{label}</span>
      {rows ? <textarea rows={rows} {...shared} /> : <input type={type} {...shared} />}
      {hint && <small className="text-xs text-cream/50">{hint}</small>}
      {error && <em role="alert">{error}</em>}
    </label>
  );
}

/** Money is typed in whole currency units and stored in cents. Empty means no price. */
export function Money({ label, path, value, onChange, hint }: { label: string; path: Path; value: number | null; onChange: (v: number | null) => void; hint?: string }) {
  const error = useError(path);
  return (
    <label className="field">
      <span>{label}</span>
      <input type="number" min={0} step="0.01" inputMode="decimal" value={value === null ? '' : value / 100} aria-invalid={Boolean(error)}
        onChange={(e) => onChange(e.target.value === '' ? null : Math.round(Number(e.target.value) * 100))} />
      {hint && <small className="text-xs text-cream/50">{hint}</small>}
      {error && <em role="alert">{error}</em>}
    </label>
  );
}

export function Check({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" className="size-5 accent-gold" checked={value} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

/** One entry per line. */
export function Lines({ label, path, value, onChange }: { label: string; path: Path; value: string[]; onChange: (v: string[]) => void }) {
  const [text, setText] = useState(value.join('\n'));
  const errors = useContext(ErrorContext).filter((e) => e.path.join('.').startsWith(path.join('.')));
  return (
    <label className="field">
      <span>{label}</span>
      <textarea rows={3} value={text} aria-invalid={errors.length > 0} onChange={(e) => {
        setText(e.target.value);
        onChange(e.target.value.split('\n').map((l) => l.trim()).filter(Boolean));
      }} />
      <small className="text-xs text-cream/50">One per line</small>
      {errors[0] && <em role="alert">{errors[0].message}</em>}
    </label>
  );
}

/** Scales large photos down in the browser before upload, which keeps the site fast. */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 600_000) return file;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob ?? file), 'image/webp', 0.85));
}

export async function uploadImage(file: File): Promise<string> {
  const body = new FormData();
  body.set('file', await shrink(file), file.name);
  const response = await fetch('/admin/upload', { method: 'POST', body });
  const result = (await response.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!response.ok || !result.url) throw new Error(result.error ?? 'Upload failed.');
  return result.url;
}

export function UploadButton({ label, multiple, onUploaded }: { label: string; multiple?: boolean; onUploaded: (urls: string[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState('');
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button type="button" className="admin-btn" disabled={status === 'Uploading…'} onClick={() => input.current?.click()}>{label}</button>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} className="sr-only" tabIndex={-1} aria-label={label}
        onChange={async (e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = '';
          if (!files.length) return;
          setStatus('Uploading…');
          const urls: string[] = [];
          try {
            for (const file of files) urls.push(await uploadImage(file));
            setStatus('Uploaded. Save to keep it.');
          } catch (error) {
            setStatus(error instanceof Error ? error.message : 'Upload failed.');
          }
          if (urls.length) onUploaded(urls);
        }} />
      <span role="status" className="text-xs text-cream/60">{status}</span>
    </span>
  );
}

export function ImageField({ label, path, value, onChange }: { label: string; path: Path; value: { url: string; alt: string }; onChange: (v: { url: string; alt: string }) => void }) {
  const error = useError([...path, 'url']);
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.15em] text-cream/55">{label}</legend>
      <div className="flex flex-wrap items-center gap-3">
        {value.url && <img src={value.url} alt="" className="size-24 rounded-lg object-cover" />}
        <UploadButton label={value.url ? 'Replace image' : 'Upload image'} onUploaded={([url]) => onChange({ ...value, url: url! })} />
        {value.url && <button type="button" className="admin-btn" onClick={() => onChange({ url: '', alt: '' })}>Remove</button>}
      </div>
      {error && <em role="alert" className="text-xs not-italic text-rose-300">{error}</em>}
      <Text label="Image description (read aloud to blind visitors)" path={[...path, 'alt']} value={value.alt} onChange={(alt) => onChange({ ...value, alt })} />
    </fieldset>
  );
}

export function move<T>(list: T[], from: number, by: number): T[] {
  const to = from + by;
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  [next[from], next[to]] = [next[to]!, next[from]!];
  return next;
}

export function RowControls({ index, count, name, onMove, onRemove }: { index: number; count: number; name: string; onMove: (by: number) => void; onRemove: () => void }) {
  return (
    <span className="flex flex-wrap gap-1">
      <button type="button" className="admin-btn" disabled={index === 0} aria-label={`Move ${name} up`} onClick={() => onMove(-1)}>Up</button>
      <button type="button" className="admin-btn" disabled={index === count - 1} aria-label={`Move ${name} down`} onClick={() => onMove(1)}>Down</button>
      <button type="button" className="admin-btn text-rose-300" aria-label={`Remove ${name}`} onClick={() => confirm(`Remove "${name}"? This takes effect when you save.`) && onRemove()}>Remove</button>
    </span>
  );
}

export const newId = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
