'use client';

import { useEffect, useRef } from 'react';

/** A native modal dialog: focus trap and Escape come from the browser. */
export function Modal({ onClose, className, label, children }: { onClose: () => void; className: string; label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className={className}
      aria-label={label}
      onClose={onClose}
      // A click that lands on the dialog element itself is a click on the backdrop.
      onClick={(e) => e.target === ref.current && ref.current?.close()}
    >
      {children}
    </dialog>
  );
}

export const closeModal = (from: Element) => from.closest('dialog')?.close();
