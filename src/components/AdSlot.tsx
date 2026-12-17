export const ADS_CONFIG = {
  enabled: import.meta.env.VITE_ADS_ENABLED === 'true',
  publisherId: import.meta.env.VITE_ADSENSE_PUBLISHER_ID || '',
};

interface AdSlotProps {
  placement: 'header' | 'in-content' | 'sidebar' | 'bottom-article';
  className?: string;
}

const SLOT_DIMENSIONS: Record<AdSlotProps['placement'], string> = {
  header: 'min-h-[90px]',
  'in-content': 'min-h-[100px]',
  sidebar: 'min-h-[250px]',
  'bottom-article': 'min-h-[120px]',
};

/**
 * Reusable AdSense container.
 * When VITE_ADS_ENABLED !== 'true', returns null so zero empty ad gaps appear.
 */
export function AdSlot({ placement, className = '' }: AdSlotProps) {
  if (!ADS_CONFIG.enabled) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      data-ad-placement={placement}
      className={`my-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/60 flex flex-col items-center justify-center p-4 text-center ${SLOT_DIMENSIONS[placement]} ${className}`}
    >
      <span className="text-[11px] font-medium tracking-wide text-slate-500 dark:text-slate-400">
        Advertisement
      </span>
      <div className="mt-1 text-xs text-slate-400 dark:text-slate-500">
        AdSense slot ({placement}) · Publisher {ADS_CONFIG.publisherId || 'unconfigured'}
      </div>
    </aside>
  );
}
