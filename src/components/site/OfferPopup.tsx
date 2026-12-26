'use client';

import { useState, useSyncExternalStore } from 'react';
import type { Offer } from '@/lib/schema';
import { discountLabel, type Currency } from '@/lib/pricing';
import { CloseIcon } from './icons';
import { Modal, closeModal } from './Modal';
import { requestBooking } from './util';

const KEY = 'salon-offers-dismissed';
const subscribe = () => () => {};
const read = () => {
  try {
    return sessionStorage.getItem(KEY) ?? '';
  } catch {
    return '';
  }
};

/** Shown once per browser session. A new offer is shown even if an earlier one was dismissed. */
export function OfferPopup({ offers, currency, preview = false }: { offers: Offer[]; currency: Currency; preview?: boolean }) {
  const shown = offers.filter((o) => o.showPopup);
  // null on the server, so nothing is rendered before the browser has checked.
  const stored = useSyncExternalStore(subscribe, read, () => null);
  const [closed, setClosed] = useState(false);
  if (stored === null || closed || shown.length === 0) return null;
  const seen = new Set(stored.split(','));
  if (!preview && shown.every((o) => seen.has(o.id))) return null;

  const dismiss = () => {
    if (!preview) {
      try {
        sessionStorage.setItem(KEY, [...seen, ...shown.map((o) => o.id)].join(','));
      } catch {
        // Storage blocked: the offer simply shows again next time.
      }
    }
    setClosed(true);
  };
  const poster = shown.find((o) => o.poster.url)?.poster;

  return (
    <Modal className="offer-pop" label="Current offers" onClose={dismiss}>
      <div className="relative">
        <button type="button" autoFocus aria-label="Close offers" onClick={(e) => closeModal(e.currentTarget)} className="absolute right-3 top-3 z-10 grid size-11 place-items-center rounded-full border-2 border-white bg-ink text-white shadow-lg hover:bg-gold hover:text-ink">
          <CloseIcon className="size-5" />
        </button>
        {poster ? (
          <img src={poster.url} alt={poster.alt} className="max-h-[52dvh] w-full bg-black object-contain" />
        ) : (
          <div className="bg-forest px-6 py-10 pr-20"><p className="font-display text-4xl text-gold-soft">{shown[0]!.title}</p></div>
        )}
      </div>
      <ul className="space-y-1 px-4 pt-3 text-sm">
        {shown.map((o) => (
          <li key={o.id} className="flex justify-between gap-3">
            <span>{o.title}</span>
            <span className="shrink-0 font-semibold text-gold">{discountLabel(o, currency)}</span>
          </li>
        ))}
      </ul>
      <div className="flex gap-2 p-4">
        <button type="button" className="btn-gold flex-1 !px-3" onClick={(e) => { closeModal(e.currentTarget); requestBooking(); }}>Book now</button>
        <button type="button" className="btn-line flex-1 !px-3" onClick={(e) => closeModal(e.currentTarget)}>Not now</button>
      </div>
    </Modal>
  );
}
