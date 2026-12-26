function Icon({ d, className = 'size-4' }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
type Props = { className?: string };
export const CloseIcon = (p: Props) => <Icon d="M6 6l12 12M18 6L6 18" {...p} />;
export const MenuIcon = (p: Props) => <Icon d="M4 8h16M4 16h16" {...p} />;
export const PrevIcon = (p: Props) => <Icon d="M15 5l-7 7 7 7" {...p} />;
export const NextIcon = (p: Props) => <Icon d="M9 5l7 7-7 7" {...p} />;
export const CheckIcon = (p: Props) => <Icon d="M4 12.5l5 5L20 6.5" {...p} />;
