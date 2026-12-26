'use client';

import { useEffect, useState, useTransition } from 'react';
import { discardAction, logoutAction, saveAction, type SaveResult } from '@/app/admin/actions';
import type { SiteContent } from '@/lib/schema';
import { AboutSection, DetailsSection, HeroSection, type Update } from './DetailsSections';
import { ErrorContext, type Path } from './fields';
import { GalleryEditor, GroomEditor } from './GalleryEditor';
import { OffersEditor } from './OffersEditor';
import { ServicesEditor } from './ServicesEditor';

const TABS = {
  salon: ['Salon details', DetailsSection],
  hero: ['Hero', HeroSection],
  categories: ['Services', ServicesEditor],
  offers: ['Offers', OffersEditor],
  gallery: ['Gallery', GalleryEditor],
  groom: ['Grooms', GroomEditor],
  about: ['About', AboutSection],
} as const;
type Tab = keyof typeof TABS;

/** "offers.0.value" becomes "Offers, item 1, value". */
const describe = (path: Path) =>
  path.map((p, i) => (typeof p === 'number' ? `item ${p + 1}` : i === 0 ? (TABS[p as Tab]?.[0] ?? p) : p)).join(', ');

export function Editor({ initial, initialVersion, initialUnpublished }: { initial: SiteContent; initialVersion: number; initialUnpublished: boolean }) {
  const [content, setContent] = useState(initial);
  const [version, setVersion] = useState(initialVersion);
  const [dirty, setDirty] = useState(false);
  const [unpublished, setUnpublished] = useState(initialUnpublished);
  const [result, setResult] = useState<SaveResult | null>(null);
  const [tab, setTab] = useState<Tab>('salon');
  const [pending, start] = useTransition();

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const update: Update = (change) => {
    setContent((current) => {
      const next = structuredClone(current);
      change(next);
      return next;
    });
    setDirty(true);
    setResult(null);
  };

  const save = (publish: boolean) =>
    start(async () => {
      try {
        const sent = content;
        const response = await saveAction(sent, version, publish);
        setResult(response);
        setVersion(response.version);
        if (response.ok) {
          setDirty(false);
          setUnpublished(!publish);
        }
      } catch {
        setResult({ ok: false, version, message: 'Not saved. Check your connection, then sign in again if needed.', errors: [] });
      }
    });

  const Section = TABS[tab][1];
  const state = dirty ? 'Unsaved changes' : unpublished ? 'Draft saved, not published' : 'Everything is published';

  return (
    <ErrorContext.Provider value={result?.errors ?? []}>
      <div className="mx-auto max-w-5xl px-4 pb-40">
        <header className="flex flex-wrap items-center justify-between gap-3 py-5">
          <h1 className="font-display text-3xl">Salon admin</h1>
          <span className="flex gap-2">
            <a href="/" target="_blank" className="admin-btn">View site</a>
            <form action={logoutAction}><button type="submit" className="admin-btn">Sign out</button></form>
          </span>
        </header>
        <nav aria-label="Sections" className="flex flex-wrap gap-2 border-b border-cream/10 pb-4">
          {(Object.keys(TABS) as Tab[]).map((key) => (
            <button key={key} type="button" className="admin-btn" aria-pressed={tab === key} onClick={() => setTab(key)}>{TABS[key][0]}</button>
          ))}
        </nav>
        <main className="mt-5 space-y-4">
          <Section content={content} update={update} />
        </main>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gold/25 bg-ink/95 backdrop-blur">
        <div className="mx-auto max-w-5xl space-y-2 px-4 py-3">
          {result && (
            <div role={result.ok ? 'status' : 'alert'} className={`text-sm ${result.ok ? 'text-emerald-300' : 'text-rose-300'}`}>
              <p className="font-semibold">{result.message}</p>
              {result.errors.length > 0 && (
                <ul className="max-h-24 overflow-y-auto">
                  {result.errors.map((e, i) => (
                    <li key={i}>
                      <button type="button" className="underline" onClick={() => e.path[0] && String(e.path[0]) in TABS && setTab(e.path[0] as Tab)}>{describe(e.path)}</button>: {e.message}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm text-cream/70">{pending ? 'Saving…' : state}</span>
            <span className="flex flex-wrap gap-2">
              <button type="button" className="admin-btn" disabled={pending || (!dirty && !unpublished)} onClick={() => {
                if (!confirm('Discard all unpublished changes and go back to what is live?')) return;
                start(async () => {
                  await discardAction();
                  setDirty(false);
                  window.location.reload();
                });
              }}>Discard draft</button>
              <a className="admin-btn" href="/admin/preview" aria-disabled={dirty} onClick={(e) => { if (dirty) { e.preventDefault(); alert('Save the draft first, then preview it.'); } }}>Preview</a>
              <button type="button" className="admin-btn" disabled={pending || !dirty} onClick={() => save(false)}>Save draft</button>
              <button type="button" className="btn-gold !px-5 !py-2" disabled={pending || (!dirty && !unpublished)} onClick={() => save(true)}>Publish</button>
            </span>
          </div>
        </div>
      </div>
    </ErrorContext.Provider>
  );
}
