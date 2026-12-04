import { useState } from 'react';

export default function FaqAccordion({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState(0);
  return (
    <div>
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={i} className="border-b border-[#042c60]/15">
            <button
              onClick={() => setOpen(isOpen ? -1 : i)}
              aria-expanded={isOpen}
              className="flex min-h-[56px] w-full items-center justify-between gap-4 py-4 text-left text-base font-bold sm:text-lg"
            >
              <span>{item.q}</span>
              <span className={`text-2xl font-light leading-none transition-transform ${isOpen ? 'rotate-45' : ''}`} aria-hidden="true">+</span>
            </button>
            {isOpen && <p className="faq-panel pb-5 pr-8 text-[15px] leading-relaxed text-[#47617f]">{item.a}</p>}
          </div>
        );
      })}
    </div>
  );
}
