import React, { useEffect, useRef } from 'react';

interface AdSenseUnitProps {
  slot?: string;
  format?: 'auto' | 'fluid' | 'rectangle' | 'horizontal';
  className?: string;
  minHeightClass?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function AdSenseUnit({
  slot = '8999920363',
  format = 'auto',
  className = '',
  minHeightClass = 'min-h-[120px]',
}: AdSenseUnitProps) {
  const insRef = useRef<HTMLModElement | null>(null);

  useEffect(() => {
    const el = insRef.current;
    if (!el) return;
    if (el.getAttribute('data-adsbygoogle-status')) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore AdSense push errors when blocked by adblockers or in dev
    }
  }, [slot]);

  return (
    <div className={`my-6 w-full overflow-hidden rounded-xl bg-slate-50/70 border border-slate-100 px-2 py-2 ${minHeightClass} ${className}`}>
      <div className="text-[10px] text-slate-400 text-center mb-1 tracking-wider">SPONSORED · 贊助廣告</div>
      <ins
        ref={insRef}
        className="adsbygoogle"
        style={{ display: 'block', textAlign: 'center' }}
        data-ad-client="ca-pub-7951932188279122"
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
