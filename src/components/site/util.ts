/** Asks the image host for a smaller file where it supports that (Unsplash). */
export const sized = (url: string, width: number) =>
  url.startsWith('https://images.unsplash.com/') ? url.replace(/([?&]w=)\d+/, `$1${width}`) : url;

export const whatsappUrl = (number: string, message: string) =>
  `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

const BOOK_EVENT = 'salon:book';

/** Picks a service in the booking form and scrolls to it. */
export function requestBooking(service = '') {
  window.dispatchEvent(new CustomEvent(BOOK_EVENT, { detail: service }));
  document.getElementById('book')?.scrollIntoView();
}

export function onBooking(handler: (service: string) => void) {
  const listener = (event: Event) => handler((event as CustomEvent<string>).detail);
  window.addEventListener(BOOK_EVENT, listener);
  return () => window.removeEventListener(BOOK_EVENT, listener);
}
