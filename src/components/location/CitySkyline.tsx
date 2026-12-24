// A drawn skyline for a city card that has no photo.
const windows = (x: number, y: number, cols: number, rows: number) =>
  Array.from({ length: cols * rows }, (_, i) => (
    <rect key={`${x}-${y}-${i}`} x={x + (i % cols) * 9} y={y + Math.floor(i / cols) * 12} width="4" height="6" rx="0.5" />
  ));

export function CitySkyline({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 360 140" preserveAspectRatio="xMidYMax slice" fill="currentColor" className={className}>
      <path opacity="0.25" d="M26 140V86h34v54zM116 140V60h32v80zM224 140V72h30v68zM304 140V90h32v50z" />
      <path opacity="0.6" d="M68 140V76h40v64zM156 140V48h34v92zM196 140V82h24v58zM260 140V66h36v74z" />
      <g fill="#fff" opacity="0.65">
        {windows(76, 84, 3, 4)}
        {windows(163, 57, 3, 6)}
        {windows(268, 75, 3, 5)}
      </g>
    </svg>
  );
}
