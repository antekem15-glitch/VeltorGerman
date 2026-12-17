import { Camera } from 'lucide-react';

/**
 * Anti-Stock-Photo Component (PhotoSlot.jsx):
 * Reserves exact aspect-ratio geometry (CLS = 0) for authentic visuals
 * until real photos / project screenshots are provided before launch.
 */
export default function PhotoSlot({
  slotId,
  title,
  brief,
  aspect = '4/3',
  className = '',
}) {
  const aspectClass =
    aspect === '16/9'
      ? 'aspect-video'
      : aspect === '1/1'
        ? 'aspect-square'
        : 'aspect-[4/3]';

  return (
    <figure
      data-photo-slot={slotId}
      className={`relative flex w-full flex-col justify-between overflow-hidden rounded-sm border border-dashed border-rule-strong bg-surface-muted p-5 text-ink ${aspectClass} ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-sm border border-rule-strong bg-surface px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink">
          <Camera className="h-3.5 w-3.5 shrink-0 text-cta" aria-hidden="true" />
          <span>Echtfoto-Slot · {slotId}</span>
        </span>
        <span className="text-xs font-semibold text-muted">Kein Stock-Foto</span>
      </div>

      <div className="my-auto py-3">
        <p className="max-w-[54ch] text-sm font-bold leading-snug text-ink sm:text-base">{title}</p>
        <p className="mt-1.5 max-w-[58ch] text-xs leading-relaxed text-muted sm:text-sm">{brief}</p>
      </div>

      <figcaption className="border-t border-rule-strong pt-2.5 font-mono text-[11px] text-muted">
        [PLACEHOLDER: Echtes Foto oder Projekt-Screenshot vor Livegang als WebP/AVIF einsetzen]
      </figcaption>
    </figure>
  );
}
