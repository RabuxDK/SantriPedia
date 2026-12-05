import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { PortalIcons } from './PortalIcons';

interface HorizontalRailProps {
  ariaLabel: string;
  scrollStep?: number;
  headerLeft?: ReactNode;
  headerRight?: ReactNode;
  className?: string;
  children: ReactNode;
}

export default function HorizontalRail({
  ariaLabel,
  scrollStep = 320,
  headerLeft,
  headerRight,
  className = '',
  children,
}: HorizontalRailProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const syncButtons = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    syncButtons();
    const el = scrollerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(syncButtons);
    ro.observe(el);
    window.addEventListener('resize', syncButtons);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', syncButtons);
    };
  }, [syncButtons, children]);

  const slideBy = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const amount = Math.max(scrollStep, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: direction * amount, behavior: 'smooth' });
  };

  const hasOverflow = canPrev || canNext;

  return (
    <div className={className}>
      {(headerLeft || headerRight || hasOverflow) && (
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="min-w-0 flex-1">{headerLeft}</div>
          <div className="flex shrink-0 items-center gap-2">
            {headerRight}
            {hasOverflow && (
              <div className="hidden items-center gap-1.5 sm:flex">
                <button
                  type="button"
                  onClick={() => slideBy(-1)}
                  disabled={!canPrev}
                  aria-label={`Geser kiri ${ariaLabel}`}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#042c60]/20 bg-white text-[#042c60] transition-colors hover:bg-[#edf5ff] disabled:opacity-35"
                >
                  {PortalIcons.chevronLeft({ className: 'h-4 w-4' })}
                </button>
                <button
                  type="button"
                  onClick={() => slideBy(1)}
                  disabled={!canNext}
                  aria-label={`Geser kanan ${ariaLabel}`}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#042c60]/20 bg-white text-[#042c60] transition-colors hover:bg-[#edf5ff] disabled:opacity-35"
                >
                  {PortalIcons.chevronRight({ className: 'h-4 w-4' })}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <div
        ref={scrollerRef}
        onScroll={syncButtons}
        aria-label={ariaLabel}
        className="no-scrollbar mt-3.5 flex snap-x snap-mandatory gap-3.5 overflow-x-auto scroll-smooth pb-2"
      >
        {children}
      </div>
    </div>
  );
}
