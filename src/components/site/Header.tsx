'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { CloseIcon, MenuIcon } from './icons';

const subscribe = (notify: () => void) => {
  window.addEventListener('scroll', notify, { passive: true });
  return () => window.removeEventListener('scroll', notify);
};

export function Header({ name, descriptor, links }: { name: string; descriptor: string; links: { id: string; label: string }[] }) {
  const scrolled = useSyncExternalStore(subscribe, () => window.scrollY > 24, () => false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${scrolled || open ? 'border-gold/15 bg-ink/95 backdrop-blur-md' : 'border-transparent'}`}>
      <div className="wrap flex h-20 items-center justify-between gap-4">
        <a href="#top" className="flex min-w-0 flex-col leading-none">
          <span className="truncate font-display text-3xl font-bold text-gold sm:text-[2.4rem]">{name}</span>
          <span className="mt-1 truncate text-[0.65rem] font-bold uppercase tracking-[0.3em] text-cream">{descriptor}</span>
        </a>
        <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
          {links.map((link) => (
            <a key={link.id} href={`#${link.id}`} className="nav-link">{link.label}</a>
          ))}
          <a href="#book" className="btn-gold !px-6 !py-2.5">Book now</a>
        </nav>
        <button type="button" className="grid size-11 shrink-0 place-items-center rounded-full border border-gold/30 text-gold lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'}>
          {open ? <CloseIcon className="size-5" /> : <MenuIcon className="size-5" />}
        </button>
      </div>
      {open && (
        <nav id="mobile-menu" className="wrap flex flex-col gap-1 pb-6 lg:hidden" aria-label="Mobile">
          {links.map((link) => (
            <a key={link.id} href={`#${link.id}`} onClick={() => setOpen(false)} className="border-b border-cream/10 py-3 font-display text-2xl text-cream">{link.label}</a>
          ))}
          <a href="#book" onClick={() => setOpen(false)} className="btn-gold mt-4">Book now</a>
        </nav>
      )}
    </header>
  );
}
