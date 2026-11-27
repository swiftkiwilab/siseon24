import { useRef, useState, type ReactNode, type PointerEvent as RPointerEvent } from 'react';
import { useViewportHeight } from '../hooks/useViewportHeight';

export type Snap = 'half' | 'full';

interface Props {
  snap: Snap;
  onSnapChange: (s: Snap) => void;
  onClose: () => void;
  header: ReactNode;
  children: ReactNode;
  label: string;
  /** Fraction of viewport height for the half snap. */
  halfRatio?: number;
}

/**
 * Draggable bottom sheet with two snap points (half / full). Drag the handle/header;
 * dragging down past the half point closes it. The sheet animates its height (not a
 * transform) so its scroll area is always exactly what's visible.
 */
export function BottomSheet({ snap, onSnapChange, onClose, header, children, label, halfRatio = 0.52 }: Props) {
  const vh = useViewportHeight();
  const fullH = Math.round(vh - 8);
  const halfH = Math.round(vh * halfRatio);
  const baseH = snap === 'full' ? fullH : halfH;

  const [drag, setDrag] = useState<number | null>(null); // current height while dragging
  const start = useRef<{ y: number; h: number; t: number; moved: boolean } | null>(null);

  const onPointerDown = (e: RPointerEvent) => {
    if ((e.target as HTMLElement).closest('button, a, input, select, textarea')) return;
    start.current = { y: e.clientY, h: baseH, t: performance.now(), moved: false };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: RPointerEvent) => {
    const s = start.current;
    if (!s) return;
    const dy = e.clientY - s.y;
    if (Math.abs(dy) > 4) s.moved = true;
    if (!s.moved) return;
    setDrag(Math.max(80, Math.min(fullH, s.h - dy)));
  };
  const onPointerUp = (e: RPointerEvent) => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    if (!s.moved) {
      // tap on handle toggles
      onSnapChange(snap === 'full' ? 'half' : 'full');
      setDrag(null);
      return;
    }
    const dy = e.clientY - s.y;
    const v = dy / Math.max(1, performance.now() - s.t); // px/ms, + = down
    const h = s.h - dy;
    setDrag(null);
    if (v > 0.8 || h < halfH * 0.6) {
      if (snap === 'full' && h > halfH * 0.6 && v <= 1.6) onSnapChange('half');
      else onClose();
      return;
    }
    if (v < -0.8) return onSnapChange('full');
    onSnapChange(Math.abs(h - fullH) < Math.abs(h - halfH) ? 'full' : 'half');
  };

  const height = drag ?? baseH;

  return (
    <section
      className={`sheet${drag != null ? ' is-dragging' : ''}`}
      style={{ height }}
      role="dialog"
      aria-label={label}
      aria-modal="false"
    >
      <div
        className="sheet-grab"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          start.current = null;
          setDrag(null);
        }}
      >
        <div className="sheet-handle" aria-hidden="true" />
        {header}
      </div>
      <div
        className="sheet-body"
        onScroll={(e) => {
          if (snap === 'half' && (e.currentTarget as HTMLElement).scrollTop > 24) onSnapChange('full');
        }}
      >
        {children}
      </div>
    </section>
  );
}
