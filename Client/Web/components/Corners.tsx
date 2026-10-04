type CornersProps = { size?: 'lg' | 'sm' };

const tick = 'rgba(var(--ink), .55)';
const cross =
  `linear-gradient(to right, transparent 45%, ${tick} 45%, ${tick} 55%, transparent 55%), ` +
  `linear-gradient(to bottom, transparent 45%, ${tick} 45%, ${tick} 55%, transparent 55%)`;

// Crosshair marks on each corner of the parent frame. Parent must be position: relative.
export function Corners({ size = 'lg' }: CornersProps) {
  const d = size === 'sm' ? 11 : 15;
  const o = size === 'sm' ? -6 : -8;
  const base = { position: 'absolute' as const, width: d, height: d, pointerEvents: 'none' as const, background: cross };
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <i style={{ ...base, top: o, left: o }} />
      <i style={{ ...base, top: o, right: o }} />
      <i style={{ ...base, bottom: o, left: o }} />
      <i style={{ ...base, bottom: o, right: o }} />
    </div>
  );
}
