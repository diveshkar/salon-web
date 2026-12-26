'use client';

import { requestBooking } from './util';

export function BookButton({ service, className, children, label }: { service?: string; className: string; children: React.ReactNode; label?: string }) {
  return (
    <button type="button" className={className} aria-label={label} onClick={() => requestBooking(service)}>
      {children}
    </button>
  );
}
