import { useState } from 'react';
import { ChevronDown } from './Icons';
import { FEE_MODE_LABEL, type FeeMode } from '../lib/format';
import { PRICE_COLORS, PRICE_INKS, type PriceScale } from '../lib/priceScale';

export function ModeToggle({ mode, onChange }: { mode: FeeMode; onChange: (m: FeeMode) => void }) {
  return (
    <div className="seg" role="radiogroup" aria-label="요금 기준">
      {(['weekday', 'weekend'] as FeeMode[]).map((m) => (
        <button
          key={m}
          type="button"
          role="radio"
          aria-checked={mode === m}
          className={mode === m ? 'is-on' : ''}
          onClick={() => onChange(m)}
        >
          {FEE_MODE_LABEL[m]}
        </button>
      ))}
    </div>
  );
}

export function Legend({ scale, mode }: { scale: PriceScale; mode: FeeMode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="legend" aria-label={`${FEE_MODE_LABEL[mode]} 그린피 범례`}>
      <button type="button" className="legend-title" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {FEE_MODE_LABEL[mode]} 그린피
        <span className="legend-strip" aria-hidden="true">
          {PRICE_COLORS.map((c) => (
            <i key={c} style={{ background: c }} />
          ))}
        </span>
        <ChevronDown size={12} className={open ? 'rot' : ''} />
      </button>
      {open && <ul>
        {scale.labels.map((l, i) => (
          <li key={l}>
            <span className="legend-swatch" style={{ background: PRICE_COLORS[i], color: PRICE_INKS[i] }} />
            {l}
          </li>
        ))}
      </ul>}
    </div>
  );
}

export function DemoBanner({ onClose }: { onClose: () => void }) {
  return (
    <div className="demo-banner" role="note">
      <span>그린피·후기는 데모 데이터입니다</span>
      <button type="button" onClick={onClose} aria-label="안내 닫기">
        ✕
      </button>
    </div>
  );
}
